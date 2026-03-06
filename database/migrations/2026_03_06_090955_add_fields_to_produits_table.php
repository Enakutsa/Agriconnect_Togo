<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('produits', function (Blueprint $table) {
            $table->string('categorie')->nullable()->after('nom');
            $table->text('description')->nullable()->after('marche');
            $table->enum('statut', ['disponible', 'epuise', 'suspendu'])->default('disponible')->after('description');
        });
    }

    public function down(): void
    {
        Schema::table('produits', function (Blueprint $table) {
            $table->dropColumn(['categorie', 'description', 'statut']);
        });
    }
};