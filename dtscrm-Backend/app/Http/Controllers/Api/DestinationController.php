<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Destination;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class DestinationController extends Controller
{
    public function index(Request $request)
    {
        $items = Destination::query()
            ->withCount('packages')
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id))
            ->when($request->user()->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->search, function ($q, $search) {
                $like = '%'.mb_strtolower($search).'%';
                $q->where(function ($q) use ($like) {
                    foreach (['name', 'country'] as $col) {
                        $q->orWhereRaw("LOWER({$col}) LIKE ?", [$like]);
                    }
                });
            })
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

        $destination = Destination::create($validated);

        ActivityLog::record($request->user(), 'destination.created', "a créé la destination {$destination->name}");

        return response()->json(['message' => 'Destination créée.', 'destination' => $destination->toPublicArray()], 201);
    }

    public function show(Request $request, Destination $destination)
    {
        $this->authorizeSameAgence($request->user(), $destination);

        return response()->json(['destination' => $destination->loadCount('packages')->toPublicArray()]);
    }

    public function update(Request $request, Destination $destination)
    {
        $this->authorizeSameAgence($request->user(), $destination);
        $validated = $this->validatePayload($request, partial: true);

        $destination->fill($validated)->save();

        return response()->json(['message' => 'Destination mise à jour.', 'destination' => $destination->fresh()->toPublicArray()]);
    }

    public function destroy(Request $request, Destination $destination)
    {
        $this->authorizeSameAgence($request->user(), $destination);

        if ($destination->packages()->exists()) {
            throw ValidationException::withMessages(['destination' => ['Cette destination est utilisée par des packages.']]);
        }

        $name = $destination->name;
        $destination->delete();

        ActivityLog::record($request->user(), 'destination.deleted', "a supprimé la destination {$name}");

        return response()->json(['message' => 'Destination supprimée.']);
    }

    private function validatePayload(Request $request, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'name' => [$req, 'string', 'max:150'],
            'country' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:5000'],
            'image' => ['nullable', 'string', 'max:500'],
            'best_season' => ['nullable', 'string', 'max:100'],
            'min_duration_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }

    private function authorizeSameAgence($actor, Destination $destination): void
    {
        if (! $actor->isSuperAdmin() && $destination->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['destination' => ['Cette destination appartient à une autre agence.']]);
        }
    }
}
