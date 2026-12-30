<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            // Champs commerciaux (pipeline / opportunités)
            $table->decimal('estimated_amount', 12, 2)->nullable()->after('stage');
            $table->string('destination')->nullable()->after('estimated_amount');
            $table->unsignedTinyInteger('probability')->nullable()->after('destination'); // 0-100
            $table->date('expected_date')->nullable()->after('probability');
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn(['estimated_amount', 'destination', 'probability', 'expected_date']);
        });
    }
};
