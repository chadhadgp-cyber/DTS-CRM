<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Vérifie que l'utilisateur authentifié possède l'un des rôles requis.
     * Usage : ->middleware('role:superadmin,admin')
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Non authentifié.'], 401);
        }

        $allowed = array_map(
            fn (string $role) => UserRole::tryFrom($role),
            $roles
        );

        if (! in_array($user->role, array_filter($allowed), true)) {
            return response()->json(['message' => 'Accès refusé : rôle insuffisant.'], 403);
        }

        return $next($request);
    }
}
