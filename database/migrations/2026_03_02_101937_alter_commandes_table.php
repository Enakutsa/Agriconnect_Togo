<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commandes', function (Blueprint $table) {
            // Supprimer l'ancienne clé étrangère et la colonne consommateur_id
            $table->dropForeign(['consommateur_id']);
            $table->dropColumn('consommateur_id');

            // Ajouter la nouvelle colonne acheteur_id
            $table->foreignId('acheteur_id')->constrained('utilisateurs')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('commandes', function (Blueprint $table) {
            // Supprimer acheteur_id
            $table->dropForeign(['acheteur_id']);
            $table->dropColumn('acheteur_id');

            // Restaurer consommateur_id
            $table->foreignId('consommateur_id')->constrained('utilisateurs')->onDelete('cascade');
        });
    }
};
