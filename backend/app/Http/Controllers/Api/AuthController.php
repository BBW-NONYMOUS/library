<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends BaseApiController
{
    public function __construct(private readonly ActivityLogService $activityLogService)
    {
    }

    public function login(LoginRequest $request)
    {
        if (! Auth::attempt($request->validated())) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $request->session()->regenerate();

        $this->activityLogService->log(
            $request,
            'authentication',
            'login',
            'User signed in to the admin dashboard.',
            $request->user()
        );

        return $this->success(new UserResource($request->user()->load('roles.permissions')), 'Login successful.');
    }

    public function me(Request $request)
    {
        return $this->success(new UserResource($request->user()->load('roles.permissions')));
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        $this->activityLogService->log(
            $request,
            'authentication',
            'logout',
            'User signed out of the admin dashboard.',
            $user
        );

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return $this->success(null, 'Logout successful.');
    }
}
