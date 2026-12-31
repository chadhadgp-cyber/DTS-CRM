<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Destination;
use App\Models\Package;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PackageController extends Controller
{
    public function index(Request $request)
    {
        $items = Package::query()
            ->with(['destination:id,name,country', 'supplier:id,name,type'])
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id))
            ->when($request->user()->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->search, function ($q, $search) {
                $like = '%'.mb_strtolower($search).'%';
                $q->where(function ($q) use ($like) {
                    foreach (['name', 'description', 'duration'] as $col) {
                        $q->orWhereRaw("LOWER({$col}) LIKE ?", [$like]);
                    }
                });
            })
            ->when($request->destination_id, fn ($q, $id) => $q->where('destination_id', $id))
            ->when($request->supplier_id, fn ($q, $id) => $q->where('supplier_id', $id))
            ->when($request->filled('is_active'), fn ($q) => $q->where('is_active', $request->boolean('is_active')))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 50));

        $items->setCollection($items->getCollection()->map->toPublicArray());

        return response()->json($items);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);
        $validated['agence_id'] = $request->user()->isSuperAdmin() && $request->input('agence_id')
            ? (int) $request->input('agence_id')
            : $request->user()->agence_id;
        $this->assertReferencesSameAgence($request->user(), $validated);

        $package = Package::create($validated);

        ActivityLog::record($request->user(), 'package.created', "a créé le package {$package->name}");

        return response()->json(['message' => 'Package créé.', 'package' => $package->toPublicArray()], 201);
    }

    public function show(Request $request, Package $package)
    {
        $this->authorizeSameAgence($request->user(), $package);

        return response()->json(['package' => $package->toPublicArray()]);
    }

    public function update(Request $request, Package $package)
    {
        $this->authorizeSameAgence($request->user(), $package);
        $validated = $this->validatePayload($request, partial: true);
        $this->assertReferencesSameAgence($request->user(), $validated);

        $package->fill($validated)->save();

        return response()->json(['message' => 'Package mis à jour.', 'package' => $package->fresh()->toPublicArray()]);
    }

    public function destroy(Request $request, Package $package)
    {
        $this->authorizeSameAgence($request->user(), $package);

        if ($package->reservations()->exists()) {
            throw ValidationException::withMessages(['package' => ['Ce package est lié à des réservations.']]);
        }

        $name = $package->name;
        $package->delete();

        ActivityLog::record($request->user(), 'package.deleted', "a supprimé le package {$name}");

        return response()->json(['message' => 'Package supprimé.']);
    }

    /* ------------------------------------------------------------------ */

    private function validatePayload(Request $request, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'name' => [$req, 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:5000'],
            'duration' => ['nullable', 'string', 'max:50'],
            'duration_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'price_cost' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
            'price_sale' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
            'includes' => ['nullable', 'string', 'max:5000'],
            'is_active' => ['nullable', 'boolean'],
            'destination_id' => ['nullable', 'integer', 'exists:destinations,id'],
            'supplier_id' => ['nullable', 'integer', 'exists:suppliers,id'],
        ]);
    }

    /**
     * Empêche de lier un package à une destination/fournisseur d'une autre agence.
     */
    private function assertReferencesSameAgence($actor, array $validated): void
    {
        if ($actor->isSuperAdmin()) {
            return;
        }

        if (! empty($validated['destination_id'])) {
            $dest = Destination::find($validated['destination_id']);
            if ($dest && $dest->agence_id !== $actor->agence_id) {
                throw ValidationException::withMessages(['destination_id' => ['Destination d\'une autre agence.']]);
            }
        }
        if (! empty($validated['supplier_id'])) {
            $sup = Supplier::find($validated['supplier_id']);
            if ($sup && $sup->agence_id !== $actor->agence_id) {
                throw ValidationException::withMessages(['supplier_id' => ['Fournisseur d\'une autre agence.']]);
            }
        }
    }

    private function authorizeSameAgence($actor, Package $package): void
    {
        if (! $actor->isSuperAdmin() && $package->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['package' => ['Ce package appartient à une autre agence.']]);
        }
    }
}
