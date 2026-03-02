<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use App\Http\Controllers\UtilisateurController;

/**
 * Routes publiques (sans authentification)
 */
Route::post('/register', [AuthController::class, 'register']); // Inscription (producteur = en_attente, autres = actif)
Route::post('/login', [AuthController::class, 'login']);       // Connexion avec mot de passe (envoi OTP)
Route::post('/verify-otp', [AuthController::class, 'verifyOtp']); // Vérification OTP + redirection selon rôle/statut

/**
 * Route protégée par Sanctum : profil utilisateur connecté
 */
Route::middleware('auth:sanctum')->get('/profil', function (Request $request) {
    return $request->user(); // Retourne les infos de l’utilisateur connecté
});

/**
 * Routes protégées par Sanctum : gestion des utilisateurs
 * Accessible uniquement après authentification
 */
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/utilisateurs', [UtilisateurController::class, 'index']); // Liste des utilisateurs
    Route::get('/utilisateurs/{id}', [UtilisateurController::class, 'show']); // Détails d’un utilisateur

    Route::post('/utilisateurs/{id}/assign-role', [UtilisateurController::class, 'assignRole']); // Attribuer un rôle
    Route::post('/utilisateurs/{id}/remove-role', [UtilisateurController::class, 'removeRole']); // Retirer un rôle

    Route::post('/utilisateurs/{id}/activer-producteur', [UtilisateurController::class, 'activerProducteur']); 
    // Activation d’un producteur par l’admin (statut passe de en_attente → actif)

    Route::get('/utilisateurs/{id}/has-role/{role}', [UtilisateurController::class, 'hasRole']); 
    // Vérifier si un utilisateur possède un rôle donné
});
