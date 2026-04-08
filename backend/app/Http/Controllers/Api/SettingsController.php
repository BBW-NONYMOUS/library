<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Settings\UpdateSettingsRequest;
use App\Services\SettingsService;
use Illuminate\Http\Request;

class SettingsController extends BaseApiController
{
    public function __construct(private readonly SettingsService $settingsService)
    {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view settings');

        return $this->success($this->settingsService->all());
    }

    public function update(UpdateSettingsRequest $request)
    {
        $this->ensurePermission($request, 'update settings');

        return $this->success($this->settingsService->update($request->validated()), 'Settings updated successfully.');
    }
}
