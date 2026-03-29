<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UtilisateurController;
use App\Http\Controllers\ProduitController;
use App\Http\Controllers\CommandeController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\AuthLogController;
use App\Http\Controllers\PasswordResetController;

// =============================================
// ROUTES PUBLIQUES
// =============================================

// ✅ Stats publiques pour la page d'accueil
Route::get('/stats-publiques', function () {
    $producteurs  = \App\Models\Utilisateur::where('role', 'producteur')->where('statut', 'actif')->count();
    $transactions = \App\Models\Transaction::where('statut', 'validee')->count();
    return response()->json([
        'producteurs'  => $producteurs,
        'transactions' => $transactions,
    ]);
});

Route::post('/register',   [AuthController::class, 'register']);
Route::post('/login',      [AuthController::class, 'login']);
Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);

Route::post('/forgot-password', [PasswordResetController::class, 'sendResetLink']);
Route::post('/reset-password',  [PasswordResetController::class, 'resetPassword']);

Route::get('/produits',            [ProduitController::class, 'index']);
Route::get('/produits/rechercher', [ProduitController::class, 'rechercher']);
Route::get('/produits/{id}',       [ProduitController::class, 'show']);


// =============================================
// ROUTES PROTÉGÉES PAR SANCTUM
// =============================================
Route::middleware('auth:sanctum')->group(function () {

    // PROFIL
    Route::get('/profil', function (Request $request) {
        return $request->user();
    });
    Route::put('/profil',              [UtilisateurController::class, 'updateProfil']);
    Route::put('/profil/mot-de-passe', [UtilisateurController::class, 'changeMotDePasse']);
    Route::post('/logout',             [UtilisateurController::class, 'logout']);

    // MESSAGERIE
    Route::get('/messages',             [MessageController::class, 'index']);
    Route::post('/messages',            [MessageController::class, 'store']);
    Route::get('/messages/non-lus',     [MessageController::class, 'nonLus']);
    Route::get('/messages/{userId}',    [MessageController::class, 'conversation']);
    Route::delete('/messages/{id}',     [MessageController::class, 'destroy']);

    // NOTIFICATIONS
    Route::get('/notifications',           [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/lire', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/lire-tout', [NotificationController::class, 'markAllAsRead']);

    // PAIEMENT — livraison uniquement
    Route::post('/paiement/livraison/{commande_id}', [TransactionController::class, 'payerLivraison']);
    Route::get('/paiement/verifier/{commande_id}',   [TransactionController::class, 'verifierPaiement']);


    // =============================================
    // ADMIN
    // =============================================
    Route::middleware('role:administrateur')->group(function () {
        Route::get('/utilisateurs',                          [UtilisateurController::class, 'index']);
        Route::get('/utilisateurs/{id}',                     [UtilisateurController::class, 'show']);
        Route::put('/utilisateurs/{id}',                     [UtilisateurController::class, 'update']);
        Route::delete('/utilisateurs/{id}',                  [UtilisateurController::class, 'destroy']);
        Route::post('/utilisateurs/{id}/restaurer',          [UtilisateurController::class, 'restore']);
        Route::get('/utilisateurs-supprimes',                [UtilisateurController::class, 'trashed']);
        Route::post('/utilisateurs/{id}/activer-producteur', [UtilisateurController::class, 'activerProducteur']);
        Route::post('/utilisateurs/{id}/activer',            [UtilisateurController::class, 'activer']);
        Route::post('/utilisateurs/{id}/desactiver',         [UtilisateurController::class, 'desactiver']);
        Route::post('/utilisateurs/{id}/assign-role',        [UtilisateurController::class, 'assignRole']);
        Route::get('/transactions',                          [TransactionController::class, 'index']);
        Route::get('/transactions/{id}',                     [TransactionController::class, 'show']);
        Route::put('/transactions/{id}/statut',              [TransactionController::class, 'updateStatut']);
        Route::get('/auth-logs',                             [AuthLogController::class, 'index']);
        Route::get('/auth-logs/{userId}',                    [AuthLogController::class, 'byUser']);
    });


    // =============================================
    // PRODUCTEUR
    // =============================================
    Route::middleware('role:producteur')->group(function () {
        Route::get('/mes-produits',                          [ProduitController::class, 'mesProduits']);
        Route::post('/produits',                             [ProduitController::class, 'store']);
        Route::post('/produits/{id}',                        [ProduitController::class, 'update']);
        Route::delete('/produits/{id}',                      [ProduitController::class, 'destroy']);
        Route::patch('/produits/{id}/stock',                 [ProduitController::class, 'updateStock']);
        Route::get('/produits/{id}/ventes',                  [ProduitController::class, 'suiviVentes']);
        Route::get('/commandes-recues',                      [CommandeController::class, 'commandesRecues']);
        Route::patch('/commandes/{id}/valider',              [CommandeController::class, 'valider']);
        Route::patch('/commandes/{id}/livrer',               [CommandeController::class, 'livrer']);

        // ✅ NOUVEAU — Gestion des mouvements de stock
        Route::post('/produits/{id}/mouvement-stock',        [ProduitController::class, 'mouvementStock']);
        Route::get('/produits/{id}/historique-stock',        [ProduitController::class, 'historiqueStock']);
        Route::get('/mes-mouvements-stock',                  [ProduitController::class, 'tousLesMovements']);
    });


    // =============================================
    // CONSOMMATEUR + GROSSISTE
    // =============================================
    Route::middleware('role:consommateur,grossiste')->group(function () {
        Route::post('/commandes',               [CommandeController::class, 'store']);
        Route::get('/mes-commandes',            [CommandeController::class, 'mesCommandes']);
        Route::get('/commandes/{id}',           [CommandeController::class, 'show']);
        Route::patch('/commandes/{id}/annuler', [CommandeController::class, 'annuler']);
        Route::delete('/commandes/{id}',        [CommandeController::class, 'supprimer']);
        Route::get('/mes-transactions',         [TransactionController::class, 'mesTransactions']);
    });

});