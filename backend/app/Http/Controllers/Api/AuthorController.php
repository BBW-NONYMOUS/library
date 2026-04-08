<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Authors\StoreAuthorRequest;
use App\Http\Requests\Authors\UpdateAuthorRequest;
use App\Http\Resources\AuthorResource;
use App\Models\Author;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class AuthorController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view authors');

        $authors = Author::query()
            ->withCount('materials')
            ->when($request->string('search')->toString(), function ($query, $search) {
                $query->where(function ($builder) use ($search) {
                    $builder
                        ->where('first_name', 'like', "%{$search}%")
                        ->orWhere('middle_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%");
                });
            })
            ->orderBy('last_name')
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(AuthorResource::collection($authors->items()), [
            'current_page' => $authors->currentPage(),
            'last_page' => $authors->lastPage(),
            'per_page' => $authors->perPage(),
            'total' => $authors->total(),
        ]);
    }

    public function store(StoreAuthorRequest $request)
    {
        $this->ensurePermission($request, 'create authors');

        $author = Author::create($request->validated());

        $this->activityLogService->log(
            $request,
            'authors',
            'create',
            "Created author {$author->full_name}.",
            $request->user()
        );

        return $this->success(new AuthorResource($author), 'Author created successfully.', 201);
    }

    public function show(Request $request, Author $author)
    {
        $this->ensurePermission($request, 'view authors');

        return $this->success(new AuthorResource($author->loadCount('materials')));
    }

    public function update(UpdateAuthorRequest $request, Author $author)
    {
        $this->ensurePermission($request, 'update authors');

        $author->update($request->validated());

        $this->activityLogService->log(
            $request,
            'authors',
            'update',
            "Updated author {$author->full_name}.",
            $request->user()
        );

        return $this->success(new AuthorResource($author), 'Author updated successfully.');
    }

    public function destroy(Request $request, Author $author)
    {
        $this->ensurePermission($request, 'delete authors');

        $name = $author->full_name;
        $author->delete();

        $this->activityLogService->log(
            $request,
            'authors',
            'delete',
            "Deleted author {$name}.",
            $request->user()
        );

        return $this->deleted('Author deleted successfully.');
    }
}
