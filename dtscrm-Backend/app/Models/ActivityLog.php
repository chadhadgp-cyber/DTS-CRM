<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    protected $fillable = [
        'causer_id',
        'action',
        'description',
    ];

    public function causer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'causer_id');
    }

    /**
     * Enregistre une action dans le journal.
     */
    public static function record(?User $causer, string $action, string $description): self
    {
        return static::create([
            'causer_id' => $causer?->id,
            'action' => $action,
            'description' => $description,
        ]);
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'action' => $this->action,
            'description' => $this->description,
            'causer' => $this->causer ? [
                'id' => $this->causer->id,
                'name' => $this->causer->name,
                'role' => $this->causer->role->value,
            ] : null,
            'created_at' => $this->created_at,
        ];
    }
}
