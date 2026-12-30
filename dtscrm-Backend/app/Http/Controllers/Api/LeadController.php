<?php

namespace App\Http\Controllers\Api;

use App\Enums\ClientStatus;
use App\Enums\LeadStage;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Client;
use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class LeadController extends Controller
{
    public function index(Request $request)
    {
        $leads = Lead::query()
            ->with('agent:id,name')
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id))
            ->when($request->user()->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->search, function ($q, $search) {
                $like = '%'.mb_strtolower($search).'%';
                $q->where(function ($q) use ($like) {
                    foreach (['first_name', 'last_name', 'email', 'phone'] as $col) {
                        $q->orWhereRaw("LOWER({$col}) LIKE ?", [$like]);
                    }
                });
            })
            ->when($request->stage, fn ($q, $stage) => $q->where('stage', $stage))
            ->when($request->source, fn ($q, $source) => $q->where('source', $source))
            ->latest()
            ->paginate($request->integer('per_page', 50));

        $leads->setCollection($leads->getCollection()->map->toPublicArray());

        return response()->json($leads);
    }

    /**
     * Compteurs par étape pour le kanban.
     */
    public function stats(Request $request)
    {
        $base = Lead::query()
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id));

        $counts = (clone $base)
            ->selectRaw('stage, count(*) as total')
            ->groupBy('stage')
            ->pluck('total', 'stage');

        return response()->json([
            'by_stage' => collect(LeadStage::cases())->mapWithKeys(fn ($s) => [$s->value => (int) ($counts[$s->value] ?? 0)])->all(),
            'total' => $counts->sum(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);
        $validated['agence_id'] = $request->user()->isSuperAdmin() && $request->input('agence_id')
            ? (int) $request->input('agence_id')
            : $request->user()->agence_id;
        $validated['created_by'] = $request->user()->id;
        $validated['stage'] = $validated['stage'] ?? LeadStage::Prospect->value;

        $lead = Lead::create($validated);

        ActivityLog::record($request->user(), 'lead.created', "a créé le lead {$lead->first_name} {$lead->last_name}");

        return response()->json([
            'message' => 'Lead créé avec succès.',
            'lead' => $lead->toPublicArray(),
        ], 201);
    }

    public function show(Request $request, Lead $lead)
    {
        $this->authorizeSameAgence($request->user(), $lead);

        return response()->json(['lead' => $lead->toPublicArray()]);
    }

    public function update(Request $request, Lead $lead)
    {
        $this->authorizeSameAgence($request->user(), $lead);
        $validated = $this->validatePayload($request);

        $lead->fill($validated)->save();

        ActivityLog::record($request->user(), 'lead.updated', "a modifié le lead {$lead->first_name} {$lead->last_name}");

        return response()->json([
            'message' => 'Lead mis à jour avec succès.',
            'lead' => $lead->fresh()->toPublicArray(),
        ]);
    }

    /**
     * Déplacement dans le pipeline (drag & drop du kanban).
     */
    public function moveStage(Request $request, Lead $lead)
    {
        $this->authorizeSameAgence($request->user(), $lead);

        $validated = $request->validate([
            'stage' => ['required', Rule::enum(LeadStage::class)],
        ]);

        $lead->stage = $validated['stage'];
        $lead->save();

        return response()->json([
            'message' => 'Étape mise à jour.',
            'lead' => $lead->fresh()->toPublicArray(),
        ]);
    }

    /**
     * Convertit un lead confirmé en client.
     */
    public function convert(Request $request, Lead $lead)
    {
        $this->authorizeSameAgence($request->user(), $lead);

        if ($lead->converted_client_id) {
            throw ValidationException::withMessages([
                'lead' => ['Ce lead a déjà été converti en client.'],
            ]);
        }

        $validated = $request->validate([
            'status' => ['nullable', Rule::enum(ClientStatus::class)],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);

        $client = Client::create([
            'agence_id' => $lead->agence_id,
            'user_id' => $lead->user_id,
            'created_by' => $request->user()->id,
            'first_name' => $lead->first_name,
            'last_name' => $lead->last_name,
            'email' => $lead->email,
            'phone' => $lead->phone,
            'status' => $validated['status'] ?? ClientStatus::Confirmed->value,
            'notes' => $validated['notes'] ?? $lead->notes,
            'source' => $lead->source,
            'utm_source' => $lead->utm_source,
            'utm_medium' => $lead->utm_medium,
            'utm_campaign' => $lead->utm_campaign,
            'utm_term' => $lead->utm_term,
            'utm_content' => $lead->utm_content,
            'marketing_consent' => $lead->marketing_consent,
            'consent_at' => $lead->consent_at,
        ]);

        $lead->update([
            'stage' => LeadStage::Confirmed,
            'converted_client_id' => $client->id,
            'converted_at' => now(),
        ]);

        ActivityLog::record($request->user(), 'lead.converted', "a converti le lead {$lead->first_name} {$lead->last_name} en client");

        return response()->json([
            'message' => 'Lead converti en client avec succès.',
            'client' => $client->toPublicArray(),
            'lead' => $lead->fresh()->toPublicArray(),
        ], 201);
    }

    public function destroy(Request $request, Lead $lead)
    {
        $this->authorizeSameAgence($request->user(), $lead);

        $name = "{$lead->first_name} {$lead->last_name}";
        $lead->delete();

        ActivityLog::record($request->user(), 'lead.deleted', "a supprimé le lead {$name}");

        return response()->json(['message' => 'Lead supprimé avec succès.']);
    }

    /* ------------------------------------------------------------------ */

    private function validatePayload(Request $request): array
    {
        return $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'stage' => ['nullable', Rule::enum(LeadStage::class)],
            'estimated_amount' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
            'destination' => ['nullable', 'string', 'max:100'],
            'probability' => ['nullable', 'integer', 'min:0', 'max:100'],
            'expected_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'source' => ['nullable', 'string', 'max:100'],
            'utm_source' => ['nullable', 'string', 'max:100'],
            'utm_medium' => ['nullable', 'string', 'max:100'],
            'utm_campaign' => ['nullable', 'string', 'max:100'],
            'utm_term' => ['nullable', 'string', 'max:100'],
            'utm_content' => ['nullable', 'string', 'max:255'],
            'marketing_consent' => ['nullable', 'boolean'],
        ]);
    }

    private function authorizeSameAgence($actor, Lead $lead): void
    {
        if (! $actor->isSuperAdmin() && $lead->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages([
                'lead' => ['Ce lead appartient à une autre agence.'],
            ]);
        }
    }
}
