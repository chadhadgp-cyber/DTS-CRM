<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('agence_id')->nullable()->after('role')->constrained('agences')->nullOnDelete();
        });

        // Rattache les utilisateurs existants à la première agence
        $agenceId = DB::table('agences')->orderBy('id')->value('id');
        if ($agenceId) {
            DB::table('users')->whereNull('agence_id')->update(['agence_id' => $agenceId]);
        }

        // agence_id devient obligatoire
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedBigInteger('agence_id')->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('agence_id');
        });
    }
};
