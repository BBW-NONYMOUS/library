<?php

namespace App\Http\Requests\Holdings;

use App\Models\Holding;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreHoldingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'material_id' => ['required', 'exists:materials,id'],
            'accession_number' => ['required', 'string', 'max:255', Rule::unique('holdings', 'accession_number')],
            'barcode' => ['required', 'string', 'max:255', Rule::unique('holdings', 'barcode')],
            'call_number' => ['required', 'string', 'max:255'],
            'copy_number' => ['required', 'integer', 'min:1'],
            'shelf_location' => ['nullable', 'string', 'max:255'],
            'acquisition_date' => ['nullable', 'date'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'status' => ['required', Rule::in(Holding::STATUSES)],
            'remarks' => ['nullable', 'string'],
        ];
    }
}
