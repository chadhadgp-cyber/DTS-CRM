<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Agence extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'legal_name',
        'registration_number',
        'tva_number',
        'tva_rate',
        'currency',
        'logo',
        'quote_prefix',
        'quote_counter',
        'invoice_prefix',
        'invoice_counter',
        'reservation_prefix',
        'reservation_counter',
        'address',
        'phone',
        'email',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'tva_rate' => 'decimal:2',
            'quote_counter' => 'integer',
            'invoice_counter' => 'integer',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'code' => $this->code,
            'legal_name' => $this->legal_name,
            'registration_number' => $this->registration_number,
            'tva_number' => $this->tva_number,
            'tva_rate' => $this->tva_rate,
            'currency' => $this->currency,
            // logo : chemin local (/storage/…) ou URL externe
            'logo' => $this->logo && ! str_starts_with($this->logo, 'http')
                ? url('storage/'.$this->logo)
                : $this->logo,
            'quote_prefix' => $this->quote_prefix,
            'quote_counter' => $this->quote_counter,
            'invoice_prefix' => $this->invoice_prefix,
            'invoice_counter' => $this->invoice_counter,
            'reservation_prefix' => $this->reservation_prefix ?? 'RES-',
            'reservation_counter' => $this->reservation_counter ?? 1,
            'address' => $this->address,
            'phone' => $this->phone,
            'email' => $this->email,
            'is_active' => $this->is_active,
            'users_count' => $this->users_count ?? $this->users()->count(),
            'created_at' => $this->created_at,
        ];
    }
}
