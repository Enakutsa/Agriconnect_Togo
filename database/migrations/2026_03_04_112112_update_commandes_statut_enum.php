<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Supprimer l'ancienne contrainte
        DB::statement("ALTER TABLE commandes DROP CONSTRAINT IF EXISTS commandes_statut_check");

        // Ajouter la nouvelle contrainte avec 'annulee'
        DB::statement("ALTER TABLE commandes ADD CONSTRAINT commandes_statut_check 
            CHECK (statut IN ('en_attente', 'validee', 'livree', 'annulee'))");
    }

    public function down(): void
    {
        // Revenir à l'ancienne contrainte sans 'annulee'
        DB::statement("ALTER TABLE commandes DROP CONSTRAINT IF EXISTS commandes_statut_check");

        DB::statement("ALTER TABLE commandes ADD CONSTRAINT commandes_statut_check 
            CHECK (statut IN ('en_attente', 'validee', 'livree'))");
    }
};
