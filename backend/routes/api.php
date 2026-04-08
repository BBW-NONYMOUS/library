<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AuthorController;
use App\Http\Controllers\Api\BorrowTransactionController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\CatalogBorrowRequestController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\HoldingController;
use App\Http\Controllers\Api\IsbnLookupController;
use App\Http\Controllers\Api\LabelController;
use App\Http\Controllers\Api\MaterialController;
use App\Http\Controllers\Api\PublisherController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

Route::prefix('catalog')->group(function () {
    Route::get('home', [CatalogController::class, 'home']);
    Route::get('search', [CatalogController::class, 'index']);
    Route::get('materials/{material}', [CatalogController::class, 'show']);
    Route::post('borrow-requests', [CatalogBorrowRequestController::class, 'store']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index']);

    Route::apiResource('users', UserController::class);
    Route::apiResource('roles', RoleController::class)->except(['create', 'edit']);
    Route::apiResource('authors', AuthorController::class);
    Route::apiResource('subjects', SubjectController::class);
    Route::apiResource('categories', CategoryController::class);
    Route::apiResource('publishers', PublisherController::class);
    Route::apiResource('materials', MaterialController::class);
    Route::apiResource('holdings', HoldingController::class);

    Route::get('borrow-transactions', [BorrowTransactionController::class, 'index']);
    Route::post('borrow-transactions', [BorrowTransactionController::class, 'store']);
    Route::get('borrow-transactions/{borrowTransaction}', [BorrowTransactionController::class, 'show']);
    Route::put('borrow-transactions/{borrowTransaction}', [BorrowTransactionController::class, 'update']);
    Route::post('borrow-transactions/{borrowTransaction}/return', [BorrowTransactionController::class, 'markReturned']);

    // ISBN lookup (Open Library)
    Route::get('isbn-lookup/{isbn}', [IsbnLookupController::class, 'show']);

    // Label generation
    Route::get('labels', [LabelController::class, 'index']);
    Route::post('labels/mark-printed', [LabelController::class, 'markPrinted']);

    Route::get('reports', [ReportController::class, 'index']);
    Route::get('activity-logs', [ActivityLogController::class, 'index']);
    Route::get('settings', [SettingsController::class, 'index']);
    Route::put('settings', [SettingsController::class, 'update']);
});
