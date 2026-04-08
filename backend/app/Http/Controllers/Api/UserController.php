<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view users');

        $users = User::query()
            ->with('roles.permissions')
            ->when($request->string('search')->toString(), function ($query, $search) {
                $query->where(function ($builder) use ($search) {
                    $builder
                        ->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->latest()
            ->paginate($request->integer('per_page', 10));

        return $this->withMeta(UserResource::collection($users->items()), [
            'current_page' => $users->currentPage(),
            'last_page' => $users->lastPage(),
            'per_page' => $users->perPage(),
            'total' => $users->total(),
        ]);
    }

    public function store(StoreUserRequest $request)
    {
        $this->ensurePermission($request, 'create users');

        $payload = $request->validated();
        $roles = $payload['roles'] ?? [];
        unset($payload['roles']);

        $payload['password'] = Hash::make($payload['password']);

        $user = User::create($payload);
        $user->syncRoles($roles);

        $this->activityLogService->log(
            $request,
            'users',
            'create',
            "Created user account for {$user->full_name}.",
            $request->user()
        );

        return $this->success(new UserResource($user->load('roles.permissions')), 'User created successfully.', 201);
    }

    public function show(Request $request, User $user)
    {
        $this->ensurePermission($request, 'view users');

        return $this->success(new UserResource($user->load('roles.permissions')));
    }

    public function update(UpdateUserRequest $request, User $user)
    {
        $this->ensurePermission($request, 'update users');

        $payload = $request->validated();
        $roles = $payload['roles'] ?? null;
        unset($payload['roles']);

        if (! empty($payload['password'])) {
            $payload['password'] = Hash::make($payload['password']);
        } else {
            unset($payload['password']);
        }

        $user->update($payload);

        if (is_array($roles)) {
            $user->syncRoles($roles);
        }

        $this->activityLogService->log(
            $request,
            'users',
            'update',
            "Updated user account for {$user->full_name}.",
            $request->user()
        );

        return $this->success(new UserResource($user->load('roles.permissions')), 'User updated successfully.');
    }

    public function destroy(Request $request, User $user)
    {
        $this->ensurePermission($request, 'delete users');

        $name = $user->full_name;
        $user->delete();

        $this->activityLogService->log(
            $request,
            'users',
            'delete',
            "Deleted user account for {$name}.",
            $request->user()
        );

        return $this->deleted('User deleted successfully.');
    }
}
