<?php

namespace App\Http\Resources;

use App\Models\BorrowTransaction;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BorrowTransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $status = $this->resolved_status;

        return [
            'id' => $this->id,
            'holding_id' => $this->holding_id,
            'holding' => $this->whenLoaded('holding', fn () => [
                'id' => $this->holding?->id,
                'accession_number' => $this->holding?->accession_number,
                'barcode' => $this->holding?->barcode,
                'call_number' => $this->holding?->call_number,
                'status' => $this->holding?->status,
                'material_id' => $this->holding?->material_id,
                'material_title' => $this->holding?->material?->title,
            ]),
            'borrower_name' => $this->borrower_name,
            'borrower_email' => $this->borrower_email,
            'borrower_type' => $this->borrower_type,
            'borrower_id_number' => $this->borrower_id_number,
            'borrowed_by_staff_id' => $this->borrowed_by_staff_id,
            'processed_by_staff' => $this->whenLoaded('processedByStaff', fn () => [
                'id' => $this->processedByStaff?->id,
                'full_name' => $this->processedByStaff?->full_name,
                'email' => $this->processedByStaff?->email,
            ]),
            'borrow_date' => $this->borrow_date?->toDateString(),
            'due_date' => $this->due_date?->toDateString(),
            'return_date' => $this->return_date?->toDateString(),
            'loan_duration_days' => $this->loan_duration_days,
            'status' => $status,
            'is_overdue' => $status === BorrowTransaction::STATUS_OVERDUE,
            'days_overdue' => $this->days_overdue,
            'remarks' => $this->remarks,
            'created_at' => $this->created_at,
        ];
    }
}
