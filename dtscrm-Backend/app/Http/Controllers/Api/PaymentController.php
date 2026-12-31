<?php

namespace App\Http\Controllers\Api;

use App\Enums\PaymentMethod;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    /**
     * Liste des paiements de l'agence (filtrable par payable).
     */
    public function index(Request $request)
    {
        $payments = Payment::query()
            ->with(['client:id,first_name,last_name', 'receiver:id,name', 'payable'])
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id))
            ->when($request->user()->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->payable_type && $request->payable_id, function ($q) use ($request) {
                $class = $request->payable_type === 'invoice' ? Invoice::class : Reservation::class;
                $q->where('payable_type', $class)->where('payable_id', $request->payable_id);
            })
            ->when($request->client_id, fn ($q, $id) => $q->where('client_id', $id))
            ->when($request->from, fn ($q, $d) => $q->where('paid_at', '>=', $d))
            ->when($request->to, fn ($q, $d) => $q->where('paid_at', '<=', $d))
            ->latest('paid_at')
            ->paginate($request->integer('per_page', 20));

        $payments->setCollection($payments->getCollection()->map->toPublicArray());

        return response()->json($payments);
    }

    /**
     * Enregistre un paiement sur une facture ou une réservation.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'payable_type' => ['required', Rule::in(['invoice', 'reservation'])],
            'payable_id' => ['required', 'integer'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999999'],
            'method' => ['required', Rule::enum(PaymentMethod::class)],
            'paid_at' => ['nullable', 'date'],
            'reference' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $payable = $validated['payable_type'] === 'invoice'
            ? Invoice::findOrFail($validated['payable_id'])
            : Reservation::findOrFail($validated['payable_id']);

        $this->authorizeSameAgence($request->user(), $payable);

        // Empêche de surpayer
        $total = (float) ($payable instanceof Invoice ? $payable->total_ttc : $payable->total_amount);
        $paid = (float) $payable->payments()->sum('amount');
        if ($paid + (float) $validated['amount'] > $total + 0.001) {
            throw ValidationException::withMessages(['amount' => ['Le montant dépasse le reste à payer.']]);
        }

        $payment = Payment::create([
            'agence_id' => $payable->agence_id,
            'client_id' => $payable->client_id,
            'payable_type' => $payable->getMorphClass(),
            'payable_id' => $payable->id,
            'amount' => $validated['amount'],
            'method' => $validated['method'],
            'paid_at' => $validated['paid_at'] ?? now()->toDateString(),
            'reference' => $validated['reference'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'received_by' => $request->user()->id,
        ]);

        // Recalcule les totaux payés + statut (facture) + stats client
        if ($payable instanceof Invoice) {
            $payable->recalculateTotals();
        } else {
            $payable->recalculatePaidAmount();
            $payable->syncClientStats();
        }

        ActivityLog::record($request->user(), 'payment.created',
            "a enregistré un paiement de {$validated['amount']} sur ".($payable instanceof Invoice ? "la facture {$payable->number}" : "la réservation {$payable->number}"));

        return response()->json(['message' => 'Paiement enregistré.', 'payment' => $payment->toPublicArray()], 201);
    }

    public function destroy(Request $request, Payment $payment)
    {
        $this->authorizeSameAgence($request->user(), $payment);

        $payable = $payment->payable;
        $amount = (float) $payment->amount;
        $payment->delete();

        if ($payable instanceof Invoice) {
            $payable->recalculateTotals();
        } elseif ($payable instanceof Reservation) {
            $payable->recalculatePaidAmount();
            $payable->syncClientStats();
        }

        ActivityLog::record($request->user(), 'payment.deleted', "a supprimé un paiement de {$amount}");

        return response()->json(['message' => 'Paiement supprimé.']);
    }

    /* ------------------------------------------------------------------ */

    private function authorizeSameAgence($actor, $payable): void
    {
        if (! $actor->isSuperAdmin() && $payable->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['payment' => ['Ce document appartient à une autre agence.']]);
        }
    }
}
