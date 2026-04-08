<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Materials\StoreMaterialRequest;
use App\Http\Requests\Materials\UpdateMaterialRequest;
use App\Http\Resources\MaterialResource;
use App\Models\Material;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class MaterialController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view materials');

        $materials = Material::query()
            ->with(['authors', 'subjects', 'category', 'publisher', 'holdings', 'creator', 'updater'])
            ->search($request->string('search')->toString())
            ->when($request->filled('category_id'), fn ($query) => $query->where('category_id', $request->integer('category_id')))
            ->latest()
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(MaterialResource::collection($materials->items()), [
            'current_page' => $materials->currentPage(),
            'last_page' => $materials->lastPage(),
            'per_page' => $materials->perPage(),
            'total' => $materials->total(),
        ]);
    }

    public function store(StoreMaterialRequest $request)
    {
        $this->ensurePermission($request, 'create materials');

        $payload = $request->validated();
        $authorIds = $payload['author_ids'] ?? [];
        $subjectIds = $payload['subject_ids'] ?? [];
        unset($payload['author_ids'], $payload['subject_ids']);

        $payload['created_by'] = $request->user()->id;
        $payload['updated_by'] = $request->user()->id;

        $material = Material::create($payload);
        $material->authors()->sync($authorIds);
        $material->subjects()->sync($subjectIds);

        $this->activityLogService->log(
            $request,
            'materials',
            'create',
            "Created material {$material->title}.",
            $request->user()
        );

        return $this->success(
            new MaterialResource($material->load(['authors', 'subjects', 'category', 'publisher', 'holdings'])),
            'Material created successfully.',
            201
        );
    }

    public function show(Request $request, Material $material)
    {
        $this->ensurePermission($request, 'view materials');

        return $this->success(new MaterialResource($material->load(['authors', 'subjects', 'category', 'publisher', 'holdings', 'creator', 'updater'])));
    }

    public function update(UpdateMaterialRequest $request, Material $material)
    {
        $this->ensurePermission($request, 'update materials');

        $payload = $request->validated();
        $authorIds = $payload['author_ids'] ?? [];
        $subjectIds = $payload['subject_ids'] ?? [];
        unset($payload['author_ids'], $payload['subject_ids']);

        $payload['updated_by'] = $request->user()->id;

        $material->update($payload);
        $material->authors()->sync($authorIds);
        $material->subjects()->sync($subjectIds);

        $this->activityLogService->log(
            $request,
            'materials',
            'update',
            "Updated material {$material->title}.",
            $request->user()
        );

        return $this->success(
            new MaterialResource($material->load(['authors', 'subjects', 'category', 'publisher', 'holdings', 'creator', 'updater'])),
            'Material updated successfully.'
        );
    }

    public function destroy(Request $request, Material $material)
    {
        $this->ensurePermission($request, 'delete materials');

        $title = $material->title;
        $material->delete();

        $this->activityLogService->log(
            $request,
            'materials',
            'delete',
            "Deleted material {$title}.",
            $request->user()
        );

        return $this->deleted('Material deleted successfully.');
    }
}
