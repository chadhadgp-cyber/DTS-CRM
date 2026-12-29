<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('agences', function (Blueprint $table) {
            // Informations légales
            $table->string('legal_name')->nullable()->after('name');
            $table->string('registration_number')->nullable()->after('legal_name'); // RC / MF

            // TVA
            $table->string('tva_number')->nullable()->after('registration_number');
            $table->decimal('tva_rate', 5, 2)->default(19)->after('tva_number');

            // Devise
            $table->string('currency', 3)->default('TND')->after('tva_rate');

            // Logo (chemin/URL)
            $table->string('logo')->nullable()->after('currency');

            // Numérotation devis & factures
            $table->string('quote_prefix')->default('DEV-')->after('logo');
            $table->unsignedInteger('quote_counter')->default(1)->after('quote_prefix');
            $table->string('invoice_prefix')->default('FAC-')->after('quote_counter');
            $table->unsignedInteger('invoice_counter')->default(1)->after('invoice_prefix');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('agences', function (Blueprint $table) {
            $table->dropColumn([
                'legal_name',
                'registration_number',
                'tva_number',
                'tva_rate',
                'currency',
                'logo',
                'quote_prefix',
                'quote_counter',
                'invoice_prefix',
                'invoice_counter',
            ]);
        });
    }
};
