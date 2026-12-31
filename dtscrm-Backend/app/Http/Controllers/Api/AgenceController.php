<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Agence;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AgenceController extends Controller
{
    /**
     * Liste des agences (avec nombre d'utilisateurs).
     */
    public function index(Request $request)
    {
        $agences = Agence::query()
            ->withCount('users')
            // Un non-superadmin ne voit que sa propre agence.
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('id', $request->user()->agence_id))
            ->when($request->search, fn ($q, $search) => $q->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('code', 'ilike', "%{$search}%");
            }))
            ->when($request->has('is_active'), fn ($q) => $q->where('is_active', $request->boolean('is_active')))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 15));

        $agences->setCollection($agences->getCollection()->map->toPublicArray());

        return response()->json($agences);
    }

    /**
     * Créer une agence.
     */
    public function store(Request $request)
    {
        $validated = $request->validate($this->rules());

        $agence = Agence::create($validated)->fresh()->loadCount('users');

        ActivityLog::record($request->user(), 'agence.created', "a créé l'agence {$agence->name}");

        return response()->json([
            'message' => 'Agence créée avec succès.',
            'agence' => $agence->toPublicArray(),
        ], 201);
    }

    /**
     * Détail d'une agence.
     */
    public function show(Request $request, Agence $agence)
    {
        $this->authorizeSameAgence($request->user(), $agence);

        $agence->loadCount('users');

        return response()->json(['agence' => $agence->toPublicArray()]);
    }

    /**
     * Modifier une agence.
     */
    public function update(Request $request, Agence $agence)
    {
        $this->authorizeSameAgence($request->user(), $agence);

        $validated = $request->validate($this->rules($agence));

        $agence->update($validated);

        ActivityLog::record($request->user(), 'agence.updated', "a modifié l'agence {$agence->name}");

        return response()->json([
            'message' => 'Agence mise à jour avec succès.',
            'agence' => $agence->fresh()->loadCount('users')->toPublicArray(),
        ]);
    }

    /**
     * Upload du logo de l'agence (image, max 2 Mo).
     */
    public function uploadLogo(Request $request, Agence $agence)
    {
        $this->authorizeSameAgence($request->user(), $agence);

        $request->validate([
            'logo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        // Supprime l'ancien fichier s'il s'agit d'un upload local
        if ($agence->logo && ! str_starts_with($agence->logo, 'http')) {
            Storage::disk('public')->delete($agence->logo);
        }

        $path = $request->file('logo')->store('agences', 'public');
        $agence->update(['logo' => $path]);

        ActivityLog::record($request->user(), 'agence.logo', "a mis à jour le logo de l'agence {$agence->name}");

        return response()->json([
            'message' => 'Logo mis à jour avec succès.',
            'agence' => $agence->fresh()->loadCount('users')->toPublicArray(),
        ]);
    }

    /**
     * Supprimer une agence (impossible si des utilisateurs y sont rattachés).
     */
    public function destroy(Request $request, Agence $agence)
    {
        $this->authorizeSameAgence($request->user(), $agence);

        if ($agence->users()->exists()) {
            throw ValidationException::withMessages([
                'agence' => ['Impossible de supprimer cette agence : des utilisateurs y sont rattachés.'],
            ]);
        }

        $name = $agence->name;
        $agence->delete();

        ActivityLog::record($request->user(), 'agence.deleted', "a supprimé l'agence {$name}");

        return response()->json(['message' => 'Agence supprimée avec succès.']);
    }

    /**
     * Un non-superadmin ne peut agir que sur sa propre agence.
     */
    private function authorizeSameAgence(User $actor, Agence $agence): void
    {
        if (! $actor->isSuperAdmin() && $agence->id !== $actor->agence_id) {
            throw ValidationException::withMessages([
                'agence' => ['Vous ne pouvez agir que sur votre propre agence.'],
            ]);
        }
    }

    /**
     * Règles de validation partagées (store/update).
     */
    private function rules(?Agence $agence = null): array
    {
        $sometimes = $agence ? 'sometimes' : 'required';

        return [
            'name' => [$sometimes, 'string', 'max:255'],
            'code' => [$sometimes, 'string', 'max:50', Rule::unique('agences')->ignore($agence?->id)],
            'legal_name' => ['nullable', 'string', 'max:255'],
            'registration_number' => ['nullable', 'string', 'max:100'],
            'tva_number' => ['nullable', 'string', 'max:100'],
            'tva_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'currency' => ['nullable', 'string', 'size:3'],
            'logo' => ['nullable', 'string', 'max:500'],
            'quote_prefix' => ['nullable', 'string', 'max:20'],
            'quote_counter' => ['nullable', 'integer', 'min:0'],
            'invoice_prefix' => ['nullable', 'string', 'max:20'],
            'invoice_counter' => ['nullable', 'integer', 'min:0'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
