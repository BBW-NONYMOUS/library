<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\CatalogMaterialResource;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\Holding;
use App\Models\Material;
use Illuminate\Http\Request;

class CatalogController extends BaseApiController
{
    public function home()
    {
        return $this->success([
            'featured_materials' => CatalogMaterialResource::collection(
                Material::query()->with(['authors', 'category', 'publisher', 'holdings'])->latest()->take(6)->get()
            ),
            'featured_categories' => CategoryResource::collection(
                Category::query()->withCount('materials')->orderByDesc('materials_count')->take(6)->get()
            ),
            'stats' => [
                'total_titles'     => Material::count(),
                'total_copies'     => Holding::count(),
                'available_copies' => Holding::where('status', Holding::STATUS_AVAILABLE)->count(),
            ],
        ]);
    }

    public function index(Request $request)
    {
        $materials = Material::query()
            ->with(['authors', 'subjects', 'category', 'publisher', 'holdings'])
            ->when($request->string('q')->toString(), fn ($query, $value) => $query->search($value))
            ->when($request->string('title')->toString(), fn ($query, $value) => $query->where('title', 'like', "%{$value}%"))
            ->when($request->string('author')->toString(), fn ($query, $value) => $query->whereHas('authors', fn ($builder) => $builder
                ->where('first_name', 'like', "%{$value}%")
                ->orWhere('middle_name', 'like', "%{$value}%")
                ->orWhere('last_name', 'like', "%{$value}%")))
            ->when($request->string('subject')->toString(), fn ($query, $value) => $query->whereHas('subjects', fn ($builder) => $builder
                ->where('name', 'like', "%{$value}%")))
            ->when($request->string('isbn')->toString(), fn ($query, $value) => $query->where('isbn', 'like', "%{$value}%"))
            ->when($request->string('call_number')->toString(), fn ($query, $value) => $query->whereHas('holdings', fn ($builder) => $builder
                ->where('call_number', 'like', "%{$value}%")))
            ->when($request->filled('category_id'), fn ($query) => $query->where('category_id', $request->integer('category_id')))
            ->when($request->filled('material_type'), fn ($query) => $query->where('material_type', $request->string('material_type')))
            ->when($request->filled('language'), fn ($query) => $query->where('language', $request->string('language')))
            ->when($request->filled('year_from'), fn ($query) => $query->where('publication_year', '>=', $request->integer('year_from')))
            ->when($request->filled('year_to'), fn ($query) => $query->where('publication_year', '<=', $request->integer('year_to')))
            ->when($request->filled('availability'), function ($query) use ($request) {
                if ($request->string('availability') === 'available') {
                    $query->whereHas('holdings', fn ($b) => $b->where('status', Holding::STATUS_AVAILABLE));
                }
            })
            ->paginate($request->integer('per_page', 12));

        return $this->withMeta(CatalogMaterialResource::collection($materials->items()), [
            'current_page' => $materials->currentPage(),
            'last_page'    => $materials->lastPage(),
            'per_page'     => $materials->perPage(),
            'total'        => $materials->total(),
        ]);
    }

    public function show(Material $material)
    {
        return $this->success(new CatalogMaterialResource($material->load(['authors', 'subjects', 'category', 'publisher', 'holdings'])));
    }
}
