<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RapportController;

// ✅ Route téléchargement rapport PDF
Route::middleware(['auth'])->group(function () {
    Route::get('/admin/rapport/pdf', [RapportController::class, 'genererRapport'])
        ->name('admin.rapport.pdf');
});

// ✅ Route principale React SPA — doit être en dernier
Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');