<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\Request;

class ActivityLogService
{
    public function log(
        Request $request,
        string $module,
        string $action,
        string $description,
        ?Authenticatable $user = null
    ): void {
        $actor = $user ?? $request->user();

        ActivityLog::create([
            'user_id' => $actor?->getAuthIdentifier(),
            'action' => $action,
            'module' => $module,
            'description' => $description,
            'ip_address' => $request->ip(),
        ]);
    }
}
