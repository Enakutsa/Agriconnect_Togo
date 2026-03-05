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

/**
 * =============================================
 * ROUTES PUBLIQUES (sans authentification)
 * =============================================
 */

// Inscription (producteur = en_attente, autres = actif)
Route::post('/register', [AuthController::class, 'register']);

// Connexion avec email + mot de passe (génère et envoie OTP)
Route::post('/login', [AuthController::class, 'login']);

// Vérification OTP → retourne token Sanctum si valide
Route::post('/verify-otp', [AuthController::class, 'verifyOtp']);


/**
 * =============================================
 * ROUTES PROTÉGÉES PAR SANCTUM
 * =============================================
 */
Route::middleware('auth:sanctum')->group(function () {

    /**
     * --------------------------
     * PROFIL (tous les rôles)
     * --------------------------
     */

    // Voir son propre profil
    Route::get('/profil', function (Request $request) {
        return $request->user();
    });

    // Modifier son propre profil
    Route::put('/profil', [UtilisateurController::class, 'updateProfil']);

    // Changer son mot de passe
    Route::put('/profil/mot-de-passe', [UtilisateurController::class, 'changeMotDePasse']);

    // Déconnexion (révocation du token)
    Route::post('/logout', [UtilisateurController::class, 'logout']);


    /**
     * --------------------------
     * MESSAGERIE (tous les rôles)
     * --------------------------
     */

    // Liste des conversations
    Route::get('/messages', [MessageController::class, 'index']);

    // Envoyer un message
    Route::post('/messages', [MessageController::class, 'store']);

    // Historique d'une conversation avec un utilisateur
    Route::get('/messages/{userId}', [MessageController::class, 'conversation']);

    // Supprimer un message
    Route::delete('/messages/{id}', [MessageController::class, 'destroy']);


    /**
     * --------------------------
     * NOTIFICATIONS (tous les rôles)
     * --------------------------
     */

    // Liste des notifications
    Route::get('/notifications', [NotificationController::class, 'index']);

    // Marquer une notification comme lue
    Route::put('/notifications/{id}/lire', [NotificationController::class, 'markAsRead']);

    // Marquer toutes les notifications comme lues
    Route::put('/notifications/lire-tout', [NotificationController::class, 'markAllAsRead']);


    /**
     * =============================================
     * ROUTES ADMIN
     * =============================================
     */
    Route::middleware('role:administrateur')->group(function () {

        /**
         * Gestion des utilisateurs
         */

        // Liste de tous les utilisateurs
        Route::get('/utilisateurs', [UtilisateurController::class, 'index']);

        // Détails d'un utilisateur
        Route::get('/utilisateurs/{id}', [UtilisateurController::class, 'show']);

        // Modifier un utilisateur
        Route::put('/utilisateurs/{id}', [UtilisateurController::class, 'update']);

        // Supprimer un utilisateur (soft delete)
        Route::delete('/utilisateurs/{id}', [UtilisateurController::class, 'destroy']);

        // Restaurer un utilisateur supprimé
        Route::post('/utilisateurs/{id}/restaurer', [UtilisateurController::class, 'restore']);

        // Liste des utilisateurs supprimés
        Route::get('/utilisateurs-supprimes', [UtilisateurController::class, 'trashed']);

        // Activer un producteur (en_attente → actif)
        Route::post('/utilisateurs/{id}/activer-producteur', [UtilisateurController::class, 'activerProducteur']);

        // Activer un utilisateur
        Route::post('/utilisateurs/{id}/activer', [UtilisateurController::class, 'activer']);

        // Désactiver un utilisateur
        Route::post('/utilisateurs/{id}/desactiver', [UtilisateurController::class, 'desactiver']);

        // Changer le rôle d'un utilisateur (ex: consommateur → grossiste)
        Route::post('/utilisateurs/{id}/assign-role', [UtilisateurController::class, 'assignRole']);

        /**
         * Supervision des transactions
         */

        // Liste de toutes les transactions
        Route::get('/transactions', [TransactionController::class, 'index']);

        // Détails d'une transaction
        Route::get('/transactions/{id}', [TransactionController::class, 'show']);

        // Mettre à jour le statut d'une transaction
        Route::put('/transactions/{id}/statut', [TransactionController::class, 'updateStatut']);

        /**
         * Sécurité & journalisation
         */

        // Liste des logs d'authentification
        Route::get('/auth-logs', [AuthLogController::class, 'index']);

        // Logs d'un utilisateur spécifique
        Route::get('/auth-logs/{userId}', [AuthLogController::class, 'byUser']);

    });


    /**
     * =============================================
     * ROUTES PRODUCTEUR
     * =============================================
     */
    Route::middleware('role:producteur')->group(function () {

        /**
         * Gestion des produits
         */

        // Liste de ses propres produits
        Route::get('/mes-produits', [ProduitController::class, 'mesProduits']);

        // Créer un produit
        Route::post('/produits', [ProduitController::class, 'store']);

        // Modifier un produit
        Route::put('/produits/{id}', [ProduitController::class, 'update']);

        // Supprimer un produit
        Route::delete('/produits/{id}', [ProduitController::class, 'destroy']);

        // Mettre à jour le stock d'un produit
        Route::put('/produits/{id}/stock', [ProduitController::class, 'updateStock']);

        /**
         * Suivi des ventes
         */

        // Statistiques de ventes par produit
        Route::get('/produits/{id}/ventes', [ProduitController::class, 'suiviVentes']);

        /**
         * Gestion des commandes reçues
         */

        // Voir les commandes reçues sur ses produits
        Route::get('/mes-commandes', [CommandeController::class, 'commandesRecues']);

        // Valider une commande reçue (en_attente → validee)
        Route::post('/commandes/{id}/valider', [CommandeController::class, 'valider']);

        // Marquer une commande comme livrée (validee → livree)
        Route::post('/commandes/{id}/livrer', [CommandeController::class, 'livrer']);

    });


    /**
     * =============================================
     * ROUTES COMMUNES : CONSOMMATEUR + GROSSISTE
     * =============================================
     */
    Route::middleware('role:consommateur,grossiste')->group(function () {

        /**
         * Catalogue des produits
         */

        // Liste de tous les produits disponibles
        Route::get('/produits', [ProduitController::class, 'index']);

        // ✅ Rechercher un produit par nom, marché ou producteur
        // ⚠️ Doit être AVANT /produits/{id} pour éviter les conflits
        Route::get('/produits/rechercher', [ProduitController::class, 'rechercher']);

        // Détails d'un produit
        Route::get('/produits/{id}', [ProduitController::class, 'show']);

        /**
         * Gestion des commandes
         */

        // Passer une commande (sélection produit + quantité)
        Route::post('/commandes', [CommandeController::class, 'store']);

        // Historique de ses commandes
        Route::get('/mes-commandes', [CommandeController::class, 'mesCommandes']);

        // Détails d'une commande
        Route::get('/commandes/{id}', [CommandeController::class, 'show']);

        // Annuler une commande (seulement si statut = en_attente)
        Route::post('/commandes/{id}/annuler', [CommandeController::class, 'annuler']);

        /**
         * Transactions
         */

        // Ses propres transactions
        Route::get('/mes-transactions', [TransactionController::class, 'mesTransactions']);

    });

});