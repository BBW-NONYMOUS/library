<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Material extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'subtitle',
        'edition',
        'isbn',
        'issn',
        'publication_year',
        'category_id',
        'publisher_id',
        'language',
        'material_type',
        'ddc_class',
        'series_title',
        'series_number',
        'physical_description',
        'description',
        'notes',
        'table_of_contents',
        'cover_image',
        'created_by',
        'updated_by',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function publisher(): BelongsTo
    {
        return $this->belongsTo(Publisher::class);
    }

    public function authors(): BelongsToMany
    {
        return $this->belongsToMany(Author::class, 'material_authors')->withTimestamps();
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'material_subjects')->withTimestamps();
    }

    public function holdings(): HasMany
    {
        return $this->hasMany(Holding::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function scopeSearch($query, ?string $term)
    {
        if (! $term) {
            return $query;
        }

        return $query->where(function ($builder) use ($term) {
            $builder
                ->where('title', 'like', "%{$term}%")
                ->orWhere('subtitle', 'like', "%{$term}%")
                ->orWhere('isbn', 'like', "%{$term}%")
                ->orWhereHas('authors', fn ($authorQuery) => $authorQuery
                    ->where('first_name', 'like', "%{$term}%")
                    ->orWhere('middle_name', 'like', "%{$term}%")
                    ->orWhere('last_name', 'like', "%{$term}%"))
                ->orWhereHas('subjects', fn ($subjectQuery) => $subjectQuery
                    ->where('name', 'like', "%{$term}%"))
                ->orWhereHas('holdings', fn ($holdingQuery) => $holdingQuery
                    ->where('call_number', 'like', "%{$term}%")
                    ->orWhere('barcode', 'like', "%{$term}%"))
                ->orWhere('issn', 'like', "%{$term}%")
                ->orWhere('series_title', 'like', "%{$term}%")
                ->orWhere('ddc_class', 'like', "%{$term}%")
                ->orWhere('notes', 'like', "%{$term}%");
        });
    }
}
