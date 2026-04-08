<?php

namespace App\Http\Requests\Materials;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMaterialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $materialId = $this->route('material')->id;

        return [
            'title'                => ['required', 'string', 'max:500'],
            'subtitle'             => ['nullable', 'string', 'max:300'],
            'edition'              => ['nullable', 'string', 'max:100'],
            'isbn'                 => ['nullable', 'string', 'max:50', Rule::unique('materials', 'isbn')->ignore($materialId)],
            'issn'                 => ['nullable', 'string', 'max:20'],
            'publication_year'     => ['nullable', 'integer', 'min:1400', 'max:2099'],
            'material_type'        => ['nullable', 'string', 'max:50'],
            'ddc_class'            => ['nullable', 'string', 'max:30'],
            'series_title'         => ['nullable', 'string', 'max:300'],
            'series_number'        => ['nullable', 'string', 'max:50'],
            'physical_description' => ['nullable', 'string', 'max:300'],
            'category_id'          => ['nullable', 'exists:categories,id'],
            'publisher_id'         => ['nullable', 'exists:publishers,id'],
            'language'             => ['required', 'string', 'max:50'],
            'description'          => ['nullable', 'string'],
            'notes'                => ['nullable', 'string'],
            'table_of_contents'    => ['nullable', 'string'],
            'cover_image'          => ['nullable', 'string', 'max:500'],
            'author_ids'           => ['nullable', 'array'],
            'author_ids.*'         => ['integer', 'exists:authors,id'],
            'subject_ids'          => ['nullable', 'array'],
            'subject_ids.*'        => ['integer', 'exists:subjects,id'],
        ];
    }
}
