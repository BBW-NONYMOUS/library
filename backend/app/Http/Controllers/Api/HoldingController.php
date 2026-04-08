<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Holdings\StoreHoldingRequest;
use App\Http\Requests\Holdings\UpdateHoldingRequest;
use App\Http\Resources\HoldingResource;
use App\Models\Holding;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class HoldingController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view holdings');

        $holdings = Holding::query()
            ->with(['material.authors', 'currentBorrowTransaction'])
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->when($request->filled('material_id'), fn ($query) => $query->where('material_id', $request->integer('material_id')))
            ->when($request->string('search')->toString(), function ($query, $search) {
                $query->where(function ($builder) use ($search) {
                    $builder
                        ->where('accession_number', 'like', "%{$search}%")
                        ->orWhere('barcode', 'like', "%{$search}%")
                        ->orWhere('call_number', 'like', "%{$search}%")
                        ->orWhereHas('material', fn ($materialQuery) => $materialQuery->where('title', 'like', "%{$search}%"))
                        ->orWhereHas('currentBorrowTransaction', fn ($transactionQuery) => $transactionQuery
                            ->where('borrower_name', 'like', "%{$search}%")
                            ->orWhere('borrower_id_number', 'like', "%{$search}%"));
                });
            })
            ->latest()
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(HoldingResource::collection($holdings->items()), [
            'current_page' => $holdings->currentPage(),
            'last_page' => $holdings->lastPage(),
            'per_page' => $holdings->perPage(),
            'total' => $holdings->total(),
        ]);
    }

    public function store(StoreHoldingRequest $request)
    {
        $this->ensurePermission($request, 'create holdings');

        $holding = Holding::create($request->validated());

        $this->activityLogService->log(
            $request,
            'holdings',
            'create',
            "Created holding {$holding->accession_number}.",
            $request->user()
        );

        return $this->success(new HoldingResource($holding->load(['material.authors', 'currentBorrowTransaction'])), 'Holding created successfully.', 201);
    }

    public function show(Request $request, Holding $holding)
    {
        $this->ensurePermission($request, 'view holdings');

        return $this->success(new HoldingResource($holding->load(['material.authors', 'currentBorrowTransaction'])));
    }

    public function update(UpdateHoldingRequest $request, Holding $holding)
    {
        $this->ensurePermission($request, 'update holdings');

        $holding->update($request->validated());

        $this->activityLogService->log(
            $request,
            'holdings',
            'update',
            "Updated holding {$holding->accession_number}.",
            $request->user()
        );

        return $this->success(new HoldingResource($holding->load(['material.authors', 'currentBorrowTransaction'])), 'Holding updated successfully.');
    }

    public function destroy(Request $request, Holding $holding)
    {
        $this->ensurePermission($request, 'delete holdings');

        $accession = $holding->accession_number;
        $holding->delete();

        $this->activityLogService->log(
            $request,
            'holdings',
            'delete',
            "Deleted holding {$accession}.",
            $request->user()
        );

        return $this->deleted('Holding deleted successfully.');
    }
}
