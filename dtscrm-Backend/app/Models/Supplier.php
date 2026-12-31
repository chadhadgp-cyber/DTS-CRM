<?php

namespace App\Models;

use App\Enums\SupplierType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
    protected $attributes = ['is_active' => true, 'type' => 'other'];

    protected $fillable = [
        'agence_id', 'name', 'type', 'contact_name', 'email',
        'phone', 'country', 'notes', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'type' => SupplierType::class,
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
            'type' => $this->type->value,
            'type_label' => $this->type->label(),
            'contact_name' => $this->contact_name,
            'email' => $this->email,
            'phone' => $this->phone,
            'country' => $this->country,
            'notes' => $this->notes,
            'is_active' => $this->is_active,
            'packages_count' => $this->packages_count ?? null,
        ];
    }
}
