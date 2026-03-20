<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            // ✅ Ajouter les colonnes manquantes
            $table->string('titre', 255)->nullable()->after('utilisateur_id');
            $table->unsignedBigInteger('reference_id')->nullable()->after('type');
            $table->boolean('lu')->default(false)->after('reference_id');
        });
    }

    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropColumn(['titre', 'reference_id', 'lu']);
        });
    }
};