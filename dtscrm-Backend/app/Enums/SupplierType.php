<?php

namespace App\Enums;

enum SupplierType: string
{
    case Hotel = 'hotel';
    case Airline = 'airline';
    case Agency = 'agency';
    case Transport = 'transport';
    case Activity = 'activity';
    case Insurance = 'insurance';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Hotel => 'Hôtel',
            self::Airline => 'Compagnie aérienne',
            self::Agency => 'Agence réceptive',
            self::Transport => 'Transport',
            self::Activity => 'Activité',
            self::Insurance => 'Assurance',
            self::Other => 'Autre',
        };
    }
}
