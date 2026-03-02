<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commandes', function (Blueprint $table) {
            $table->id();
            $table->date('date_commande');
            $table->enum('statut', ['en_attente', 'validée', 'annulée'])->default('en_attente');
            $table->decimal('montant', 10, 2);
            $table->foreignId('acheteur_id')->constrained('utilisateurs')->onDelete('cascade'); // consommateur ou grossiste
            $table->foreignId('produit_id')->constrained('produits')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commandes');
    }
};
