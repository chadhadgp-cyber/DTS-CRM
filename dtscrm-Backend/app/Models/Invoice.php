<?php

namespace App\Models;

use App\Enums\InvoiceStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Invoice extends Model
{
    protected $fillable = [
        'agence_id', 'client_id', 'quote_id', 'user_id', 'created_by', 'number', 'status',
        'issue_date', 'due_date', 'currency', 'discount_percent', 'tva_rate',
        'subtotal_ht', 'discount_amount', 'tva_amount', 'total_ttc', 'paid_amount',
        'notes', 'terms', 'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => InvoiceStatus::class,
            'issue_date' => 'date',
            'due_date' => 'date',
            'sent_at' => 'datetime',
            'discount_percent' => 'decimal:2',
            'tva_rate' => 'decimal:2',
            'subtotal_ht' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'tva_amount' => 'decimal:2',
            'total_ttc' => 'decimal:2',
            'paid_amount' => 'decimal:2',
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

    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function lines(): HasMany
    {
        return $this->hasMany(InvoiceLine::class)->orderBy('sort_order');
    }

    public function payments(): MorphMany
    {
        return $this->morphMany(Payment::class, 'payable');
    }

    public function recalculateTotals(): void
    {
        $subtotal = (float) $this->lines()->sum('total_ht');
        $discount = round($subtotal * ((float) $this->discount_percent / 100), 2);
        $base = $subtotal - $discount;
        $tva = round($base * ((float) $this->tva_rate / 100), 2);
        $total = $base + $tva;
        $paid = (float) $this->payments()->sum('amount');

        $this->update([
            'subtotal_ht' => $subtotal,
            'discount_amount' => $discount,
            'tva_amount' => $tva,
            'total_ttc' => $total,
            'paid_amount' => $paid,
        ]);

        // Met à jour le statut de paiement automatiquement
        $this->refresh();
        $newStatus = match (true) {
            $paid <= 0 => $this->status === InvoiceStatus::Draft ? InvoiceStatus::Draft : InvoiceStatus::Sent,
            $paid >= $total && $total > 0 => InvoiceStatus::Paid,
            default => InvoiceStatus::PartiallyPaid,
        };
        if ($this->status !== $newStatus && ! in_array($this->status, [InvoiceStatus::Cancelled], true)) {
            $this->update(['status' => $newStatus]);
        }
    }

    public function toPublicArray(): array
    {
        $this->loadMissing(['client', 'agent:id,name', 'quote:id,number', 'lines', 'payments']);

        return [
            'id' => $this->id,
            'number' => $this->number,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'issue_date' => $this->issue_date?->toDateString(),
            'due_date' => $this->due_date?->toDateString(),
            'currency' => $this->currency,
            'discount_percent' => (float) $this->discount_percent,
            'tva_rate' => (float) $this->tva_rate,
            'subtotal_ht' => (float) $this->subtotal_ht,
            'discount_amount' => (float) $this->discount_amount,
            'tva_amount' => (float) $this->tva_amount,
            'total_ttc' => (float) $this->total_ttc,
            'paid_amount' => (float) $this->paid_amount,
            'remaining' => round((float) $this->total_ttc - (float) $this->paid_amount, 2),
            'notes' => $this->notes,
            'terms' => $this->terms,
            'sent_at' => $this->sent_at,
            'client' => $this->client ? [
                'id' => $this->client->id,
                'name' => $this->client->first_name.' '.$this->client->last_name,
                'email' => $this->client->email,
                'phone' => $this->client->phone,
            ] : null,
            'client_id' => $this->client_id,
            'quote' => $this->quote ? ['id' => $this->quote->id, 'number' => $this->quote->number] : null,
            'quote_id' => $this->quote_id,
            'agent' => $this->agent ? ['id' => $this->agent->id, 'name' => $this->agent->name] : null,
            'user_id' => $this->user_id,
            'lines' => $this->lines->map->toPublicArray()->values()->all(),
            'payments' => $this->payments->map->toPublicArray()->values()->all(),
            'created_at' => $this->created_at,
        ];
    }
}
