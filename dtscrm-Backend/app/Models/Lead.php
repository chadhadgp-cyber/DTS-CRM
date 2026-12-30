<?php

namespace App\Models;

use App\Enums\LeadStage;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Lead extends Model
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
        'stage',
        'estimated_amount',
        'destination',
        'probability',
        'expected_date',
        'notes',
        'source',
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_term',
        'utm_content',
        'marketing_consent',
        'consent_at',
        'converted_client_id',
        'converted_at',
    ];

    protected function casts(): array
    {
        return [
            'stage' => LeadStage::class,
            'estimated_amount' => 'decimal:2',
            'probability' => 'integer',
            'expected_date' => 'date',
            'marketing_consent' => 'boolean',
            'consent_at' => 'datetime',
            'converted_at' => 'datetime',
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

    public function convertedClient(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'converted_client_id');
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
            'stage' => $this->stage->value,
            'stage_label' => $this->stage->label(),
            'estimated_amount' => $this->estimated_amount !== null ? (float) $this->estimated_amount : null,
            'destination' => $this->destination,
            'probability' => $this->probability,
            'expected_date' => $this->expected_date?->toDateString(),
            'notes' => $this->notes,
            'source' => $this->source,
            'utm_source' => $this->utm_source,
            'utm_medium' => $this->utm_medium,
            'utm_campaign' => $this->utm_campaign,
            'utm_term' => $this->utm_term,
            'utm_content' => $this->utm_content,
            'marketing_consent' => $this->marketing_consent,
            'converted_client_id' => $this->converted_client_id,
            'converted_at' => $this->converted_at,
            'agent' => $this->agent ? ['id' => $this->agent->id, 'name' => $this->agent->name] : null,
            'created_at' => $this->created_at,
        ];
    }
}
