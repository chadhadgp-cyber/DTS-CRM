<?php

namespace App\Http\Controllers\Api;

use App\Enums\InvoiceStatus;
use App\Enums\QuoteStatus;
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

class QuoteController extends Controller
{
    public function index(Request $request)
    {
        $quotes = Quote::query()
            ->with(['client:id,first_name,last_name,email', 'agent:id,name'])
            ->withCount('lines')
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

        $quotes->setCollection($quotes->getCollection()->map(fn ($q) => $this->summaryArray($q)));

        return response()->json($quotes);
    }

    public function stats(Request $request)
    {
        $base = Quote::query()
            ->when(! $request->user()->isSuperAdmin(), fn ($q) => $q->where('agence_id', $request->user()->agence_id));

        $byStatus = (clone $base)->selectRaw('status, count(*) as total, COALESCE(SUM(total_ttc),0) as amount')
            ->groupBy('status')->get()->keyBy('status');

        return response()->json([
            'by_status' => collect(QuoteStatus::cases())->mapWithKeys(fn ($s) => [
                $s->value => [
                    'count' => (int) ($byStatus[$s->value]->total ?? 0),
                    'amount' => (float) ($byStatus[$s->value]->amount ?? 0),
                ],
            ])->all(),
            'total_amount' => (float) (clone $base)->sum('total_ttc'),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);
        $agenceId = $request->user()->isSuperAdmin() && $request->input('agence_id')
            ? (int) $request->input('agence_id')
            : $request->user()->agence_id;

        $this->assertClientSameAgence($request->user(), $agenceId, (int) $validated['client_id']);

        $quote = DB::transaction(function () use ($validated, $agenceId, $request) {
            $number = $this->nextNumber($agenceId, 'quote_prefix', 'quote_counter');

            $quote = Quote::create([
                'agence_id' => $agenceId,
                'client_id' => $validated['client_id'],
                'user_id' => $validated['user_id'] ?? $request->user()->id,
                'created_by' => $request->user()->id,
                'number' => $number,
                'status' => QuoteStatus::Draft,
                'issue_date' => $validated['issue_date'] ?? now()->toDateString(),
                'valid_until' => $validated['valid_until'] ?? null,
                'currency' => $validated['currency'] ?? 'TND',
                'discount_percent' => $validated['discount_percent'] ?? 0,
                'tva_rate' => $validated['tva_rate'] ?? 0,
                'notes' => $validated['notes'] ?? null,
                'terms' => $validated['terms'] ?? null,
            ]);

            $this->syncLines($quote, $validated['lines'] ?? []);
            $quote->recalculateTotals();

            return $quote->fresh('lines');
        });

        ActivityLog::record($request->user(), 'quote.created', "a créé le devis {$quote->number}");

        return response()->json(['message' => 'Devis créé.', 'quote' => $quote->toPublicArray()], 201);
    }

    public function show(Request $request, Quote $quote)
    {
        $this->authorizeSameAgence($request->user(), $quote);

        return response()->json(['quote' => $quote->toPublicArray()]);
    }

    public function update(Request $request, Quote $quote)
    {
        $this->authorizeSameAgence($request->user(), $quote);

        if (! in_array($quote->status, [QuoteStatus::Draft, QuoteStatus::Sent], true)) {
            throw ValidationException::withMessages(['quote' => ['Seuls les devis brouillon ou envoyés peuvent être modifiés.']]);
        }

        $validated = $this->validatePayload($request, partial: true);

        DB::transaction(function () use ($quote, $validated) {
            $quote->fill(collect($validated)->only([
                'client_id', 'user_id', 'issue_date', 'valid_until', 'currency',
                'discount_percent', 'tva_rate', 'notes', 'terms',
            ])->all())->save();

            if (array_key_exists('lines', $validated)) {
                $this->syncLines($quote, $validated['lines']);
            }
            $quote->recalculateTotals();
        });

        ActivityLog::record($request->user(), 'quote.updated', "a modifié le devis {$quote->number}");

        return response()->json(['message' => 'Devis mis à jour.', 'quote' => $quote->fresh('lines')->toPublicArray()]);
    }

    /**
     * Changement de statut : draft → sent → accepted/refused/expired.
     */
    public function updateStatus(Request $request, Quote $quote)
    {
        $this->authorizeSameAgence($request->user(), $quote);

        $validated = $request->validate([
            'status' => ['required', Rule::enum(QuoteStatus::class)],
        ]);

        $quote->status = $validated['status'];
        if ($validated['status'] === QuoteStatus::Sent->value && ! $quote->sent_at) {
            $quote->sent_at = now();
        }
        if ($validated['status'] === QuoteStatus::Accepted->value && ! $quote->accepted_at) {
            $quote->accepted_at = now();
        }
        $quote->save();

        return response()->json(['message' => 'Statut mis à jour.', 'quote' => $quote->fresh()->toPublicArray()]);
    }

    /**
     * Convertit un devis accepté en facture (copie lignes + totaux).
     */
    public function convertToInvoice(Request $request, Quote $quote)
    {
        $this->authorizeSameAgence($request->user(), $quote);

        if ($quote->status !== QuoteStatus::Accepted) {
            throw ValidationException::withMessages(['quote' => ['Seul un devis accepté peut être converti en facture.']]);
        }
        if ($quote->invoices()->exists()) {
            throw ValidationException::withMessages(['quote' => ['Ce devis a déjà été converti en facture.']]);
        }

        $invoice = DB::transaction(function () use ($quote, $request) {
            $number = $this->nextNumber($quote->agence_id, 'invoice_prefix', 'invoice_counter');

            $invoice = Invoice::create([
                'agence_id' => $quote->agence_id,
                'client_id' => $quote->client_id,
                'quote_id' => $quote->id,
                'user_id' => $quote->user_id,
                'created_by' => $request->user()->id,
                'number' => $number,
                'status' => InvoiceStatus::Draft,
                'issue_date' => now()->toDateString(),
                'due_date' => now()->addDays(30)->toDateString(),
                'currency' => $quote->currency,
                'discount_percent' => $quote->discount_percent,
                'tva_rate' => $quote->tva_rate,
                'notes' => $quote->notes,
                'terms' => $quote->terms,
            ]);

            foreach ($quote->lines as $line) {
                $invoice->lines()->create([
                    'description' => $line->description,
                    'quantity' => $line->quantity,
                    'unit' => $line->unit,
                    'unit_price_ht' => $line->unit_price_ht,
                    'discount_percent' => $line->discount_percent,
                    'total_ht' => $line->total_ht,
                    'sort_order' => $line->sort_order,
                ]);
            }
            $invoice->recalculateTotals();

            return $invoice->fresh('lines');
        });

        ActivityLog::record($request->user(), 'quote.converted', "a converti le devis {$quote->number} en facture {$invoice->number}");

        return response()->json([
            'message' => 'Facture créée depuis le devis.',
            'invoice' => $invoice->toPublicArray(),
        ], 201);
    }

    public function destroy(Request $request, Quote $quote)
    {
        $this->authorizeSameAgence($request->user(), $quote);

        if ($quote->status !== QuoteStatus::Draft) {
            throw ValidationException::withMessages(['quote' => ['Seuls les devis brouillon peuvent être supprimés.']]);
        }
        if ($quote->invoices()->exists()) {
            throw ValidationException::withMessages(['quote' => ['Ce devis a une facture associée.']]);
        }

        $number = $quote->number;
        $quote->delete();

        ActivityLog::record($request->user(), 'quote.deleted', "a supprimé le devis {$number}");

        return response()->json(['message' => 'Devis supprimé.']);
    }

    /* ------------------------------------------------------------------ */

    /**
     * Version liste allégée (sans lignes) pour l'index.
     */
    private function summaryArray(Quote $quote): array
    {
        $quote->loadMissing(['client', 'agent:id,name']);

        return [
            'id' => $quote->id,
            'number' => $quote->number,
            'status' => $quote->status->value,
            'status_label' => $quote->status->label(),
            'issue_date' => $quote->issue_date?->toDateString(),
            'valid_until' => $quote->valid_until?->toDateString(),
            'currency' => $quote->currency,
            'subtotal_ht' => (float) $quote->subtotal_ht,
            'discount_amount' => (float) $quote->discount_amount,
            'tva_amount' => (float) $quote->tva_amount,
            'total_ttc' => (float) $quote->total_ttc,
            'client' => $quote->client ? [
                'id' => $quote->client->id,
                'name' => trim($quote->client->first_name.' '.$quote->client->last_name),
                'email' => $quote->client->email,
            ] : null,
            'agent' => $quote->agent ? ['id' => $quote->agent->id, 'name' => $quote->agent->name] : null,
            'lines_count' => $quote->lines_count ?? $quote->lines()->count(),
            'created_at' => $quote->created_at,
        ];
    }

    /**
     * Remplace les lignes du devis et recalcule leurs totaux.
     */
    private function syncLines(Quote $quote, array $lines): void
    {
        $quote->lines()->delete();

        foreach (array_values($lines) as $i => $line) {
            $qty = (float) ($line['quantity'] ?? 1);
            $unitPrice = (float) ($line['unit_price_ht'] ?? 0);
            $discount = (float) ($line['discount_percent'] ?? 0);
            $total = round($qty * $unitPrice * (1 - $discount / 100), 2);

            $quote->lines()->create([
                'description' => $line['description'],
                'quantity' => $qty,
                'unit' => $line['unit'] ?? null,
                'unit_price_ht' => $unitPrice,
                'discount_percent' => $discount,
                'total_ht' => $total,
                'sort_order' => $line['sort_order'] ?? $i,
            ]);
        }
    }

    /**
     * Génère le prochain numéro (DEV-0001…) en incrémentant le compteur de l'agence.
     */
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
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'issue_date' => ['nullable', 'date'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:issue_date'],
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

    private function assertClientSameAgence($actor, int $agenceId, int $clientId): void
    {
        $client = Client::findOrFail($clientId);
        if (! $actor->isSuperAdmin() && $client->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['client_id' => ['Ce client appartient à une autre agence.']]);
        }
        if ($actor->isSuperAdmin() && $client->agence_id !== $agenceId) {
            throw ValidationException::withMessages(['client_id' => ['Le client n\'appartient pas à l\'agence sélectionnée.']]);
        }
    }

    private function authorizeSameAgence($actor, Quote $quote): void
    {
        if (! $actor->isSuperAdmin() && $quote->agence_id !== $actor->agence_id) {
            throw ValidationException::withMessages(['quote' => ['Ce devis appartient à une autre agence.']]);
        }
    }
}
