<?php

namespace App\Enums;

enum ClientStatus: string
{
    case Vip = 'vip';
    case Confirmed = 'confirmed';
    case Pending = 'pending';
    case Prospect = 'prospect';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Vip => 'VIP',
            self::Confirmed => 'Confirmé',
            self::Pending => 'En attente',
            self::Prospect => 'Prospect',
            self::Cancelled => 'Annulé',
        };
    }
}
