<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class BaseApiController extends Controller
{
    protected function success(mixed $data = null, string $message = 'Request successful.', int $status = 200): JsonResponse
    {
        return response()->json([
            'message' => $message,
            'data' => $data,
        ], $status);
    }

    protected function withMeta(mixed $data, array $meta, string $message = 'Request successful.'): JsonResponse
    {
        return response()->json([
            'message' => $message,
            'data' => $data,
            'meta' => $meta,
        ]);
    }

    protected function deleted(string $message = 'Record deleted successfully.'): JsonResponse
    {
        return response()->json([
            'message' => $message,
        ]);
    }

    protected function ensurePermission(Request $request, string $permission): void
    {
        if (! $request->user() || ! $request->user()->can($permission)) {
            throw new HttpException(403, 'You do not have permission to perform this action.');
        }
    }
}
