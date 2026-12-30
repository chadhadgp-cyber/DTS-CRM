<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Agence;
use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientTest extends TestCase
{
    use RefreshDatabase;

    private function agent(): User
    {
        return User::factory()->create(['role' => UserRole::Agent]);
    }

    public function test_guest_cannot_access_clients(): void
    {
        $this->getJson('/api/clients')->assertUnauthorized();
        $this->postJson('/api/clients', [])->assertUnauthorized();
    }

    public function test_agent_can_create_and_list_clients(): void
    {
        $user = $this->agent();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/clients', [
            'first_name' => 'Leila',
            'last_name' => 'Bousbia',
            'email' => 'leila@test.com',
            'status' => 'vip',
        ]);

        $response->assertCreated()->assertJsonPath('client.statut', 'VIP');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/clients?search=leila')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_readonly_cannot_create_client(): void
    {
        $user = User::factory()->create(['role' => UserRole::ReadOnly]);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/clients', ['first_name' => 'A', 'last_name' => 'B'])
            ->assertForbidden();
    }

    public function test_clients_are_scoped_to_agence(): void
    {
        $user = $this->agent();
        $otherAgence = Agence::factory()->create();

        Client::create([
            'agence_id' => $otherAgence->id,
            'first_name' => 'Autre',
            'last_name' => 'Agence',
            'status' => 'prospect',
        ]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/clients')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_agent_cannot_see_other_agence_client_detail(): void
    {
        $user = $this->agent();
        $client = Client::create([
            'agence_id' => Agence::factory()->create()->id,
            'first_name' => 'X',
            'last_name' => 'Y',
        ]);

        $this->actingAs($user, 'sanctum')
            ->getJson("/api/clients/{$client->id}")
            ->assertUnprocessable();
    }

    public function test_validation_requires_names(): void
    {
        $user = $this->agent();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/clients', ['email' => 'x@y.com'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['first_name', 'last_name']);
    }
}
