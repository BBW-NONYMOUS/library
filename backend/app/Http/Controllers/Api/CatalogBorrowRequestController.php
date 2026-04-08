<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\BorrowTransactions\StoreCatalogBorrowRequestRequest;
use App\Http\Resources\BorrowTransactionResource;
use App\Models\BorrowTransaction;
use App\Models\Holding;
use App\Services\ActivityLogService;
use Illuminate\Validation\ValidationException;

class CatalogBorrowRequestController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function store(StoreCatalogBorrowRequestRequest $request)
    {
        $holding = Holding::query()
            ->with('material')
            ->findOrFail($request->integer('holding_id'));

        if ($holding->status !== Holding::STATUS_AVAILABLE) {
            throw ValidationException::withMessages([
                'holding_id' => ['This copy is no longer available for borrowing.'],
            ]);
        }

        $transaction = BorrowTransaction::create([
            'holding_id' => $holding->id,
            'borrower_name' => $request->string('borrower_name')->trim()->toString(),
            'borrower_email' => $request->filled('borrower_email')
                ? $request->string('borrower_email')->trim()->toString()
                : null,
            'borrower_type' => BorrowTransaction::BORROWER_TYPE_STUDENT,
            'borrower_id_number' => $request->string('borrower_id_number')->trim()->toString(),
            'borrowed_by_staff_id' => null,
            'borrow_date' => null,
            'due_date' => null,
            'loan_duration_days' => $request->integer('loan_duration_days'),
            'status' => BorrowTransaction::STATUS_PENDING,
            'remarks' => $request->filled('remarks')
                ? $request->string('remarks')->trim()->toString()
                : null,
        ]);

        $this->activityLogService->log(
            $request,
            'borrow_transactions',
            'request',
            "Submitted a public borrow request for {$holding->material?->title} by {$transaction->borrower_name}."
        );

        return $this->success(
            new BorrowTransactionResource($transaction->load(['holding.material', 'processedByStaff'])),
            'Borrow request submitted successfully.',
            201
        );
    }
}
