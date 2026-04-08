<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Categories\StoreCategoryRequest;
use App\Http\Requests\Categories\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class CategoryController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view categories');

        $categories = Category::query()
            ->withCount('materials')
            ->when($request->string('search')->toString(), fn ($query, $search) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(CategoryResource::collection($categories->items()), [
            'current_page' => $categories->currentPage(),
            'last_page' => $categories->lastPage(),
            'per_page' => $categories->perPage(),
            'total' => $categories->total(),
        ]);
    }

    public function store(StoreCategoryRequest $request)
    {
        $this->ensurePermission($request, 'create categories');

        $category = Category::create($request->validated());

        $this->activityLogService->log(
            $request,
            'categories',
            'create',
            "Created category {$category->name}.",
            $request->user()
        );

        return $this->success(new CategoryResource($category), 'Category created successfully.', 201);
    }

    public function show(Request $request, Category $category)
    {
        $this->ensurePermission($request, 'view categories');

        return $this->success(new CategoryResource($category->loadCount('materials')));
    }

    public function update(UpdateCategoryRequest $request, Category $category)
    {
        $this->ensurePermission($request, 'update categories');

        $category->update($request->validated());

        $this->activityLogService->log(
            $request,
            'categories',
            'update',
            "Updated category {$category->name}.",
            $request->user()
        );

        return $this->success(new CategoryResource($category), 'Category updated successfully.');
    }

    public function destroy(Request $request, Category $category)
    {
        $this->ensurePermission($request, 'delete categories');

        $name = $category->name;
        $category->delete();

        $this->activityLogService->log(
            $request,
            'categories',
            'delete',
            "Deleted category {$name}.",
            $request->user()
        );

        return $this->deleted('Category deleted successfully.');
    }
}
