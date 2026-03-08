<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Transaction;
use App\Models\Commande;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Auth;
use FedaPay\FedaPay;
use FedaPay\Transaction as FedaTransaction;

class TransactionController extends Controller
{
    private function setupFedaPay()
    {
        FedaPay::setApiKey(config('services.fedapay.secret_key'));
        FedaPay::setEnvironment(config('services.fedapay.env', 'sandbox'));
    }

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
            ->with([
                'commande',
                'producteur:id,nom,prenom,email',
            ])
            ->orderBy('date_transaction', 'desc')
            ->get();

        return response()->json($transactions);
    }

    /**
     * ✅ Initier un paiement FedaPay
     */
    public function initierPaiement(Request $request, $commandeId)
    {
        $commande = Commande::with('produit.producteur', 'acheteur')->findOrFail($commandeId);

        if ($commande->acheteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        if ($commande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Cette commande ne peut plus être payée (statut: ' . $commande->statut . ')'
            ], 400);
        }

        // Vérifier si transaction déjà existante
        $transactionExistante = Transaction::where('commande_id', $commandeId)
            ->where('statut', 'en_attente')
            ->first();

        if (!$transactionExistante) {
            $transactionExistante = Transaction::create([
                'date_transaction' => now(),
                'montant'          => $commande->montant,
                'type'             => 'paiement',
                'statut'           => 'en_attente',
                'commande_id'      => $commande->id,
                'acheteur_id'      => $commande->acheteur_id,
                'producteur_id'    => $commande->produit->producteur_id,
            ]);
        }

        try {
            $this->setupFedaPay();

            // ✅ Montant converti proprement en entier
            $montant     = (int) round((float) $commande->montant);
            $description = 'Paiement commande #' . $commande->id
                         . ' - ' . ($commande->produit->nom ?? 'Produit AgriConnect');

            $fedaTx = FedaTransaction::create([
                'description'  => $description,
                'amount'       => $montant,
                'currency'     => ['iso' => 'XOF'],
                'callback_url' => config('app.frontend_url', 'http://localhost:5173') . '/paiement/callback',
                'customer'     => [
                    'firstname' => $commande->acheteur->prenom ?? 'Client',
                    'lastname'  => $commande->acheteur->nom   ?? 'AgriConnect',
                    'email'     => $commande->acheteur->email,
                    'phone_number' => [
                        'number'  => $commande->acheteur->telephone ?? '00000000',
                        'country' => 'TG',
                    ],
                ],
            ]);

            $token = $fedaTx->generateToken();

            $transactionExistante->update([
                'fedapay_id' => $fedaTx->id,
            ]);

            return response()->json([
                'message'        => 'Transaction FedaPay créée',
                'token'          => $token->token,
                'transaction_id' => $transactionExistante->id,
                'public_key'     => config('services.fedapay.public_key'),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur FedaPay : ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * ✅ Webhook FedaPay
     */
    public function webhook(Request $request)
    {
        $payload   = $request->all();
        $eventType = $payload['name'] ?? null;
        $fedaId    = $payload['data']['transaction']['id'] ?? null;

        if (!$fedaId) {
            return response()->json(['message' => 'Payload invalide'], 400);
        }

        $transaction = Transaction::where('fedapay_id', $fedaId)->first();

        if (!$transaction) {
            return response()->json(['message' => 'Transaction introuvable'], 404);
        }

        switch ($eventType) {
            case 'transaction.approved':
                $transaction->update(['statut' => 'validee']);
                Commande::where('id', $transaction->commande_id)
                    ->update(['statut' => 'validee']);
                break;

            case 'transaction.canceled':
            case 'transaction.declined':
                $transaction->update(['statut' => 'echouee']);
                break;

            case 'transaction.refunded':
                $transaction->update(['statut' => 'remboursee']);
                Commande::where('id', $transaction->commande_id)
                    ->update(['statut' => 'annulee']);
                break;
        }

        return response()->json(['message' => 'Webhook traité'], 200);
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

        if ($transaction->statut === 'en_attente' && $transaction->fedapay_id) {
            try {
                $this->setupFedaPay();
                $fedaTx = FedaTransaction::retrieve($transaction->fedapay_id);

                if ($fedaTx->status === 'approved') {
                    $transaction->update(['statut' => 'validee']);
                    Commande::where('id', $commandeId)->update(['statut' => 'validee']);
                } elseif (in_array($fedaTx->status, ['canceled', 'declined'])) {
                    $transaction->update(['statut' => 'echouee']);
                }
            } catch (\Exception $e) {
                // On ignore, on retourne le statut actuel
            }
        }

        return response()->json([
            'statut'          => $transaction->statut,
            'commande_statut' => $transaction->commande->statut ?? null,
        ]);
    }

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
            'message'     => 'Statut de la transaction mis à jour',
            'transaction' => $transaction
        ]);
    }
}