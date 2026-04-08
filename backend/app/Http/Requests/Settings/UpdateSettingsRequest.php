<?php

namespace App\Http\Requests\Settings;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'library_name' => ['required', 'string', 'max:255'],
            'library_code' => ['required', 'string', 'max:50'],
            'contact_email' => ['required', 'email'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'default_language' => ['required', 'string', 'max:50'],
            'max_search_results' => ['required', 'integer', 'min:1', 'max:100'],
            'allow_guest_view' => ['required', 'boolean'],
            'catalog_notice' => ['nullable', 'string'],
        ];
    }
}
