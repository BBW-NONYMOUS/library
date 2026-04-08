<?php

namespace App\Http\Requests\BorrowTransactions;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCatalogBorrowRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'holding_id' => ['required', 'exists:holdings,id'],
            'borrower_name' => ['required', 'string', 'max:255'],
            'borrower_email' => ['nullable', 'email', 'max:255'],
            'borrower_id_number' => ['required', 'string', 'max:255'],
            'loan_duration_days' => ['required', 'integer', Rule::in([3, 7, 14])],
            'remarks' => ['nullable', 'string'],
        ];
    }
}
