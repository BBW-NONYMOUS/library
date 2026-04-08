<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HoldingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'material_id' => $this->material_id,
            'material_title' => $this->whenLoaded('material', fn () => $this->material?->title),
            'material_authors' => $this->whenLoaded('material', fn () => $this->material?->authors?->map->full_name->values()),
            'accession_number' => $this->accession_number,
            'barcode' => $this->barcode,
            'call_number' => $this->call_number,
            'copy_number' => $this->copy_number,
            'volume' => $this->volume,
            'shelf_location' => $this->shelf_location,
            'acquisition_date' => $this->acquisition_date?->toDateString(),
            'price' => $this->price,
            'source' => $this->source,
            'fund_source' => $this->fund_source,
            'barcode_printed' => $this->barcode_printed,
            'status' => $this->status,
            'remarks' => $this->remarks,
            'withdrawal_reason' => $this->withdrawal_reason,
            'current_borrow_transaction_id' => $this->whenLoaded('currentBorrowTransaction', fn () => $this->currentBorrowTransaction?->id),
            'current_borrower_name' => $this->whenLoaded('currentBorrowTransaction', fn () => $this->currentBorrowTransaction?->borrower_name),
            'current_borrow_due_date' => $this->whenLoaded('currentBorrowTransaction', fn () => $this->currentBorrowTransaction?->due_date?->toDateString()),
            'current_borrow_status' => $this->whenLoaded('currentBorrowTransaction', fn () => $this->currentBorrowTransaction?->resolved_status),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
