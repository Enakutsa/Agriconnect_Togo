<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('utilisateurs', function (Blueprint $table) {
            // ✅ Pour le producteur
            $table->string('photo_ferme')->nullable()->after('type_culture');
            $table->string('document_agriculteur')->nullable()->after('photo_ferme');

            // ✅ Pour le grossiste
            $table->string('document_grossiste')->nullable()->after('document_agriculteur');
        });
    }

    public function down(): void
    {
        Schema::table('utilisateurs', function (Blueprint $table) {
            $table->dropColumn(['photo_ferme', 'document_agriculteur', 'document_grossiste']);
        });
    }
};