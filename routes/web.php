<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RapportController;

// ✅ Route téléchargement rapport PDF (protégée par auth Filament)
Route::middleware(['auth', 'web'])->group(function () {
    Route::get('/admin/rapport/pdf', [RapportController::class, 'genererRapport'])
        ->name('admin.rapport.pdf');
});

Route::get('/', function () {
    return view('welcome');
});