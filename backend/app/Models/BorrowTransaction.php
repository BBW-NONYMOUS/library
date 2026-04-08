<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BorrowTransaction extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_ACTIVE = 'active';
    public const STATUS_RETURNED = 'returned';
    public const STATUS_OVERDUE = 'overdue';
    public const STATUS_CANCELLED = 'cancelled';

    public const STATUSES = [
        self::STATUS_PENDING,
        self::STATUS_ACTIVE,
        self::STATUS_RETURNED,
        self::STATUS_OVERDUE,
        self::STATUS_CANCELLED,
    ];

    public const BORROWER_TYPE_STUDENT = 'student';
    public const BORROWER_TYPE_GUEST = 'guest';
    public const BORROWER_TYPE_STAFF = 'staff';
    public const BORROWER_TYPE_FACULTY = 'faculty';

    public const BORROWER_TYPES = [
        self::BORROWER_TYPE_STUDENT,
        self::BORROWER_TYPE_GUEST,
        self::BORROWER_TYPE_STAFF,
        self::BORROWER_TYPE_FACULTY,
    ];

    protected $fillable = [
        'holding_id',
        'borrower_name',
        'borrower_email',
        'borrower_type',
        'borrower_id_number',
        'borrowed_by_staff_id',
        'borrow_date',
        'due_date',
        'return_date',
        'loan_duration_days',
        'status',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'borrow_date' => 'date',
            'due_date' => 'date',
            'return_date' => 'date',
            'loan_duration_days' => 'integer',
        ];
    }

    public function holding(): BelongsTo
    {
        return $this->belongsTo(Holding::class);
    }

    public function processedByStaff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'borrowed_by_staff_id');
    }

    public function scopeSearch($query, ?string $term)
    {
        if (! $term) {
            return $query;
        }

        return $query->where(function ($builder) use ($term) {
            $builder
                ->where('borrower_name', 'like', "%{$term}%")
                ->orWhere('borrower_email', 'like', "%{$term}%")
                ->orWhere('borrower_id_number', 'like', "%{$term}%")
                ->orWhereHas('holding', fn ($holdingQuery) => $holdingQuery
                    ->where('accession_number', 'like', "%{$term}%")
                    ->orWhere('barcode', 'like', "%{$term}%")
                    ->orWhere('call_number', 'like', "%{$term}%")
                    ->orWhereHas('material', fn ($materialQuery) => $materialQuery
                        ->where('title', 'like', "%{$term}%")));
        });
    }

    public static function syncStatuses(): void
    {
        static::query()
            ->whereNull('return_date')
            ->whereDate('due_date', '<', today())
            ->whereIn('status', [self::STATUS_ACTIVE, self::STATUS_OVERDUE])
            ->update(['status' => self::STATUS_OVERDUE]);

        static::query()
            ->whereNull('return_date')
            ->whereDate('due_date', '>=', today())
            ->where('status', self::STATUS_OVERDUE)
            ->update(['status' => self::STATUS_ACTIVE]);

        static::query()
            ->whereNotNull('return_date')
            ->where('status', '!=', self::STATUS_RETURNED)
            ->update(['status' => self::STATUS_RETURNED]);
    }

    public function getResolvedStatusAttribute(): string
    {
        if ($this->return_date) {
            return self::STATUS_RETURNED;
        }

        if (
            in_array($this->status, [self::STATUS_ACTIVE, self::STATUS_OVERDUE], true)
            && $this->due_date
            && $this->due_date->isBefore(today())
        ) {
            return self::STATUS_OVERDUE;
        }

        return $this->status;
    }

    public function getDaysOverdueAttribute(): int
    {
        if ($this->resolved_status !== self::STATUS_OVERDUE || ! $this->due_date) {
            return 0;
        }

        return max(0, $this->due_date->diffInDays(today()));
    }
}
