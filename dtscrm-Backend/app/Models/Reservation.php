<?php

namespace App\Models;

use App\Enums\ReservationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Reservation extends Model
{
    protected $fillable = [
        'agence_id', 'client_id', 'invoice_id', 'package_id', 'destination_id',
        'user_id', 'created_by', 'number', 'status', 'destination',
        'departure_date', 'return_date', 'travelers_count', 'travel_type',
        'total_amount', 'paid_amount', 'notes',
    ];

    protected function casts(): array
    {
        return [
            'status' => ReservationStatus::class,
            'departure_date' => 'date',
            'return_date' => 'date',
            'travelers_count' => 'integer',
            'total_amount' => 'decimal:2',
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

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function destinationRef(): BelongsTo
    {
        return $this->belongsTo(Destination::class, 'destination_id');
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function payments(): MorphMany
    {
        return $this->morphMany(Payment::class, 'payable');
    }

    public function recalculatePaidAmount(): void
    {
        $this->update(['paid_amount' => (float) $this->payments()->sum('amount')]);
    }

    public function syncClientStats(): void
    {
        if (! $this->client) {
            return;
        }

        $client = $this->client;
        $client->trips_count = Reservation::where('client_id', $client->id)
            ->where('status', '!=', ReservationStatus::Cancelled->value)
            ->count();
        $client->total_spent = Payment::where('client_id', $client->id)->sum('amount');
        $client->save();
    }

    public function toPublicArray(): array
    {
        $this->loadMissing([
            'client:id,first_name,last_name,email,phone',
            'invoice:id,number,status',
            'package:id,name',
            'destinationRef:id,name,country',
            'agent:id,name',
            'payments',
        ]);

        return [
            'id' => $this->id,
            'number' => $this->number,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'destination' => $this->destination ?? $this->destinationRef?->name,
            'destination_id' => $this->destination_id,
            'departure_date' => $this->departure_date?->toDateString(),
            'return_date' => $this->return_date?->toDateString(),
            'travelers_count' => $this->travelers_count,
            'travel_type' => $this->travel_type,
            'total_amount' => (float) $this->total_amount,
            'paid_amount' => (float) $this->paid_amount,
            'remaining' => round((float) $this->total_amount - (float) $this->paid_amount, 2),
            'notes' => $this->notes,
            'client' => $this->client ? [
                'id' => $this->client->id,
                'name' => trim($this->client->first_name.' '.$this->client->last_name),
                'email' => $this->client->email,
                'phone' => $this->client->phone,
            ] : null,
            'client_id' => $this->client_id,
            'invoice' => $this->invoice ? ['id' => $this->invoice->id, 'number' => $this->invoice->number, 'status' => $this->invoice->status->value] : null,
            'invoice_id' => $this->invoice_id,
            'package' => $this->package ? ['id' => $this->package->id, 'name' => $this->package->name] : null,
            'package_id' => $this->package_id,
            'agent' => $this->agent ? ['id' => $this->agent->id, 'name' => $this->agent->name] : null,
            'user_id' => $this->user_id,
            'payments' => $this->payments->map->toPublicArray()->values()->all(),
            'created_at' => $this->created_at,
        ];
    }
}
