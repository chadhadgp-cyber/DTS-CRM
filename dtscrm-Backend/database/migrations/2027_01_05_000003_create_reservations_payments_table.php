<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agence_id')->constrained()->cascadeOnDelete();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->foreignId('invoice_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('package_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('destination_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // agent
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('number')->unique();
            $table->string('status')->default('pending');
            $table->string('destination')->nullable(); // libellé libre si pas de destination_id
            $table->date('departure_date')->nullable();
            $table->date('return_date')->nullable();
            $table->unsignedSmallInteger('travelers_count')->default(1);
            $table->string('travel_type')->nullable(); // individuel, couple, famille, groupe
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->decimal('paid_amount', 12, 2)->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['agence_id', 'status']);
            $table->index(['client_id']);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agence_id')->constrained()->cascadeOnDelete();
            $table->foreignId('client_id')->nullable()->constrained()->nullOnDelete();
            $table->morphs('payable'); // Invoice ou Reservation
            $table->decimal('amount', 12, 2);
            $table->string('method')->default('cash');
            $table->date('paid_at');
            $table->string('reference')->nullable(); // n° chèque, virement…
            $table->text('notes')->nullable();
            $table->foreignId('received_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['agence_id', 'paid_at']);
        });

        // Compteur de numérotation des réservations par agence
        Schema::table('agences', function (Blueprint $table) {
            $table->string('reservation_prefix')->default('RES-')->after('invoice_counter');
            $table->unsignedInteger('reservation_counter')->default(1)->after('reservation_prefix');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('reservations');
        Schema::table('agences', function (Blueprint $table) {
            $table->dropColumn(['reservation_prefix', 'reservation_counter']);
        });
    }
};
