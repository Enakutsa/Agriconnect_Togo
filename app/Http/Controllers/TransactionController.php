<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Transaction;
use App\Models\Commande;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Auth;

class TransactionController extends Controller
{
    public function index()
    {
        $transactions = Transaction::with([
            'commande',
            'acheteur:id,nom,prenom,email',
            'producteur:id,nom,prenom,email',
        ])->orderBy('date_transaction', 'desc')->get();

        return response()->json($transactions);
    }

    public function show($id)
    {
        $transaction = Transaction::with([
            'commande',
            'acheteur:id,nom,prenom,email',
            'producteur:id,nom,prenom,email',
        ])->findOrFail($id);

        return response()->json($transaction);
    }

    public function mesTransactions()
    {
        $transactions = Transaction::where('acheteur_id', Auth::id())
            ->with(['commande', 'producteur:id,nom,prenom,email'])
            ->orderBy('date_transaction', 'desc')
            ->get();

        return response()->json($transactions);
    }

    /**
     * ✅ Payer à la livraison
     * La commande reste EN ATTENTE — c'est le producteur qui valide
     */
    public function payerLivraison(Request $request, $commandeId)
    {
        $commande = Commande::with('produit')->findOrFail($commandeId);

        if ($commande->acheteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        if ($commande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Cette commande ne peut pas être modifiée (statut: ' . $commande->statut . ')'
            ], 400);
        }

        // ✅ Enregistrer la transaction de type livraison
        $transaction = Transaction::updateOrCreate(
            ['commande_id' => $commandeId, 'acheteur_id' => Auth::id()],
            [
                'date_transaction' => now(),
                'montant'          => $commande->montant,
                'type'             => 'livraison',
                'statut'           => 'en_attente',
                'producteur_id'    => $commande->produit->producteur_id,
            ]
        );

        // ✅ La commande reste EN ATTENTE pour que le producteur puisse la valider
        // On NE change PAS le statut de la commande ici

        return response()->json([
            'message'     => 'Commande enregistrée. En attente de validation par le producteur.',
            'transaction' => $transaction,
        ]);
    }

    /**
     * ✅ Vérifier statut paiement
     */
    public function verifierPaiement($commandeId)
    {
        $transaction = Transaction::where('commande_id', $commandeId)
            ->where('acheteur_id', Auth::id())
            ->latest()
            ->first();

        if (!$transaction) {
            return response()->json(['message' => 'Aucune transaction trouvée'], 404);
        }

        return response()->json([
            'statut'          => $transaction->statut,
            'commande_statut' => $transaction->commande->statut ?? null,
        ]);
    }

    /**
     * ✅ Créer transaction depuis commande (appelé par CommandeController)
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
            'message'     => 'Statut mis à jour',
            'transaction' => $transaction,
        ]);
    }
}