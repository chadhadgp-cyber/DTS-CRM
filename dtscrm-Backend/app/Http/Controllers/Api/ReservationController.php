<?php

namespace App\Http\Controllers\Api;

use App\Enums\ReservationStatus;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Agence;
use App\Models\Client;
use App\Models\Destination;
use App\Models\Invoice;
use App\Models\Package;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    public function index(Request $request)
    {
        $items = Reservation::query()
            ->with(['client:id,first_name,last_name,email,phone', 'package:id,name', 'destinationRef:id,name,country', 'agent:id,name'])
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id))
            ->when($request->user()->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->search, function ($q, $search) {
                $like = '%'.mb_strtolower($search).'%';
                $q->where(function ($q) use ($like) {
                    $q->whereRaw('LOWER(number) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(destination) LIKE ?', [$like])
                        ->orWhereHas('client', function ($cq) use ($like) {
                            $cq->whereRaw('LOWER(first_name) LIKE ?', [$like])
                                ->orWhereRaw('LOWER(last_name) LIKE ?', [$like]);
                        });
                });
            })
            ->when($request->status, fn ($q, $s) => $q->where('status', $s))
            ->when($request->client_id, fn ($q, $id) => $q->where('client_id', $id))
            ->when($request->destination_id, fn ($q, $id) => $q->where('destination_id', $id))
            ->when($request->from, fn ($q, $d) => $q->where('departure_date', '>=', $d))
            ->when($request->to, fn ($q, $d) => $q->where('departure_date', '<=', $d))
            ->orderBy('departure_date')
            ->paginate($request->integer('per_page', 20));

        $items->setCollection($items->getCollection()->map->toPublicArray());

        return response()->json($items);
    }

    public function stats(Request $request)
    {
        $base = Reservation::query()
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id));

        $byStatus = (clone $base)->selectRaw('status, count(*) as total, COALESCE(SUM(total_amount),0) as amount')
            ->groupBy('status')->get()->keyBy('status');

        $upcoming = (clone $base)->where('departure_date', '>=', now()->toDateString())
            ->where('status', '!=', ReservationStatus::Cancelled->value)->count();

        return response()->json([
            'by_status' => collect(ReservationStatus::cases())->mapWithKeys(fn ($s) => [
                $s->value => [
                    'count' => (int) ($byStatus[$s->value]->total ?? 0),
                    'amount' => (float) ($byStatus[$s->value]->amount ?? 0),
                ],
            ])->all(),
            'total' => $byStatus->sum('total'),
            'upcoming' => $upcoming,
            'total_amount' => (float) (clone $base)->sum('total_amount'),
            'total_paid' => (float) (clone $base)->sum('paid_amount'),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);
        $agenceId = $request->user()->isSuperAdmin() && $request->input('agence_id')
            ? (int) $request->input('agence_id')
            : $request->user()->agence_id;

        $this->assertReferences($request->user(), $agenceId, $validated);

        $reservation = DB::transaction(function () use ($validated, $agenceId, $request) {
            $number = $this->nextNumber($agenceId, 'reservation_prefix', 'reservation_counter');

            // Pré-remplit depuis le package si fourni
            $package = ! empty($validated['package_id']) ? Package::find($validated['package_id']) : null;

            $reservation = Reservation::create([
                'agence_id' => $agenceId,
                'client_id' => $validated['client_id'],
                'invoice_id' => $validated['invoice_id'] ?? null,
                'package_id' => $validated['package_id'] ?? null,
                'destination_id' => $validated['destination_id'] ?? $package?->destination_id,
                'user_id' => $validated['user_id'] ?? $request->user()->id,
                'created_by' => $request->user()->id,
                'number' => $number,
                'status' => ReservationStatus::Pending,
                'destination' => $validated['destination'] ?? $package?->destination?->name,
                'departure_date' => $validated['departure_date'] ?? null,
                'return_date' => $validated['return_date'] ?? null,
                'travelers_count' => $validated['travelers_count'] ?? 1,
                'travel_type' => $validated['travel_type'] ?? null,
                'total_amount' => $validated['total_amount'] ?? ($package ? (float) $package->price_sale * ($validated['travelers_count'] ?? 1) : 0),
                'notes' => $validated['notes'] ?? null,
            ]);

            $reservation->syncClientStats();

            return $reservation;
        });

        ActivityLog::record($request->user(), 'reservation.created', "a créé la réservation {$reservation->number}");

        return response()->json(['message' => 'Réservation créée.', 'reservation' => $reservation->fresh()->toPublicArray()], 201);
    }

    public function show(Request $request, Reservation $reservation)
    {
        $this->authorizeSameAgence($request->user(), $reservation);

        return response()->json(['reservation' => $reservation->toPublicArray()]);
    }

    public function update(Request $request, Reservation $reservation)
    {
        $this->authorizeSameAgence($request->user(), $reservation);
        $validated = $this->validatePayload($request, partial: true);
        $this->assertReferences($request->user(), $reservation->agence_id, $validated);

        $reservation->fill(collect($validated)->only([
            'client_id', 'invoice_id', 'package_id', 'destination_id', 'user_id',
            'destination', 'departure_date', 'return_date', 'travelers_count',
            'travel_type', 'total_amount', 'notes',
        ])->all())->save();

        return response()->json(['message' => 'Réservation mise à jour.', 'reservation' => $reservation->fresh()->toPublicArray()]);
    }

    public function updateStatus(Request $request, Reservation $reservation)
    {
        $this->authorizeSameAgence($request->user(), $reservation);

        $validated = $request->validate([
            'status' => ['required', Rule::enum(ReservationStatus::class)],
        ]);

        $reservation->status = $validated['status'];
        $reservation->save();
        $reservation->syncClientStats();

        return response()->json(['message' => 'Statut mis à jour.', 'reservation' => $reservation->fresh()->toPublicArray()]);
    }

    public function destroy(Request $request, Reservation $reservation)
    {
        $this->authorizeSameAgence($request->user(), $reservation);

        if ($reservation->payments()->exists()) {
            throw ValidationException::withMessages(['reservation' => ['Cette réservation a des paiements enregistrés.']]);
        }

        $number = $reservation->number;
        $clientId = $reservation->client_id;
        $reservation->delete();

        // Recalcule les stats du client
        $client = Client::find($clientId);
        if ($client) {
            $client->trips_count = Reservation::where('client_id', $clientId)
                ->where('status', '!=', ReservationStatus::Cancelled->value)->count();
            $client->save();
        }

        ActivityLog::record($request->user(), 'reservation.deleted', "a supprimé la réservation {$number}");

        return response()->json(['message' => 'Réservation supprimée.']);
    }

    /* ------------------------------------------------------------------ */

    private function nextNumber(int $agenceId, string $prefixField, string $counterField): string
    {
        $agence = Agence::whereKey($agenceId)->lockForUpdate()->firstOrFail();
        $number = sprintf('%s%04d', $agence->{$prefixField}, $agence->{$counterField});
        $agence->increment($counterField);

        return $number;
    }

    private function validatePayload(Request $request, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'client_id' => [$req, 'integer', 'exists:clients,id'],
            'invoice_id' => ['nullable', 'integer', 'exists:invoices,id'],
            'package_id' => ['nullable', 'integer', 'exists:packages,id'],
            'destination_id' => ['nullable', 'integer', 'exists:destinations,id'],
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'destination' => ['nullable', 'string', 'max:150'],
            'departure_date' => ['nullable', 'date'],
            'return_date' => ['nullable', 'date', 'after_or_equal:departure_date'],
            'travelers_count' => ['nullable', 'integer', 'min:1', 'max:500'],
            'travel_type' => ['nullable', 'string', 'max:50'],
            'total_amount' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);
    }

    /**
     * Vérifie que toutes les références (client, facture, package, destination)
     * appartiennent à la même agence que l'utilisateur.
     */
    private function assertReferences($actor, int $agenceId, array $validated): void
    {
        $check = function (string $model, string $key, string $label) use ($actor, $agenceId, $validated) {
            if (empty($validated[$key])) {
                return;
            }
            $record = $model::findOrFail($validated[$key]);
            if (! $actor->isSuperAdmin() && $record->agence_id !== $actor->agence_id) {
                throw ValidationException::withMessages([$key => ["Ce {$label} appartient à une autre agence."]]);
            }
            if ($actor->isSuperAdmin() && $record->agence_id !== $agenceId) {
                throw ValidationException::withMessages([$key => ["Ce {$label} n'appartient pas à l'agence sélectionnée."]]);
            }
        };

        $check(Client::class, 'client_id', 'client');
        $check(Invoice::class, 'invoice_id', 'facture');
        $check(Package::class, 'package_id', 'package');
        $check(Destination::class, 'destination_id', 'destination');
    }

    private function authorizeSameAgence($actor, Reservation $reservation): void
    {
        if (! $actor->isSuperAdmin() && $reservation->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['reservation' => ['Cette réservation appartient à une autre agence.']]);
        }
    }
}
