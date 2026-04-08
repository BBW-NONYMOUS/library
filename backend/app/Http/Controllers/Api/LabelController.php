<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\HoldingResource;
use App\Models\Holding;
use Illuminate\Http\Request;

class LabelController extends BaseApiController
{
    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view holdings');

        $ids = $request->input('ids', []);

        $holdings = Holding::query()
            ->with(['material.authors'])
            ->when(! empty($ids), fn ($q) => $q->whereIn('id', $ids))
            ->when(empty($ids), fn ($q) => $q->latest()->take(50))
            ->get();

        $labels = $holdings->map(fn (Holding $h) => [
            'id'               => $h->id,
            'accession_number' => $h->accession_number,
            'barcode'          => $h->barcode,
            'call_number'      => $h->call_number,
            'copy_number'      => $h->copy_number,
            'volume'           => $h->volume,
            'shelf_location'   => $h->shelf_location,
            'barcode_printed'  => $h->barcode_printed,
            'material_title'   => $h->material?->title,
            'material_authors' => $h->material?->authors?->map->full_name->values(),
        ]);

        return $this->success($labels);
    }

    public function markPrinted(Request $request)
    {
        $this->ensurePermission($request, 'update holdings');

        $ids = $request->input('ids', []);
        Holding::whereIn('id', $ids)->update(['barcode_printed' => true]);

        return $this->success(null, 'Labels marked as printed.');
    }
}
