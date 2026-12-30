<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agence_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // agent assigné
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();

            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->date('birth_date')->nullable();
            $table->string('address')->nullable();
            $table->string('city')->nullable();
            $table->string('country')->nullable();

            $table->string('client_type')->default('individual'); // individual | company
            $table->string('company_name')->nullable();
            $table->string('favorite_destination')->nullable();

            // Indicateurs commerciaux (alimentés par devis/réservations plus tard)
            $table->unsignedInteger('trips_count')->default(0);
            $table->decimal('total_spent', 12, 2)->default(0);
            $table->decimal('satisfaction', 3, 2)->nullable();
            $table->timestamp('last_contact_at')->nullable();

            $table->string('status')->default('prospect'); // ClientStatus
            $table->text('notes')->nullable();

            // Provenance / acquisition (UTM conservés du premier contact)
            $table->string('source')->nullable();
            $table->string('utm_source')->nullable();
            $table->string('utm_medium')->nullable();
            $table->string('utm_campaign')->nullable();
            $table->string('utm_term')->nullable();
            $table->string('utm_content')->nullable();
            $table->boolean('marketing_consent')->default(false);
            $table->timestamp('consent_at')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['agence_id', 'status']);
            $table->index('email');
            $table->index('phone');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
