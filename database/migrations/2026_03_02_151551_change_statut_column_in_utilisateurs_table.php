<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('utilisateurs', function (Blueprint $table) {
            // Supprimer l'ancienne colonne enum
            $table->dropColumn('statut');
        });

        Schema::table('utilisateurs', function (Blueprint $table) {
            // Recréer la colonne comme string
            $table->string('statut')->default('actif');
        });
    }

    public function down(): void
    {
        Schema::table('utilisateurs', function (Blueprint $table) {
            $table->enum('statut', ['actif', 'suspendu'])->default('actif');
        });
    }
};
