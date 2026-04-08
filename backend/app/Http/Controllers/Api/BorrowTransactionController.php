<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\BorrowTransactions\ReturnBorrowTransactionRequest;
use App\Http\Requests\BorrowTransactions\StoreBorrowTransactionRequest;
use App\Http\Requests\BorrowTransactions\UpdateBorrowTransactionRequest;
use App\Http\Resources\BorrowTransactionResource;
use App\Models\BorrowTransaction;
use App\Models\Holding;
use App\Services\ActivityLogService;
use Illuminate\Support\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BorrowTransactionController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view borrow transactions');

        BorrowTransaction::syncStatuses();

        $transactions = BorrowTransaction::query()
            ->with(['holding.material', 'processedByStaff'])
            ->search($request->string('search')->toString())
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->when($request->filled('holding_id'), fn ($query) => $query->where('holding_id', $request->integer('holding_id')))
            ->latest()
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(BorrowTransactionResource::collection($transactions->items()), [
            'current_page' => $transactions->currentPage(),
            'last_page' => $transactions->lastPage(),
            'per_page' => $transactions->perPage(),
            'total' => $transactions->total(),
        ]);
    }

    public function store(StoreBorrowTransactionRequest $request)
    {
        $this->ensurePermission($request, 'create borrow transactions');

        BorrowTransaction::syncStatuses();

        $payload = $request->validated();
        $holding = Holding::query()->findOrFail($payload['holding_id']);

        if ($holding->status !== Holding::STATUS_AVAILABLE) {
            throw ValidationException::withMessages([
                'holding_id' => ['Only available holdings can be borrowed.'],
            ]);
        }

        $payload['borrowed_by_staff_id'] = $request->user()->id;
        $payload['due_date'] = $payload['due_date']
            ?? Carbon::parse($payload['borrow_date'])->addDays((int) $payload['loan_duration_days'])->toDateString();
        $payload['status'] = Carbon::parse($payload['due_date'])->isBefore(today())
            ? BorrowTransaction::STATUS_OVERDUE
            : BorrowTransaction::STATUS_ACTIVE;

        $transaction = DB::transaction(function () use ($holding, $payload) {
            $transaction = BorrowTransaction::create($payload);

            $holding->update([
                'status' => Holding::STATUS_BORROWED,
            ]);

            return $transaction;
        });

        $this->activityLogService->log(
            $request,
            'borrow_transactions',
            'create',
            "Created borrow transaction for {$transaction->borrower_name} on holding {$holding->accession_number}.",
            $request->user()
        );

        return $this->success(
            new BorrowTransactionResource($transaction->load(['holding.material', 'processedByStaff'])),
            'Borrow transaction created successfully.',
            201
        );
    }

    public function show(Request $request, BorrowTransaction $borrowTransaction)
    {
        $this->ensurePermission($request, 'view borrow transactions');

        BorrowTransaction::syncStatuses();

        return $this->success(new BorrowTransactionResource($borrowTransaction->load(['holding.material', 'processedByStaff'])));
    }

    public function update(UpdateBorrowTransactionRequest $request, BorrowTransaction $borrowTransaction)
    {
        $this->ensurePermission($request, 'update borrow transactions');

        BorrowTransaction::syncStatuses();

        if ($borrowTransaction->resolved_status === BorrowTransaction::STATUS_RETURNED) {
            throw ValidationException::withMessages([
                'status' => ['Returned transactions can no longer be edited.'],
            ]);
        }

        $payload = $request->validated();
        $originalHolding = $borrowTransaction->holding;
        $nextHolding = Holding::query()->findOrFail($payload['holding_id']);
        $isPendingTransaction = $borrowTransaction->resolved_status === BorrowTransaction::STATUS_PENDING;
        $sameHolding = $originalHolding && $nextHolding->id === $originalHolding->id;

        $payload['status'] = $payload['status']
            ?? (Carbon::parse($payload['due_date'])->isBefore(today())
                ? BorrowTransaction::STATUS_OVERDUE
                : BorrowTransaction::STATUS_ACTIVE);

        $needsAvailableHolding = in_array($payload['status'], [
            BorrowTransaction::STATUS_ACTIVE,
            BorrowTransaction::STATUS_OVERDUE,
        ], true);

        if (
            $needsAvailableHolding
            && $nextHolding->status !== Holding::STATUS_AVAILABLE
            && ! ($sameHolding && ! $isPendingTransaction)
        ) {
            throw ValidationException::withMessages([
                'holding_id' => ['The selected holding is not available for processing.'],
            ]);
        }

        if ($needsAvailableHolding && ! $borrowTransaction->borrowed_by_staff_id) {
            $payload['borrowed_by_staff_id'] = $request->user()->id;
        }

        DB::transaction(function () use ($borrowTransaction, $originalHolding, $nextHolding, $payload) {
            $borrowTransaction->update($payload);

            if ($originalHolding && $nextHolding->id !== $originalHolding->id) {
                $originalHolding->update(['status' => Holding::STATUS_AVAILABLE]);
            }

            if (in_array($borrowTransaction->status, [
                BorrowTransaction::STATUS_ACTIVE,
                BorrowTransaction::STATUS_OVERDUE,
            ], true)) {
                $nextHolding->update(['status' => Holding::STATUS_BORROWED]);
                return;
            }

            $nextHolding->update([
                'status' => Holding::STATUS_AVAILABLE,
            ]);
        });

        $this->activityLogService->log(
            $request,
            'borrow_transactions',
            'update',
            "Updated borrow transaction #{$borrowTransaction->id}.",
            $request->user()
        );

        return $this->success(
            new BorrowTransactionResource($borrowTransaction->fresh()->load(['holding.material', 'processedByStaff'])),
            'Borrow transaction updated successfully.'
        );
    }

    public function markReturned(ReturnBorrowTransactionRequest $request, BorrowTransaction $borrowTransaction)
    {
        $this->ensurePermission($request, 'return borrow transactions');

        BorrowTransaction::syncStatuses();

        if ($borrowTransaction->resolved_status === BorrowTransaction::STATUS_RETURNED) {
            throw ValidationException::withMessages([
                'return_date' => ['This transaction has already been returned.'],
            ]);
        }

        if (! in_array($borrowTransaction->resolved_status, [
            BorrowTransaction::STATUS_ACTIVE,
            BorrowTransaction::STATUS_OVERDUE,
        ], true)) {
            throw ValidationException::withMessages([
                'return_date' => ['Only active or overdue loans can be returned.'],
            ]);
        }

        DB::transaction(function () use ($request, $borrowTransaction) {
            $borrowTransaction->update([
                'return_date' => $request->input('return_date', today()->toDateString()),
                'status' => BorrowTransaction::STATUS_RETURNED,
                'remarks' => $request->filled('remarks')
                    ? trim(implode(' ', array_filter([
                        $borrowTransaction->remarks,
                        (string) $request->string('remarks'),
                    ])))
                    : $borrowTransaction->remarks,
            ]);

            $borrowTransaction->holding()->update([
                'status' => Holding::STATUS_AVAILABLE,
            ]);
        });

        $this->activityLogService->log(
            $request,
            'borrow_transactions',
            'return',
            "Returned holding {$borrowTransaction->holding->accession_number} from {$borrowTransaction->borrower_name}.",
            $request->user()
        );

        return $this->success(
            new BorrowTransactionResource($borrowTransaction->fresh()->load(['holding.material', 'processedByStaff'])),
            'Book returned successfully.'
        );
    }
}
