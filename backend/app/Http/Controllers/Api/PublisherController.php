<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Publishers\StorePublisherRequest;
use App\Http\Requests\Publishers\UpdatePublisherRequest;
use App\Http\Resources\PublisherResource;
use App\Models\Publisher;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class PublisherController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view publishers');

        $publishers = Publisher::query()
            ->withCount('materials')
            ->when($request->string('search')->toString(), fn ($query, $search) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(PublisherResource::collection($publishers->items()), [
            'current_page' => $publishers->currentPage(),
            'last_page' => $publishers->lastPage(),
            'per_page' => $publishers->perPage(),
            'total' => $publishers->total(),
        ]);
    }

    public function store(StorePublisherRequest $request)
    {
        $this->ensurePermission($request, 'create publishers');

        $publisher = Publisher::create($request->validated());

        $this->activityLogService->log(
            $request,
            'publishers',
            'create',
            "Created publisher {$publisher->name}.",
            $request->user()
        );

        return $this->success(new PublisherResource($publisher), 'Publisher created successfully.', 201);
    }

    public function show(Request $request, Publisher $publisher)
    {
        $this->ensurePermission($request, 'view publishers');

        return $this->success(new PublisherResource($publisher->loadCount('materials')));
    }

    public function update(UpdatePublisherRequest $request, Publisher $publisher)
    {
        $this->ensurePermission($request, 'update publishers');

        $publisher->update($request->validated());

        $this->activityLogService->log(
            $request,
            'publishers',
            'update',
            "Updated publisher {$publisher->name}.",
            $request->user()
        );

        return $this->success(new PublisherResource($publisher), 'Publisher updated successfully.');
    }

    public function destroy(Request $request, Publisher $publisher)
    {
        $this->ensurePermission($request, 'delete publishers');

        $name = $publisher->name;
        $publisher->delete();

        $this->activityLogService->log(
            $request,
            'publishers',
            'delete',
            "Deleted publisher {$name}.",
            $request->user()
        );

        return $this->deleted('Publisher deleted successfully.');
    }
}
