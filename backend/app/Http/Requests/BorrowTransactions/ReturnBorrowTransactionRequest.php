<?php

namespace App\Http\Requests\BorrowTransactions;

use Illuminate\Foundation\Http\FormRequest;

class ReturnBorrowTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'return_date' => ['nullable', 'date'],
            'remarks' => ['nullable', 'string'],
        ];
    }
}
