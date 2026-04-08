<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\BorrowTransactionResource;
use App\Http\Resources\HoldingResource;
use App\Http\Resources\MaterialResource;
use App\Models\BorrowTransaction;
use App\Models\Category;
use App\Models\Holding;
use App\Models\Material;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends BaseApiController
{
    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view reports');
        BorrowTransaction::syncStatuses();

        return $this->success([
            'summary' => [
                'materials' => Material::count(),
                'holdings' => Holding::count(),
                'inventory_value' => (float) Holding::sum('price'),
                'active_loans' => BorrowTransaction::whereIn('status', [
                    BorrowTransaction::STATUS_ACTIVE,
                    BorrowTransaction::STATUS_OVERDUE,
                ])->count(),
                'overdue_loans' => BorrowTransaction::where('status', BorrowTransaction::STATUS_OVERDUE)->count(),
            ],
            'category_breakdown' => Category::query()
                ->withCount('materials')
                ->orderByDesc('materials_count')
                ->get()
                ->map(fn (Category $category) => [
                    'name' => $category->name,
                    'materials' => $category->materials_count,
                ]),
            'status_breakdown' => Holding::query()
                ->select('status', DB::raw('count(*) as total'))
                ->groupBy('status')
                ->orderBy('status')
                ->get(),
            'recent_acquisitions' => Holding::query()
                ->with('material.authors')
                ->whereNotNull('acquisition_date')
                ->latest('acquisition_date')
                ->take(10)
                ->get(),
            'borrow_status_breakdown' => BorrowTransaction::query()
                ->select('status', DB::raw('count(*) as total'))
                ->groupBy('status')
                ->orderBy('status')
                ->get(),
            'borrowed_books_report' => BorrowTransactionResource::collection(
                BorrowTransaction::query()
                    ->with(['holding.material', 'processedByStaff'])
                    ->whereIn('status', [BorrowTransaction::STATUS_ACTIVE, BorrowTransaction::STATUS_OVERDUE])
                    ->orderBy('due_date')
                    ->take(10)
                    ->get()
            ),
            'returned_books_report' => BorrowTransactionResource::collection(
                BorrowTransaction::query()
                    ->with(['holding.material', 'processedByStaff'])
                    ->where('status', BorrowTransaction::STATUS_RETURNED)
                    ->latest('return_date')
                    ->take(10)
                    ->get()
            ),
            'overdue_books_report' => BorrowTransactionResource::collection(
                BorrowTransaction::query()
                    ->with(['holding.material', 'processedByStaff'])
                    ->where('status', BorrowTransaction::STATUS_OVERDUE)
                    ->orderBy('due_date')
                    ->take(10)
                    ->get()
            ),
            'missing_items_report' => HoldingResource::collection(
                Holding::query()
                    ->with('material')
                    ->where('status', Holding::STATUS_MISSING)
                    ->latest()
                    ->take(10)
                    ->get()
            ),
            'damaged_items_report' => HoldingResource::collection(
                Holding::query()
                    ->with('material')
                    ->where('status', Holding::STATUS_DAMAGED)
                    ->latest()
                    ->take(10)
                    ->get()
            ),
            'new_materials_report' => MaterialResource::collection(
                Material::query()
                    ->with(['authors', 'category', 'publisher', 'holdings'])
                    ->latest()
                    ->take(10)
                    ->get()
            ),
        ]);
    }
}
