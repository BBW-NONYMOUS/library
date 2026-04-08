<?php

namespace App\Http\Requests\BorrowTransactions;

use App\Models\BorrowTransaction;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBorrowTransactionRequest extends FormRequest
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
            'borrower_type' => ['required', Rule::in(BorrowTransaction::BORROWER_TYPES)],
            'borrower_id_number' => ['nullable', 'string', 'max:255'],
            'borrow_date' => ['required', 'date'],
            'due_date' => ['required', 'date', 'after_or_equal:borrow_date'],
            'loan_duration_days' => ['required', 'integer', 'min:1', 'max:60'],
            'status' => ['nullable', Rule::in([
                BorrowTransaction::STATUS_PENDING,
                BorrowTransaction::STATUS_ACTIVE,
                BorrowTransaction::STATUS_OVERDUE,
                BorrowTransaction::STATUS_CANCELLED,
            ])],
            'remarks' => ['nullable', 'string'],
        ];
    }
}
