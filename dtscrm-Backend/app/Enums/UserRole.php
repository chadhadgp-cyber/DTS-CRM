<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'superadmin';
    case Admin = 'admin';
    case Manager = 'manager';
    case Agent = 'agent';
    case ReadOnly = 'readonly';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Administrateur',
            self::Admin => 'Administrateur',
            self::Manager => 'Manager',
            self::Agent => 'Agent',
            self::ReadOnly => 'Lecture seule',
        };
    }

    /** Rôles autorisés à gérer les utilisateurs (créer/modifier/supprimer). */
    public function canManageUsers(): bool
    {
        return in_array($this, [self::SuperAdmin, self::Admin], true);
    }

    /** Rôles autorisés à consulter la liste des utilisateurs. */
    public function canViewUsers(): bool
    {
        return in_array($this, [self::SuperAdmin, self::Admin, self::Manager, self::ReadOnly], true);
    }

    /** Seul le superadmin peut attribuer ou modifier le rôle superadmin. */
    public function isSuperAdmin(): bool
    {
        return $this === self::SuperAdmin;
    }
}
