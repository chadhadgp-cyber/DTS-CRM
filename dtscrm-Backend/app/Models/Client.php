<?php

namespace App\Models;

use App\Enums\ClientStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Client extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'agence_id',
        'user_id',
        'created_by',
        'first_name',
        'last_name',
        'email',
        'phone',
        'birth_date',
        'address',
        'city',
        'country',
        'client_type',
        'company_name',
        'favorite_destination',
        'trips_count',
        'total_spent',
        'satisfaction',
        'last_contact_at',
        'status',
        'notes',
        'source',
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_term',
        'utm_content',
        'marketing_consent',
        'consent_at',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'last_contact_at' => 'datetime',
            'consent_at' => 'datetime',
            'marketing_consent' => 'boolean',
            'trips_count' => 'integer',
            'total_spent' => 'decimal:2',
            'satisfaction' => 'decimal:2',
            'status' => ClientStatus::class,
        ];
    }

    public function agence(): BelongsTo
    {
        return $this->belongsTo(Agence::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function toPublicArray(): array
    {
        $this->loadMissing('agent:id,name');

        return [
            'id' => $this->id,
            'prenom' => $this->first_name,
            'nom' => $this->last_name,
            'name' => trim("{$this->first_name} {$this->last_name}"),
            'email' => $this->email,
            'tel' => $this->phone,
            'phone' => $this->phone,
            'birth_date' => $this->birth_date?->toDateString(),
            'address' => $this->address,
            'ville' => $this->city,
            'city' => $this->city,
            'country' => $this->country,
            'client_type' => $this->client_type,
            'company_name' => $this->company_name,
            'dest' => $this->favorite_destination,
            'favorite_destination' => $this->favorite_destination,
            'voyages' => $this->trips_count,
            'trips_count' => $this->trips_count,
            'total' => (float) $this->total_spent,
            'total_spent' => (float) $this->total_spent,
            'note' => $this->satisfaction !== null ? (float) $this->satisfaction : 0,
            'satisfaction' => $this->satisfaction !== null ? (float) $this->satisfaction : null,
            'statut' => $this->status->label(),
            'status' => $this->status->value,
            'color' => null,
            'date' => ($this->last_contact_at ?? $this->created_at)?->format('d/m/Y'),
            'last_contact_at' => $this->last_contact_at,
            'notes' => $this->notes,
            'source' => $this->source,
            'utm_source' => $this->utm_source,
            'utm_medium' => $this->utm_medium,
            'utm_campaign' => $this->utm_campaign,
            'utm_term' => $this->utm_term,
            'utm_content' => $this->utm_content,
            'marketing_consent' => $this->marketing_consent,
            'agent' => $this->agent ? ['id' => $this->agent->id, 'name' => $this->agent->name] : null,
            'created_at' => $this->created_at,
        ];
    }
}
