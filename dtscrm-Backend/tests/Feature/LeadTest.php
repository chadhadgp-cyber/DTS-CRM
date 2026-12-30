<?php

namespace Tests\Feature;

use App\Enums\LeadStage;
use App\Enums\UserRole;
use App\Models\Client;
use App\Models\Lead;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LeadTest extends TestCase
{
    use RefreshDatabase;

    private function agent(): User
    {
        return User::factory()->create(['role' => UserRole::Agent]);
    }

    public function test_agent_can_create_lead_with_opportunity_fields(): void
    {
        $user = $this->agent();

        $this->actingAs($user, 'sanctum')->postJson('/api/leads', [
            'first_name' => 'Salma',
            'last_name' => 'Azzabi',
            'email' => 'salma@test.com',
            'stage' => 'negotiation',
            'estimated_amount' => 5000,
            'destination' => 'Dubaï',
            'probability' => 70,
            'expected_date' => '2026-02-01',
        ])->assertCreated()
            ->assertJsonPath('lead.stage', 'negotiation')
            ->assertJsonPath('lead.estimated_amount', 5000);
    }

    public function test_move_stage(): void
    {
        $user = $this->agent();
        $lead = Lead::create([
            'agence_id' => $user->agence_id,
            'first_name' => 'A',
            'last_name' => 'B',
            'stage' => 'prospect',
        ]);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/leads/{$lead->id}/stage", ['stage' => 'proposal'])
            ->assertOk()
            ->assertJsonPath('lead.stage', 'proposal');
    }

    public function test_convert_lead_creates_client_and_keeps_utm(): void
    {
        $user = $this->agent();
        $lead = Lead::create([
            'agence_id' => $user->agence_id,
            'first_name' => 'Kamel',
            'last_name' => 'Mbarki',
            'email' => 'kamel@test.com',
            'stage' => LeadStage::Confirmed,
            'utm_source' => 'facebook',
            'utm_campaign' => 'ete2026',
        ]);

        $res = $this->actingAs($user, 'sanctum')
            ->postJson("/api/leads/{$lead->id}/convert")
            ->assertCreated();

        $clientId = $res->json('client.id');
        $client = Client::find($clientId);
        $this->assertSame('facebook', $client->utm_source);
        $this->assertSame('ete2026', $client->utm_campaign);
        $this->assertNotNull($lead->fresh()->converted_client_id);
    }

    public function test_cannot_convert_twice(): void
    {
        $user = $this->agent();
        $lead = Lead::create([
            'agence_id' => $user->agence_id,
            'first_name' => 'A',
            'last_name' => 'B',
            'converted_client_id' => Client::create([
                'agence_id' => $user->agence_id,
                'first_name' => 'A',
                'last_name' => 'B',
            ])->id,
        ]);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/leads/{$lead->id}/convert")
            ->assertUnprocessable();
    }
}
