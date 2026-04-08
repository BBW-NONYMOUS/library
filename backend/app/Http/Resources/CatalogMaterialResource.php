<?php

namespace App\Http\Resources;

use App\Models\Holding;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CatalogMaterialResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $availableCopies = $this->holdings->where('status', Holding::STATUS_AVAILABLE)->count();
        $borrowedCopies = $this->holdings->where('status', Holding::STATUS_BORROWED)->count();

        return [
            'id' => $this->id,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'edition' => $this->edition,
            'isbn' => $this->isbn,
            'issn' => $this->issn,
            'publication_year' => $this->publication_year,
            'language' => $this->language,
            'material_type' => $this->material_type,
            'ddc_class' => $this->ddc_class,
            'series_title' => $this->series_title,
            'physical_description' => $this->physical_description,
            'description' => $this->description,
            'notes' => $this->notes,
            'cover_image' => $this->cover_image,
            'category' => $this->category?->name,
            'publisher' => $this->publisher?->name,
            'authors' => $this->authors->map->full_name->values(),
            'subjects' => $this->subjects->pluck('name')->values(),
            'available_copies' => $availableCopies,
            'borrowed_copies' => $borrowedCopies,
            'total_copies' => $this->holdings->count(),
            'availability_status' => $availableCopies > 0
                ? 'Available'
                : ($borrowedCopies > 0 ? 'Currently Borrowed' : 'Unavailable'),
            'shelf_locations' => $this->holdings->pluck('shelf_location')->filter()->unique()->values(),
            'call_numbers' => $this->holdings->pluck('call_number')->filter()->unique()->values(),
            'holdings' => HoldingResource::collection($this->whenLoaded('holdings')),
        ];
    }
}
