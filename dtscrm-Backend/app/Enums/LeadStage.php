<?php

namespace App\Enums;

enum LeadStage: string
{
    case Prospect = 'prospect';
    case Contact = 'contact';
    case Proposal = 'proposal';
    case Negotiation = 'negotiation';
    case Confirmed = 'confirmed';

    public function label(): string
    {
        return match ($this) {
            self::Prospect => 'Prospect',
            self::Contact => 'Contact',
            self::Proposal => 'Proposition',
            self::Negotiation => 'Négociation',
            self::Confirmed => 'Confirmé',
        };
    }
}
