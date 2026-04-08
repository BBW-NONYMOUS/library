<?php

namespace App\Http\Resources;

use App\Models\Holding;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MaterialResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $holdings = $this->whenLoaded('holdings');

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
            'series_number' => $this->series_number,
            'physical_description' => $this->physical_description,
            'description' => $this->description,
            'notes' => $this->notes,
            'table_of_contents' => $this->table_of_contents,
            'cover_image' => $this->cover_image,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'publisher' => new PublisherResource($this->whenLoaded('publisher')),
            'authors' => AuthorResource::collection($this->whenLoaded('authors')),
            'subjects' => SubjectResource::collection($this->whenLoaded('subjects')),
            'holdings' => HoldingResource::collection($holdings),
            'total_copies' => $this->whenLoaded('holdings', fn () => $this->holdings->count()),
            'available_copies' => $this->whenLoaded('holdings', fn () => $this->holdings->where('status', Holding::STATUS_AVAILABLE)->count()),
            'created_by' => $this->whenLoaded('creator', fn () => $this->creator?->full_name),
            'updated_by' => $this->whenLoaded('updater', fn () => $this->updater?->full_name),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
