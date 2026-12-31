<?php

namespace App\Http\Controllers\Api;

use App\Enums\SupplierType;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SupplierController extends Controller
{
    public function index(Request $request)
    {
        $items = Supplier::query()
            ->withCount('packages')
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id))
            ->when($request->user()->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->search, function ($q, $search) {
                $like = '%'.mb_strtolower($search).'%';
                $q->where(function ($q) use ($like) {
                    foreach (['name', 'contact_name', 'email', 'country'] as $col) {
                        $q->orWhereRaw("LOWER({$col}) LIKE ?", [$like]);
                    }
                });
            })
            ->when($request->type, fn ($q, $type) => $q->where('type', $type))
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

        $supplier = Supplier::create($validated);

        ActivityLog::record($request->user(), 'supplier.created', "a créé le fournisseur {$supplier->name}");

        return response()->json(['message' => 'Fournisseur créé.', 'supplier' => $supplier->toPublicArray()], 201);
    }

    public function show(Request $request, Supplier $supplier)
    {
        $this->authorizeSameAgence($request->user(), $supplier);

        return response()->json(['supplier' => $supplier->loadCount('packages')->toPublicArray()]);
    }

    public function update(Request $request, Supplier $supplier)
    {
        $this->authorizeSameAgence($request->user(), $supplier);
        $validated = $this->validatePayload($request, partial: true);

        $supplier->fill($validated)->save();

        return response()->json(['message' => 'Fournisseur mis à jour.', 'supplier' => $supplier->fresh()->toPublicArray()]);
    }

    public function destroy(Request $request, Supplier $supplier)
    {
        $this->authorizeSameAgence($request->user(), $supplier);

        if ($supplier->packages()->exists()) {
            throw ValidationException::withMessages(['supplier' => ['Ce fournisseur est lié à des packages.']]);
        }

        $name = $supplier->name;
        $supplier->delete();

        ActivityLog::record($request->user(), 'supplier.deleted', "a supprimé le fournisseur {$name}");

        return response()->json(['message' => 'Fournisseur supprimé.']);
    }

    private function validatePayload(Request $request, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'name' => [$req, 'string', 'max:200'],
            'type' => ['nullable', Rule::enum(SupplierType::class)],
            'contact_name' => ['nullable', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'country' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }

    private function authorizeSameAgence($actor, Supplier $supplier): void
    {
        if (! $actor->isSuperAdmin() && $supplier->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['supplier' => ['Ce fournisseur appartient à une autre agence.']]);
        }
    }
}
