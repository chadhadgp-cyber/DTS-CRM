<?php

namespace App\Models;

use App\Enums\QuoteStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quote extends Model
{
    protected $fillable = [
        'agence_id', 'client_id', 'user_id', 'created_by', 'number', 'status',
        'issue_date', 'valid_until', 'currency', 'discount_percent', 'tva_rate',
        'subtotal_ht', 'discount_amount', 'tva_amount', 'total_ttc',
        'notes', 'terms', 'sent_at', 'accepted_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => QuoteStatus::class,
            'issue_date' => 'date',
            'valid_until' => 'date',
            'sent_at' => 'datetime',
            'accepted_at' => 'datetime',
            'discount_percent' => 'decimal:2',
            'tva_rate' => 'decimal:2',
            'subtotal_ht' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'tva_amount' => 'decimal:2',
            'total_ttc' => 'decimal:2',
        ];
    }

    public function agence(): BelongsTo
    {
        return $this->belongsTo(Agence::class);
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function lines(): HasMany
    {
        return $this->hasMany(QuoteLine::class)->orderBy('sort_order');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    /**
     * Recalcule et persiste les totaux à partir des lignes.
     */
    public function recalculateTotals(): void
    {
        $subtotal = (float) $this->lines()->sum('total_ht');
        $discount = round($subtotal * ((float) $this->discount_percent / 100), 2);
        $base = $subtotal - $discount;
        $tva = round($base * ((float) $this->tva_rate / 100), 2);

        $this->update([
            'subtotal_ht' => $subtotal,
            'discount_amount' => $discount,
            'tva_amount' => $tva,
            'total_ttc' => $base + $tva,
        ]);
    }

    public function toPublicArray(): array
    {
        $this->loadMissing(['client', 'agent:id,name', 'lines']);

        return [
            'id' => $this->id,
            'number' => $this->number,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'issue_date' => $this->issue_date?->toDateString(),
            'valid_until' => $this->valid_until?->toDateString(),
            'currency' => $this->currency,
            'discount_percent' => (float) $this->discount_percent,
            'tva_rate' => (float) $this->tva_rate,
            'subtotal_ht' => (float) $this->subtotal_ht,
            'discount_amount' => (float) $this->discount_amount,
            'tva_amount' => (float) $this->tva_amount,
            'total_ttc' => (float) $this->total_ttc,
            'notes' => $this->notes,
            'terms' => $this->terms,
            'sent_at' => $this->sent_at,
            'accepted_at' => $this->accepted_at,
            'client' => $this->client ? [
                'id' => $this->client->id,
                'name' => $this->client->first_name.' '.$this->client->last_name,
                'email' => $this->client->email,
                'phone' => $this->client->phone,
            ] : null,
            'client_id' => $this->client_id,
            'agent' => $this->agent ? ['id' => $this->agent->id, 'name' => $this->agent->name] : null,
            'user_id' => $this->user_id,
            'lines' => $this->lines->map->toPublicArray()->values()->all(),
            'created_at' => $this->created_at,
        ];
    }
}
