<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\ActivityLogResource;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends BaseApiController
{
    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view activity logs');

        $logs = ActivityLog::query()
            ->with('user')
            ->when($request->string('search')->toString(), fn ($query, $value) => $query->where('description', 'like', "%{$value}%"))
            ->when($request->filled('module'), fn ($query) => $query->where('module', $request->string('module')))
            ->when($request->filled('action'), fn ($query) => $query->where('action', $request->string('action')))
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return $this->withMeta(ActivityLogResource::collection($logs->items()), [
            'current_page' => $logs->currentPage(),
            'last_page' => $logs->lastPage(),
            'per_page' => $logs->perPage(),
            'total' => $logs->total(),
        ]);
    }
}
