<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Holding extends Model
{
    use HasFactory;

    public const STATUS_AVAILABLE = 'available';
    public const STATUS_BORROWED = 'borrowed';
    public const STATUS_CHECKED_OUT = self::STATUS_BORROWED;
    public const STATUS_MISSING = 'missing';
    public const STATUS_DAMAGED = 'damaged';
    public const STATUS_UNDER_PROCESSING = 'under_processing';
    public const STATUS_PROCESSING = self::STATUS_UNDER_PROCESSING;
    public const STATUS_WITHDRAWN = 'withdrawn';

    public const STATUSES = [
        self::STATUS_AVAILABLE,
        self::STATUS_BORROWED,
        self::STATUS_MISSING,
        self::STATUS_DAMAGED,
        self::STATUS_UNDER_PROCESSING,
        self::STATUS_WITHDRAWN,
    ];

    public const SOURCES = ['purchase', 'donation', 'exchange', 'transfer', 'other'];

    protected $fillable = [
        'material_id',
        'accession_number',
        'barcode',
        'call_number',
        'copy_number',
        'volume',
        'shelf_location',
        'acquisition_date',
        'price',
        'source',
        'fund_source',
        'barcode_printed',
        'status',
        'remarks',
        'withdrawal_reason',
    ];

    protected function casts(): array
    {
        return [
            'acquisition_date' => 'date',
            'price' => 'decimal:2',
            'barcode_printed' => 'boolean',
        ];
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    public function borrowTransactions(): HasMany
    {
        return $this->hasMany(BorrowTransaction::class);
    }

    public function currentBorrowTransaction(): HasOne
    {
        return $this->hasOne(BorrowTransaction::class)
            ->whereIn('status', [BorrowTransaction::STATUS_ACTIVE, BorrowTransaction::STATUS_OVERDUE])
            ->latestOfMany();
    }
}
