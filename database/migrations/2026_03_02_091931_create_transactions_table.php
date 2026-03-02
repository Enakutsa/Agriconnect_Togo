<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->dateTime('date_transaction');
            $table->decimal('montant', 10, 2);
            $table->enum('type', ['achat', 'reservation', 'paiement']);
            $table->enum('statut', ['en_attente', 'livrée', 'payée', 'annulée'])->default('en_attente');
            $table->foreignId('commande_id')->constrained('commandes')->onDelete('cascade');
            $table->foreignId('acheteur_id')->constrained('utilisateurs')->onDelete('cascade');
            $table->foreignId('producteur_id')->constrained('utilisateurs')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
