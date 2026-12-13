<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Borrowing extends Model
{
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'equipment_id',
        'quantity',
        'returned_quantity',
        'missing_quantity',
        'return_condition',
        'borrow_date',
        'return_date',
        'status',
        'permit_file_path',
        'notes',
        'return_notes',
        'return_attachment_path',
        'returned_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'returned_quantity' => 'integer',
            'missing_quantity' => 'integer',
            'borrow_date' => 'date:Y-m-d',
            'return_date' => 'date:Y-m-d',
            'returned_at' => 'datetime',
        ];
    }

    public function scopeWithMissingItems(Builder $query): Builder
    {
        return $query->where('missing_quantity', '>', 0);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function equipment(): BelongsTo
    {
        return $this->belongsTo(Equipment::class);
    }
}
