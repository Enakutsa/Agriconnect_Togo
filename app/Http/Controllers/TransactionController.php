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
     * ✅ Payer à la livraison — confirme la commande sans paiement en ligne
     */
    public function payerLivraison(Request $request, $commandeId)
    {
        $commande = Commande::with('produit')->findOrFail($commandeId);

        if ($commande->acheteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        if ($commande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Commande non payable (statut: ' . $commande->statut . ')'
            ], 400);
        }

        // Créer une transaction "paiement à la livraison"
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

        // Valider la commande directement
        $commande->update(['statut' => 'validee']);

        return response()->json([
            'message'     => 'Commande confirmée. Paiement à la livraison.',
            'transaction' => $transaction,
        ]);
    }

    /**
     * ✅ Préparer le paiement — retourne public_key + montant au frontend
     *    Le widget FedaPay JS crée la transaction directement (mode direct)
     */
    public function initierPaiement(Request $request, $commandeId)
    {
        $commande = Commande::with('produit.producteur', 'acheteur')->findOrFail($commandeId);

        if ($commande->acheteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        if ($commande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Commande non payable (statut: ' . $commande->statut . ')'
            ], 400);
        }

        // ✅ Conversion robuste du montant PostgreSQL
        $montantRaw = $commande->getRawOriginal('montant') ?? $commande->montant;
        $montantStr = preg_replace('/[^\d.]/', '', strval($montantRaw));
        $montant    = intval(round(floatval($montantStr)));

        // Fallback prix * quantite
        if ($montant <= 0 && $commande->produit) {
            $prix     = floatval(preg_replace('/[^\d.]/', '', strval($commande->produit->prix ?? 0)));
            $quantite = floatval($commande->quantite ?? 1);
            $montant  = intval(round($prix * $quantite));
        }

        if ($montant <= 0) {
            return response()->json([
                'message' => 'Montant invalide: "' . $montantRaw . '"'
            ], 400);
        }

        // Créer transaction locale en attente
        $transactionLocale = Transaction::where('commande_id', $commandeId)
            ->where('statut', 'en_attente')
            ->first();

        if (!$transactionLocale) {
            $transactionLocale = Transaction::create([
                'date_transaction' => now(),
                'montant'          => $montant,
                'type'             => 'paiement',
                'statut'           => 'en_attente',
                'commande_id'      => $commande->id,
                'acheteur_id'      => $commande->acheteur_id,
                'producteur_id'    => $commande->produit->producteur_id,
            ]);
        }

        // ✅ Retourner les infos au frontend — le widget JS gère la suite
        return response()->json([
            'montant'        => $montant,
            'description'    => 'Commande #' . $commande->id . ' - AgriConnect Togo',
            'transaction_id' => $transactionLocale->id,
            'public_key'     => (string) config('services.fedapay.public_key'),
            'customer'       => [
                'firstname' => $commande->acheteur->prenom ?? 'Client',
                'lastname'  => $commande->acheteur->nom    ?? 'AgriConnect',
                'email'     => $commande->acheteur->email  ?? '',
                'phone'     => preg_replace('/\D/', '', $commande->acheteur->telephone ?? '00000000'),
            ],
        ]);
    }

    /**
     * ✅ Confirmer après paiement réussi via widget JS
     */
    public function confirmerPaiement(Request $request, $commandeId)
    {
        $commande = Commande::with('produit')->findOrFail($commandeId);

        if ($commande->acheteur_id !== Auth::id()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $fedapayId = $request->input('fedapay_transaction_id');

        $transaction = Transaction::updateOrCreate(
            ['commande_id' => $commandeId, 'acheteur_id' => Auth::id()],
            [
                'date_transaction' => now(),
                'montant'          => $commande->montant,
                'type'             => 'paiement',
                'statut'           => 'validee',
                'fedapay_id'       => (string) $fedapayId,
                'producteur_id'    => $commande->produit->producteur_id,
            ]
        );

        $commande->update(['statut' => 'validee']);

        return response()->json([
            'message'     => 'Paiement confirmé',
            'transaction' => $transaction,
        ]);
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
                Commande::where('id', $transaction->commande_id)->update(['statut' => 'validee']);
                break;
            case 'transaction.canceled':
            case 'transaction.declined':
                $transaction->update(['statut' => 'echouee']);
                break;
            case 'transaction.refunded':
                $transaction->update(['statut' => 'remboursee']);
                Commande::where('id', $transaction->commande_id)->update(['statut' => 'annulee']);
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
            } catch (\Exception $e) {}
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
            'message'     => 'Statut mis à jour',
            'transaction' => $transaction,
        ]);
    }
}