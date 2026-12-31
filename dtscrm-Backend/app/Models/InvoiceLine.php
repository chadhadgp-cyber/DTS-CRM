<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InvoiceLine extends Model
{
    protected $fillable = [
        'invoice_id', 'description', 'quantity', 'unit',
        'unit_price_ht', 'discount_percent', 'total_ht', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:2',
            'unit_price_ht' => 'decimal:2',
            'discount_percent' => 'decimal:2',
            'total_ht' => 'decimal:2',
            'sort_order' => 'integer',
        ];
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'description' => $this->description,
            'quantity' => (float) $this->quantity,
            'unit' => $this->unit,
            'unit_price_ht' => (float) $this->unit_price_ht,
            'discount_percent' => (float) $this->discount_percent,
            'total_ht' => (float) $this->total_ht,
            'sort_order' => $this->sort_order,
        ];
    }
}
