<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('destinations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agence_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('country')->nullable();
            $table->text('description')->nullable();
            $table->string('image')->nullable();
            $table->string('best_season')->nullable();
            $table->unsignedSmallInteger('min_duration_days')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['agence_id', 'is_active']);
        });

        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agence_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('type')->default('other');
            $table->string('contact_name')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('country')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['agence_id', 'is_active']);
        });

        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agence_id')->constrained()->cascadeOnDelete();
            $table->foreignId('destination_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('supplier_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('duration')->nullable(); // ex: "4j/3n"
            $table->unsignedSmallInteger('duration_days')->nullable();
            $table->decimal('price_cost', 12, 2)->default(0);   // prix d'achat fournisseur
            $table->decimal('price_sale', 12, 2)->default(0);   // prix de vente
            $table->text('includes')->nullable();                // prestations incluses
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['agence_id', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('packages');
        Schema::dropIfExists('suppliers');
        Schema::dropIfExists('destinations');
    }
};
