<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Transaction;
use App\Models\Commande;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Auth;

class TransactionController extends Controller
{
    /**
     * Liste de toutes les transactions (Admin uniquement)
     */
    public function index()
    {
        $transactions = Transaction::with([
            'commande',
            'acheteur:id,nom,prenom,email',
            'producteur:id,nom,prenom,email',
        ])
        ->orderBy('date_transaction', 'desc')
        ->get();

        return response()->json($transactions);
    }

    /**
     * Détails d'une transaction (Admin uniquement)
     */
    public function show($id)
    {
        $transaction = Transaction::with([
            'commande',
            'acheteur:id,nom,prenom,email',
            'producteur:id,nom,prenom,email',
        ])->findOrFail($id);

        return response()->json($transaction);
    }

    /**
     * Mes transactions (consommateur ou grossiste connecté)
     */
    public function mesTransactions()
    {
        $transactions = Transaction::where('acheteur_id', Auth::id())
            ->with([
                'commande',
                'producteur:id,nom,prenom,email',
            ])
            ->orderBy('date_transaction', 'desc')
            ->get();

        return response()->json($transactions);
    }

    /**
     * Créer une transaction automatiquement après validation commande
     * Appelée en interne depuis CommandeController
     */
    public static function creerDepuisCommande(Commande $commande)
    {
        return Transaction::create([
            'date_transaction' => now(),
            'montant'          => $commande->montant,
            'type'             => 'paiement',
            'statut'           => 'en_attente',
            'commande_id'      => $commande->id,
            'acheteur_id'      => $commande->acheteur_id,
            'producteur_id'    => $commande->produit->producteur_id,
        ]);
    }

    /**
     * Mettre à jour le statut d'une transaction (Admin)
     */
    public function updateStatut(Request $request, $id)
    {
        $request->validate([
            'statut' => 'required|in:en_attente,validee,echouee,remboursee',
        ]);

        $transaction = Transaction::findOrFail($id);
        $transaction->update(['statut' => $request->statut]);

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'update_transaction_statut',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'     => 'Statut de la transaction mis à jour',
            'transaction' => $transaction
        ]);
    }
}