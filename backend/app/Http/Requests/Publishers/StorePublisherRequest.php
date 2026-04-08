<?php

namespace App\Http\Requests\Publishers;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePublisherRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('publishers', 'name')],
            'address' => ['nullable', 'string', 'max:255'],
        ];
    }
}
