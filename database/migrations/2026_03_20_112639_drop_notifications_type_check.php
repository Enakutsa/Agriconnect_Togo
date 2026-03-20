<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // ✅ Supprimer la contrainte CHECK qui bloque les nouveaux types
        DB::statement('ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check');
    }

    public function down(): void
    {
        // Remettre une contrainte basique si besoin
        DB::statement("ALTER TABLE notifications ADD CONSTRAINT notifications_type_check CHECK (type IN ('commande_recue', 'commande_validee', 'commande_livree', 'commande_annulee', 'compte_valide'))");
    }
};