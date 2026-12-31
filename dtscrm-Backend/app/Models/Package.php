<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Package extends Model
{
    protected $table = 'packages';

    protected $attributes = ['is_active' => true];

    protected $fillable = [
        'agence_id', 'destination_id', 'supplier_id', 'name', 'description',
        'duration', 'duration_days', 'price_cost', 'price_sale', 'includes', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'duration_days' => 'integer',
            'price_cost' => 'decimal:2',
            'price_sale' => 'decimal:2',
        ];
    }

    public function agence(): BelongsTo
    {
        return $this->belongsTo(Agence::class);
    }

    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function toPublicArray(): array
    {
        $this->loadMissing(['destination:id,name,country', 'supplier:id,name,type']);
        $cost = (float) $this->price_cost;
        $sale = (float) $this->price_sale;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'duration' => $this->duration,
            'duration_days' => $this->duration_days,
            'price_cost' => $cost,
            'price_sale' => $sale,
            'margin' => round($sale - $cost, 2),
            'margin_percent' => $cost > 0 ? round(($sale - $cost) / $cost * 100, 1) : null,
            'includes' => $this->includes,
            'is_active' => $this->is_active,
            'destination' => $this->destination ? $this->destination->toPublicArray() : null,
            'supplier' => $this->supplier ? $this->supplier->toPublicArray() : null,
            'destination_id' => $this->destination_id,
            'supplier_id' => $this->supplier_id,
        ];
    }
}
