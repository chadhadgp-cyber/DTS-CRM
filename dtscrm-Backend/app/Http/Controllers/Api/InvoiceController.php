<?php

namespace App\Http\Controllers\Api;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Agence;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Quote;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class InvoiceController extends Controller
{
    public function index(Request $request)
    {
        $invoices = Invoice::query()
            ->with(['client:id,first_name,last_name,email', 'agent:id,name'])
            ->withCount(['payments', 'lines'])
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id))
            ->when($request->user()->isSuperAdmin() && $request->agence_id, fn ($q, $id) => $q->where('agence_id', $id))
            ->when($request->search, function ($q, $search) {
                $like = '%'.mb_strtolower($search).'%';
                $q->where(function ($q) use ($like) {
                    $q->whereRaw('LOWER(number) LIKE ?', [$like])
                        ->orWhereHas('client', function ($cq) use ($like) {
                            $cq->whereRaw('LOWER(first_name) LIKE ?', [$like])
                                ->orWhereRaw('LOWER(last_name) LIKE ?', [$like]);
                        });
                });
            })
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->client_id, fn ($q, $id) => $q->where('client_id', $id))
            ->latest()
            ->paginate($request->integer('per_page', 20));

        $invoices->setCollection($invoices->getCollection()->map(fn ($i) => $this->summaryArray($i)));

        return response()->json($invoices);
    }

    public function stats(Request $request)
    {
        $base = Invoice::query()
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id));

        $byStatus = (clone $base)->selectRaw('status, count(*) as total, COALESCE(SUM(total_ttc),0) as amount, COALESCE(SUM(paid_amount),0) as paid')
            ->groupBy('status')->get()->keyBy('status');

        return response()->json([
            'by_status' => collect(InvoiceStatus::cases())->mapWithKeys(fn ($s) => [
                $s->value => [
                    'count' => (int) ($byStatus[$s->value]->total ?? 0),
                    'amount' => (float) ($byStatus[$s->value]->amount ?? 0),
                    'paid' => (float) ($byStatus[$s->value]->paid ?? 0),
                ],
            ])->all(),
            'total_billed' => (float) (clone $base)->sum('total_ttc'),
            'total_paid' => (float) (clone $base)->sum('paid_amount'),
            'total_remaining' => round((float) (clone $base)->sum('total_ttc') - (float) (clone $base)->sum('paid_amount'), 2),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);
        $agenceId = $request->user()->isSuperAdmin() && $request->input('agence_id')
            ? (int) $request->input('agence_id')
            : $request->user()->agence_id;

        $this->assertReferencesSameAgence($request->user(), $agenceId, (int) $validated['client_id'], $validated['quote_id'] ?? null);

        $invoice = DB::transaction(function () use ($validated, $agenceId, $request) {
            $number = $this->nextNumber($agenceId, 'invoice_prefix', 'invoice_counter');

            $invoice = Invoice::create([
                'agence_id' => $agenceId,
                'client_id' => $validated['client_id'],
                'quote_id' => $validated['quote_id'] ?? null,
                'user_id' => $validated['user_id'] ?? $request->user()->id,
                'created_by' => $request->user()->id,
                'number' => $number,
                'status' => InvoiceStatus::Draft,
                'issue_date' => $validated['issue_date'] ?? now()->toDateString(),
                'due_date' => $validated['due_date'] ?? now()->addDays(30)->toDateString(),
                'currency' => $validated['currency'] ?? 'TND',
                'discount_percent' => $validated['discount_percent'] ?? 0,
                'tva_rate' => $validated['tva_rate'] ?? 0,
                'notes' => $validated['notes'] ?? null,
                'terms' => $validated['terms'] ?? null,
            ]);

            $this->syncLines($invoice, $validated['lines'] ?? []);
            $invoice->recalculateTotals();

            return $invoice->fresh('lines');
        });

        ActivityLog::record($request->user(), 'invoice.created', "a créé la facture {$invoice->number}");

        return response()->json(['message' => 'Facture créée.', 'invoice' => $invoice->toPublicArray()], 201);
    }

    public function show(Request $request, Invoice $invoice)
    {
        $this->authorizeSameAgence($request->user(), $invoice);

        return response()->json(['invoice' => $invoice->toPublicArray()]);
    }

    public function update(Request $request, Invoice $invoice)
    {
        $this->authorizeSameAgence($request->user(), $invoice);

        if (! in_array($invoice->status, [InvoiceStatus::Draft], true)) {
            throw ValidationException::withMessages(['invoice' => ['Seules les factures brouillon peuvent être modifiées.']]);
        }

        $validated = $this->validatePayload($request, partial: true);

        DB::transaction(function () use ($invoice, $validated) {
            $invoice->fill(collect($validated)->only([
                'client_id', 'user_id', 'issue_date', 'due_date', 'currency',
                'discount_percent', 'tva_rate', 'notes', 'terms',
            ])->all())->save();

            if (array_key_exists('lines', $validated)) {
                $this->syncLines($invoice, $validated['lines']);
            }
            $invoice->recalculateTotals();
        });

        return response()->json(['message' => 'Facture mise à jour.', 'invoice' => $invoice->fresh('lines')->toPublicArray()]);
    }

    public function updateStatus(Request $request, Invoice $invoice)
    {
        $this->authorizeSameAgence($request->user(), $invoice);

        $validated = $request->validate([
            'status' => ['required', Rule::enum(InvoiceStatus::class)],
        ]);

        if ($validated['status'] === InvoiceStatus::Paid->value && $invoice->paid_amount < $invoice->total_ttc) {
            throw ValidationException::withMessages(['status' => ['La facture n\'est pas entièrement payée.']]);
        }
        if ($validated['status'] === InvoiceStatus::Cancelled->value && $invoice->paid_amount > 0) {
            throw ValidationException::withMessages(['status' => ['Impossible d\'annuler une facture avec des paiements.']]);
        }

        $invoice->status = $validated['status'];
        if ($validated['status'] === InvoiceStatus::Sent->value && ! $invoice->sent_at) {
            $invoice->sent_at = now();
        }
        $invoice->save();

        return response()->json(['message' => 'Statut mis à jour.', 'invoice' => $invoice->fresh()->toPublicArray()]);
    }

    public function destroy(Request $request, Invoice $invoice)
    {
        $this->authorizeSameAgence($request->user(), $invoice);

        if ($invoice->status !== InvoiceStatus::Draft || $invoice->paid_amount > 0) {
            throw ValidationException::withMessages(['invoice' => ['Seules les factures brouillon sans paiement peuvent être supprimées.']]);
        }

        $number = $invoice->number;
        $invoice->delete();

        ActivityLog::record($request->user(), 'invoice.deleted', "a supprimé la facture {$number}");

        return response()->json(['message' => 'Facture supprimée.']);
    }

    /* ------------------------------------------------------------------ */

    private function summaryArray(Invoice $invoice): array
    {
        $invoice->loadMissing(['client', 'agent:id,name']);

        return [
            'id' => $invoice->id,
            'number' => $invoice->number,
            'status' => $invoice->status->value,
            'status_label' => $invoice->status->label(),
            'issue_date' => $invoice->issue_date?->toDateString(),
            'due_date' => $invoice->due_date?->toDateString(),
            'currency' => $invoice->currency,
            'subtotal_ht' => (float) $invoice->subtotal_ht,
            'discount_amount' => (float) $invoice->discount_amount,
            'tva_amount' => (float) $invoice->tva_amount,
            'total_ttc' => (float) $invoice->total_ttc,
            'paid_amount' => (float) $invoice->paid_amount,
            'remaining' => round((float) $invoice->total_ttc - (float) $invoice->paid_amount, 2),
            'client' => $invoice->client ? [
                'id' => $invoice->client->id,
                'name' => trim($invoice->client->first_name.' '.$invoice->client->last_name),
                'email' => $invoice->client->email,
            ] : null,
            'agent' => $invoice->agent ? ['id' => $invoice->agent->id, 'name' => $invoice->agent->name] : null,
            'quote_id' => $invoice->quote_id,
            'lines_count' => $invoice->lines_count ?? $invoice->lines()->count(),
            'created_at' => $invoice->created_at,
        ];
    }

    private function syncLines(Invoice $invoice, array $lines): void
    {
        $invoice->lines()->delete();

        foreach (array_values($lines) as $i => $line) {
            $qty = (float) ($line['quantity'] ?? 1);
            $unitPrice = (float) ($line['unit_price_ht'] ?? 0);
            $discount = (float) ($line['discount_percent'] ?? 0);

            $invoice->lines()->create([
                'description' => $line['description'],
                'quantity' => $qty,
                'unit' => $line['unit'] ?? null,
                'unit_price_ht' => $unitPrice,
                'discount_percent' => $discount,
                'total_ht' => round($qty * $unitPrice * (1 - $discount / 100), 2),
                'sort_order' => $line['sort_order'] ?? $i,
            ]);
        }
    }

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
            'quote_id' => ['nullable', 'integer', 'exists:quotes,id'],
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'issue_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date'],
            'currency' => ['nullable', 'string', 'size:3'],
            'discount_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'tva_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'terms' => ['nullable', 'string', 'max:5000'],
            'lines' => ['nullable', 'array', 'max:100'],
            'lines.*.description' => ['required', 'string', 'max:1000'],
            'lines.*.quantity' => ['nullable', 'numeric', 'min:0.01', 'max:999999'],
            'lines.*.unit' => ['nullable', 'string', 'max:20'],
            'lines.*.unit_price_ht' => ['nullable', 'numeric', 'min:0', 'max:999999999'],
            'lines.*.discount_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'lines.*.sort_order' => ['nullable', 'integer', 'min:0'],
        ]);
    }

    private function assertReferencesSameAgence($actor, int $agenceId, int $clientId, ?int $quoteId): void
    {
        $client = Client::findOrFail($clientId);
        if (! $actor->isSuperAdmin() && $client->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['client_id' => ['Ce client appartient à une autre agence.']]);
        }
        if ($actor->isSuperAdmin() && $client->agence_id !== $agenceId) {
            throw ValidationException::withMessages(['client_id' => ['Le client n\'appartient pas à l\'agence sélectionnée.']]);
        }

        if ($quoteId) {
            $quote = Quote::findOrFail($quoteId);
            if ($quote->client_id !== $clientId || (! $actor->isSuperAdmin() && $quote->agence_id !== $actor->agence_id)) {
                throw ValidationException::withMessages(['quote_id' => ['Ce devis ne correspond pas à ce client.']]);
            }
        }
    }

    private function authorizeSameAgence($actor, Invoice $invoice): void
    {
        if (! $actor->isSuperAdmin() && $invoice->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['invoice' => ['Cette facture appartient à une autre agence.']]);
        }
    }
}
