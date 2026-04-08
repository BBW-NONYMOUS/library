<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Roles\StoreRoleRequest;
use App\Http\Requests\Roles\UpdateRoleRequest;
use App\Http\Resources\RoleResource;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view roles');

        $roles = Role::query()
            ->with('permissions')
            ->withCount('users')
            ->orderBy('name')
            ->get();

        return $this->success([
            'roles' => RoleResource::collection($roles),
            'permissions' => Permission::query()->orderBy('name')->pluck('name'),
        ]);
    }

    public function store(StoreRoleRequest $request)
    {
        $this->ensurePermission($request, 'create roles');

        $role = Role::create([
            'name' => (string) $request->string('name'),
            'guard_name' => 'web',
        ]);

        $role->syncPermissions($request->input('permissions', []));

        $this->activityLogService->log(
            $request,
            'roles',
            'create',
            "Created role {$role->name}.",
            $request->user()
        );

        return $this->success(new RoleResource($role->load('permissions')), 'Role created successfully.', 201);
    }

    public function show(Request $request, Role $role)
    {
        $this->ensurePermission($request, 'view roles');

        return $this->success(new RoleResource($role->load('permissions')));
    }

    public function update(UpdateRoleRequest $request, Role $role)
    {
        $this->ensurePermission($request, 'update roles');

        $role->update([
            'name' => (string) $request->string('name'),
        ]);

        $role->syncPermissions($request->input('permissions', []));

        $this->activityLogService->log(
            $request,
            'roles',
            'update',
            "Updated role {$role->name}.",
            $request->user()
        );

        return $this->success(new RoleResource($role->load('permissions')), 'Role updated successfully.');
    }

    public function destroy(Request $request, Role $role)
    {
        $this->ensurePermission($request, 'delete roles');

        $name = $role->name;
        $role->delete();

        $this->activityLogService->log(
            $request,
            'roles',
            'delete',
            "Deleted role {$name}.",
            $request->user()
        );

        return $this->deleted('Role deleted successfully.');
    }
}
