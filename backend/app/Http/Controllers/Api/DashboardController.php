<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\ActivityLogResource;
use App\Http\Resources\BorrowTransactionResource;
use App\Http\Resources\MaterialResource;
use App\Models\ActivityLog;
use App\Models\BorrowTransaction;
use App\Models\Category;
use App\Models\Holding;
use App\Models\Material;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends BaseApiController
{
    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view dashboard');
        BorrowTransaction::syncStatuses();

        // Acquisition trend: holdings added per month for the last 12 months
        $acquisitionTrend = Holding::query()
            ->select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month"),
                DB::raw('count(*) as total')
            )
            ->where('created_at', '>=', now()->subMonths(12)->startOfMonth())
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn ($row) => [
                'month' => $row->month,
                'total' => (int) $row->total,
            ]);

        // Holdings by material type
        $holdingsByType = Material::query()
            ->select('material_type', DB::raw('count(*) as total'))
            ->whereNotNull('material_type')
            ->groupBy('material_type')
            ->orderByDesc('total')
            ->get()
            ->map(fn ($row) => [
                'type'  => $row->material_type ?? 'Unspecified',
                'total' => (int) $row->total,
            ]);

        return $this->success([
            'stats' => [
                'total_materials'          => Material::count(),
                'total_holdings'           => Holding::count(),
                'available_items'          => Holding::where('status', Holding::STATUS_AVAILABLE)->count(),
                'borrowed_items'           => Holding::where('status', Holding::STATUS_BORROWED)->count(),
                'overdue_items'            => BorrowTransaction::where('status', BorrowTransaction::STATUS_OVERDUE)->count(),
                'missing_items'            => Holding::where('status', Holding::STATUS_MISSING)->count(),
                'damaged_items'            => Holding::where('status', Holding::STATUS_DAMAGED)->count(),
                'active_borrow_transactions' => BorrowTransaction::whereIn('status', [
                    BorrowTransaction::STATUS_ACTIVE,
                    BorrowTransaction::STATUS_OVERDUE,
                ])->count(),
            ],
            'recent_materials' => MaterialResource::collection(
                Material::query()->with(['authors', 'category', 'publisher', 'holdings'])->latest()->take(5)->get()
            ),
            'active_borrow_transactions' => BorrowTransactionResource::collection(
                BorrowTransaction::query()
                    ->with(['holding.material', 'processedByStaff'])
                    ->whereIn('status', [BorrowTransaction::STATUS_ACTIVE, BorrowTransaction::STATUS_OVERDUE])
                    ->orderBy('due_date')
                    ->take(6)
                    ->get()
            ),
            'recent_activity_logs' => ActivityLogResource::collection(
                ActivityLog::query()->with('user')->latest()->take(8)->get()
            ),
            'holdings_by_status' => Holding::query()
                ->select('status', DB::raw('count(*) as total'))
                ->groupBy('status')
                ->orderBy('status')
                ->get()
                ->map(fn ($row) => [
                    'status' => $row->status,
                    'total'  => (int) $row->total,
                ]),
            'materials_by_category' => Category::query()
                ->withCount('materials')
                ->orderByDesc('materials_count')
                ->take(8)
                ->get()
                ->map(fn (Category $category) => [
                    'name'  => $category->name,
                    'total' => $category->materials_count,
                ]),
            'acquisition_trend'   => $acquisitionTrend,
            'holdings_by_type'    => $holdingsByType,
        ]);
    }
}
