<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Subjects\StoreSubjectRequest;
use App\Http\Requests\Subjects\UpdateSubjectRequest;
use App\Http\Resources\SubjectResource;
use App\Models\Subject;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class SubjectController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view subjects');

        $subjects = Subject::query()
            ->withCount('materials')
            ->when($request->string('search')->toString(), fn ($query, $search) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(SubjectResource::collection($subjects->items()), [
            'current_page' => $subjects->currentPage(),
            'last_page' => $subjects->lastPage(),
            'per_page' => $subjects->perPage(),
            'total' => $subjects->total(),
        ]);
    }

    public function store(StoreSubjectRequest $request)
    {
        $this->ensurePermission($request, 'create subjects');

        $subject = Subject::create($request->validated());

        $this->activityLogService->log(
            $request,
            'subjects',
            'create',
            "Created subject {$subject->name}.",
            $request->user()
        );

        return $this->success(new SubjectResource($subject), 'Subject created successfully.', 201);
    }

    public function show(Request $request, Subject $subject)
    {
        $this->ensurePermission($request, 'view subjects');

        return $this->success(new SubjectResource($subject->loadCount('materials')));
    }

    public function update(UpdateSubjectRequest $request, Subject $subject)
    {
        $this->ensurePermission($request, 'update subjects');

        $subject->update($request->validated());

        $this->activityLogService->log(
            $request,
            'subjects',
            'update',
            "Updated subject {$subject->name}.",
            $request->user()
        );

        return $this->success(new SubjectResource($subject), 'Subject updated successfully.');
    }

    public function destroy(Request $request, Subject $subject)
    {
        $this->ensurePermission($request, 'delete subjects');

        $name = $subject->name;
        $subject->delete();

        $this->activityLogService->log(
            $request,
            'subjects',
            'delete',
            "Deleted subject {$name}.",
            $request->user()
        );

        return $this->deleted('Subject deleted successfully.');
    }
}
