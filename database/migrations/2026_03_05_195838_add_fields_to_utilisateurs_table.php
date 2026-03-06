<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('utilisateurs', function (Blueprint $table) {
            $table->string('localisation')->nullable()->after('telephone');
            $table->string('exploitation')->nullable()->after('localisation');
            $table->text('type_culture')->nullable()->after('exploitation');
        });
    }

    public function down(): void
    {
        Schema::table('utilisateurs', function (Blueprint $table) {
            $table->dropColumn(['localisation', 'exploitation', 'type_culture']);
        });
    }
};