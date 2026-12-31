<?php

namespace App\Models;

use App\Enums\PaymentMethod;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Payment extends Model
{
    protected $fillable = [
        'agence_id', 'client_id', 'payable_type', 'payable_id',
        'amount', 'method', 'paid_at', 'reference', 'notes', 'received_by',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'method' => PaymentMethod::class,
            'paid_at' => 'date',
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

    public function payable(): MorphTo
    {
        return $this->morphTo();
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by');
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'amount' => (float) $this->amount,
            'method' => $this->method->value,
            'method_label' => $this->method->label(),
            'paid_at' => $this->paid_at?->toDateString(),
            'reference' => $this->reference,
            'notes' => $this->notes,
            'payable_type' => class_basename($this->payable_type),
            'receiver' => $this->receiver ? ['id' => $this->receiver->id, 'name' => $this->receiver->name] : null,
            'created_at' => $this->created_at,
        ];
    }
}
