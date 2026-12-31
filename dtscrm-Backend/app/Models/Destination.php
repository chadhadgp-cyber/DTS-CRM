<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Destination extends Model
{
    protected $attributes = ['is_active' => true];

    protected $fillable = [
        'agence_id', 'name', 'country', 'description', 'image',
        'best_season', 'min_duration_days', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'min_duration_days' => 'integer',
        ];
    }

    public function agence(): BelongsTo
    {
        return $this->belongsTo(Agence::class);
    }

    public function packages(): HasMany
    {
        return $this->hasMany(Package::class);
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'country' => $this->country,
            'description' => $this->description,
            'image' => $this->image,
            'best_season' => $this->best_season,
            'min_duration_days' => $this->min_duration_days,
            'is_active' => $this->is_active,
            'packages_count' => $this->packages_count ?? null,
        ];
    }
}
