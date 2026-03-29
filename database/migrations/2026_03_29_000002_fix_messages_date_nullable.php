<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // ✅ Rendre la colonne date nullable pour éviter l'erreur NOT NULL
        DB::statement('ALTER TABLE messages ALTER COLUMN date DROP NOT NULL');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE messages ALTER COLUMN date SET NOT NULL');
    }
};