<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Agence;
use App\Models\Client;
use App\Models\Destination;
use App\Models\Invoice;
use App\Models\Package;
use App\Models\Quote;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OperationalTest extends TestCase
{
    use RefreshDatabase;

    private function agent(): User
    {
        return User::factory()->create(['role' => UserRole::Agent]);
    }

    private function clientFor(User $user): Client
    {
        return Client::create([
            'agence_id' => $user->agence_id,
            'first_name' => 'Test',
            'last_name' => 'Client',
        ]);
    }

    public function test_quote_creation_computes_totals_and_numbering(): void
    {
        $user = $this->agent();
        $client = $this->clientFor($user);

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/quotes', [
            'client_id' => $client->id,
            'tva_rate' => 19,
            'discount_percent' => 10,
            'lines' => [
                ['description' => 'Vol A/R', 'quantity' => 2, 'unit_price_ht' => 500],
                ['description' => 'Hôtel', 'quantity' => 1, 'unit_price_ht' => 300, 'discount_percent' => 50],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('quote.number', 'DEV-0001')
            ->assertJsonPath('quote.subtotal_ht', 1150)   // 1000 + 150
            ->assertJsonPath('quote.discount_amount', 115)
            ->assertJsonPath('quote.tva_amount', 196.65)  // (1150-115)*0.19
            ->assertJsonPath('quote.total_ttc', 1231.65);

        // Deuxième devis → numéro incrémenté
        $this->actingAs($user, 'sanctum')->postJson('/api/quotes', [
            'client_id' => $client->id,
            'lines' => [['description' => 'Test', 'unit_price_ht' => 100]],
        ])->assertJsonPath('quote.number', 'DEV-0002');
    }

    public function test_accepted_quote_converts_to_invoice(): void
    {
        $user = $this->agent();
        $client = $this->clientFor($user);

        $quote = Quote::create([
            'agence_id' => $user->agence_id,
            'client_id' => $client->id,
            'number' => 'DEV-0001',
            'status' => 'draft',
            'issue_date' => now()->toDateString(),
            'tva_rate' => 19,
            'subtotal_ht' => 1000,
            'total_ttc' => 1190,
        ]);
        $quote->lines()->create(['description' => 'Prestation', 'quantity' => 1, 'unit_price_ht' => 1000, 'total_ht' => 1000]);
        $quote->update(['status' => 'accepted']);

        $response = $this->actingAs($user, 'sanctum')->postJson("/api/quotes/{$quote->id}/convert");

        $response->assertCreated()
            ->assertJsonPath('invoice.number', 'FAC-0001')
            ->assertJsonPath('invoice.total_ttc', 1190)
            ->assertJsonPath('invoice.status', 'draft')
            ->assertJsonCount(1, 'invoice.lines');

        // Double conversion refusée
        $this->actingAs($user, 'sanctum')->postJson("/api/quotes/{$quote->id}/convert")
            ->assertUnprocessable();
    }

    public function test_payment_updates_invoice_status_and_client_stats(): void
    {
        $user = $this->agent();
        $client = $this->clientFor($user);

        $invoice = Invoice::create([
            'agence_id' => $user->agence_id,
            'client_id' => $client->id,
            'number' => 'FAC-0001',
            'status' => 'sent',
            'issue_date' => now()->toDateString(),
            'total_ttc' => 1000,
        ]);
        $invoice->lines()->create(['description' => 'Prestation', 'quantity' => 1, 'unit_price_ht' => 1000, 'total_ht' => 1000]);

        // Paiement partiel
        $this->actingAs($user, 'sanctum')->postJson('/api/payments', [
            'payable_type' => 'invoice',
            'payable_id' => $invoice->id,
            'amount' => 400,
            'method' => 'cash',
        ])->assertCreated();

        $invoice->refresh();
        $this->assertEquals('partially_paid', $invoice->status->value);
        $this->assertEquals(400, (float) $invoice->paid_amount);

        // Surpaiement refusé
        $this->actingAs($user, 'sanctum')->postJson('/api/payments', [
            'payable_type' => 'invoice',
            'payable_id' => $invoice->id,
            'amount' => 700,
            'method' => 'cash',
        ])->assertUnprocessable();

        // Solde → payée
        $this->actingAs($user, 'sanctum')->postJson('/api/payments', [
            'payable_type' => 'invoice',
            'payable_id' => $invoice->id,
            'amount' => 600,
            'method' => 'transfer',
        ])->assertCreated();

        $invoice->refresh();
        $this->assertEquals('paid', $invoice->status->value);
    }

    public function test_reservation_links_package_and_syncs_client(): void
    {
        $user = $this->agent();
        $client = $this->clientFor($user);
        $destination = Destination::create(['agence_id' => $user->agence_id, 'name' => 'Dubaï']);
        $package = Package::create([
            'agence_id' => $user->agence_id,
            'destination_id' => $destination->id,
            'name' => 'WE Dubaï',
            'price_sale' => 1890,
            'price_cost' => 1200,
        ]);

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/reservations', [
            'client_id' => $client->id,
            'package_id' => $package->id,
            'departure_date' => '2026-03-10',
            'return_date' => '2026-03-14',
            'travelers_count' => 2,
        ]);

        $response->assertCreated()
            ->assertJsonPath('reservation.number', 'RES-0001')
            ->assertJsonPath('reservation.destination', 'Dubaï')
            ->assertJsonPath('reservation.total_amount', 3780); // 1890 × 2 voyageurs

        $client->refresh();
        $this->assertEquals(1, $client->trips_count);
    }

    public function test_catalog_scoped_to_agence(): void
    {
        $user = $this->agent();
        $otherAgence = Agence::factory()->create();

        Supplier::create(['agence_id' => $otherAgence->id, 'name' => 'Autre agence hotel']);
        Destination::create(['agence_id' => $otherAgence->id, 'name' => 'Istanbul']);

        $this->actingAs($user, 'sanctum')->getJson('/api/suppliers')->assertJsonCount(0, 'data');
        $this->actingAs($user, 'sanctum')->getJson('/api/destinations')->assertJsonCount(0, 'data');
    }

    public function test_readonly_cannot_create_quote(): void
    {
        $user = User::factory()->create(['role' => UserRole::ReadOnly]);
        $client = $this->clientFor($user);

        $this->actingAs($user, 'sanctum')->postJson('/api/quotes', [
            'client_id' => $client->id,
            'lines' => [['description' => 'X', 'unit_price_ht' => 10]],
        ])->assertForbidden();
    }
}
