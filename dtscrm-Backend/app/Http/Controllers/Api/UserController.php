<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    /**
     * Liste des utilisateurs — un non-superadmin ne voit que son agence.
     */
    public function index(Request $request)
    {
        $actor = $request->user();

        $users = User::query()
            ->with('agence')
            ->when(! $actor->isSuperAdmin(), fn ($q) => $q->where('agence_id', $actor->agence_id))
            ->when($actor->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->role, fn ($q, $role) => $q->where('role', $role))
            ->when($request->search, fn ($q, $search) => $q->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%");
            }))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 15));

        $users->setCollection($users->getCollection()->map->toPublicArray());

        return response()->json($users);
    }

    /**
     * Créer un utilisateur (superadmin, admin).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'role' => ['required', Rule::enum(UserRole::class)],
            'agence_id' => ['required', 'integer', 'exists:agences,id'],
        ]);

        $this->authorizeRoleAssignment($request->user(), $validated['role']);

        // Un non-superadmin crée toujours dans sa propre agence.
        if (! $request->user()->isSuperAdmin()) {
            $validated['agence_id'] = $request->user()->agence_id;
        }

        $user = User::create($validated);

        ActivityLog::record($request->user(), 'user.created', "a créé l'utilisateur {$user->name}");

        return response()->json([
            'message' => 'Utilisateur créé avec succès.',
            'user' => $user->toPublicArray(),
        ], 201);
    }

    /**
     * Détail d'un utilisateur.
     */
    public function show(Request $request, User $user)
    {
        $this->authorizeSameAgence($request->user(), $user);

        return response()->json(['user' => $user->toPublicArray()]);
    }

    /**
     * Modifier un utilisateur (superadmin, admin).
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => ['sometimes', 'nullable', 'confirmed', Password::defaults()],
            'role' => ['sometimes', Rule::enum(UserRole::class)],
            'agence_id' => ['sometimes', 'integer', 'exists:agences,id'],
        ]);

        if (isset($validated['role'])) {
            $this->authorizeRoleAssignment($request->user(), $validated['role']);
        }

        $this->authorizeSameAgence($request->user(), $user);
        $this->authorizeTargetRole($request->user(), $user);

        // Seul un superadmin peut modifier un superadmin.
        if ($user->isSuperAdmin() && ! $request->user()->isSuperAdmin()) {
            throw ValidationException::withMessages([
                'user' => ['Vous ne pouvez pas modifier un super administrateur.'],
            ]);
        }

        // Un non-superadmin ne peut pas sortir un utilisateur de son agence.
        if (! $request->user()->isSuperAdmin()) {
            unset($validated['agence_id']);
        }

        if (! empty($validated['password'])) {
            $user->password = $validated['password'];
        }
        unset($validated['password']);

        $user->fill($validated)->save();

        ActivityLog::record($request->user(), 'user.updated', "a modifié l'utilisateur {$user->name}");

        return response()->json([
            'message' => 'Utilisateur mis à jour avec succès.',
            'user' => $user->fresh()->toPublicArray(),
        ]);
    }

    /**
     * Supprimer un utilisateur (superadmin, admin).
     */
    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            throw ValidationException::withMessages([
                'user' => ['Vous ne pouvez pas supprimer votre propre compte.'],
            ]);
        }

        $this->authorizeSameAgence($request->user(), $user);
        $this->authorizeTargetRole($request->user(), $user);

        if ($user->isSuperAdmin() && ! $request->user()->isSuperAdmin()) {
            throw ValidationException::withMessages([
                'user' => ['Vous ne pouvez pas supprimer un super administrateur.'],
            ]);
        }

        $name = $user->name;
        $user->tokens()->delete();
        $user->delete();

        ActivityLog::record($request->user(), 'user.deleted', "a supprimé l'utilisateur {$name}");

        return response()->json(['message' => 'Utilisateur supprimé avec succès.']);
    }

    /**
     * Attribution de rôle : superadmin → tout ; admin → tout sauf superadmin ;
     * manager → agent et readonly uniquement.
     */
    private function authorizeRoleAssignment(User $actor, string $role): void
    {
        $allowed = match (true) {
            $actor->isSuperAdmin() => true,
            $actor->role === UserRole::Admin => $role !== UserRole::SuperAdmin->value,
            $actor->role === UserRole::Manager => in_array($role, [UserRole::Agent->value, UserRole::ReadOnly->value], true),
            default => false,
        };

        if (! $allowed) {
            throw ValidationException::withMessages([
                'role' => ['Vous ne pouvez pas attribuer ce rôle.'],
            ]);
        }
    }

    /**
     * Un non-superadmin ne peut agir que sur les utilisateurs de sa propre agence.
     */
    private function authorizeSameAgence(User $actor, User $target): void
    {
        if (! $actor->isSuperAdmin() && $target->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages([
                'user' => ['Cet utilisateur appartient à une autre agence.'],
            ]);
        }
    }

    /**
     * Un manager ne peut gérer que les agents et les comptes lecture seule.
     */
    private function authorizeTargetRole(User $actor, User $target): void
    {
        if ($actor->isSuperAdmin()) {
            return;
        }

        if ($actor->role === UserRole::Manager
            && ! in_array($target->role, [UserRole::Agent, UserRole::ReadOnly], true)) {
            throw ValidationException::withMessages([
                'user' => ['Vous ne pouvez pas gérer cet utilisateur.'],
            ]);
        }
    }
}
