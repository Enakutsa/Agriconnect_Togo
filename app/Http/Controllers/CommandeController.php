<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Commande;
use App\Models\Produit;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\TransactionController;

class CommandeController extends Controller
{
    /**
     * Passer une commande
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'produit_id' => 'required|exists:produits,id',
            'quantite'   => 'required|numeric|min:0.5',
        ]);

        $produit = Produit::findOrFail($validated['produit_id']);

        if ($produit->quantite < $validated['quantite']) {
            return response()->json([
                'message' => 'Stock insuffisant. Disponible : ' . $produit->quantite
            ], 400);
        }

        $montant = $produit->prix * $validated['quantite'];

        $commande = Commande::create([
            'date_commande' => now(),
            'statut'        => 'en_attente',
            'montant'       => $montant,
            'quantite'      => $validated['quantite'],
            'acheteur_id'   => Auth::id(),
            'produit_id'    => $produit->id,
        ]);

        $produit->decrement('quantite', $validated['quantite']);

        $this->logAction($request, 'create_commande');

        return response()->json([
            'message'  => 'Commande passée avec succès',
            'commande' => $commande->load('produit:id,nom,prix')
        ], 201);
    }

    /**
     * Historique des commandes de l'acheteur connecté
     */
    public function mesCommandes()
    {
        $commandes = Commande::where('acheteur_id', Auth::id())
            ->with([
                'produit' => function ($q) {
                    $q->with('producteur:id,nom,prenom,telephone');
                },
                'transactions' // ✅ charger les transactions
            ])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($c) {
                if ($c->produit) {
                    $c->produit->image_url = $c->produit->image
                        ? asset('storage/' . $c->produit->image)
                        : null;
                }
                // ✅ Ajouter le mode de paiement pour le frontend
                $transaction = $c->transactions->first();
                $c->mode_paiement = $transaction ? $transaction->type : null;
                return $c;
            });

        return response()->json($commandes);
    }

    /**
     * Détails d'une commande
     */
    public function show($id)
    {
        $commande = Commande::where('acheteur_id', Auth::id())
            ->with([
                'produit' => function ($q) {
                    $q->with('producteur:id,nom,prenom,email,telephone');
                }
            ])
            ->findOrFail($id);

        if ($commande->produit) {
            $commande->produit->image_url = $commande->produit->image
                ? asset('storage/' . $commande->produit->image)
                : null;
        }

        return response()->json($commande);
    }

    /**
     * Annuler une commande (seulement si en_attente)
     */
    public function annuler(Request $request, $id)
    {
        $commande = Commande::where('acheteur_id', Auth::id())
            ->findOrFail($id);

        if ($commande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Impossible d\'annuler une commande ' . $commande->statut
            ], 400);
        }

        $commande->produit->increment('quantite', $commande->quantite);
        $commande->update(['statut' => 'annulee']);

        $this->logAction($request, 'annuler_commande');

        return response()->json([
            'message'  => 'Commande annulée avec succès',
            'commande' => $commande
        ]);
    }

    /**
     * Supprimer une commande (seulement si annulee ou livree)
     */
    public function supprimer(Request $request, $id)
    {
        $commande = Commande::where('acheteur_id', Auth::id())
            ->findOrFail($id);

        if (!in_array($commande->statut, ['annulee', 'livree'])) {
            return response()->json([
                'message' => 'Vous ne pouvez supprimer qu\'une commande annulée ou livrée.'
            ], 400);
        }

        $commande->delete();

        $this->logAction($request, 'supprimer_commande');

        return response()->json([
            'message' => 'Commande supprimée avec succès'
        ]);
    }

    /**
     * Commandes reçues par le producteur
     * ✅ makeVisible('role') pour forcer l'affichage du role dans le JSON
     */
    public function commandesRecues(Request $request)
    {
        $commandes = Commande::with([
            'produit',
            'acheteur'   // ✅ on charge tout l'acheteur sans restriction de colonnes
        ])
        ->whereHas('produit', function ($q) use ($request) {
            $q->where('producteur_id', $request->user()->id);
        })
        ->orderBy('created_at', 'desc')
        ->get();

        $commandes->each(function ($c) {
            // ✅ image produit
            if ($c->produit && $c->produit->image) {
                $c->produit->image_url = asset('storage/' . $c->produit->image);
            }

            // ✅ forcer role visible même s'il est dans $hidden
            if ($c->acheteur) {
                $c->acheteur->makeVisible(['role', 'nom', 'prenom', 'email', 'telephone']);
            }
        });

        return response()->json($commandes);
    }

    /**
     * Valider une commande reçue
     */
    public function valider(Request $request, $id)
    {
        $commande = Commande::whereHas('produit', function ($query) {
                $query->where('producteur_id', Auth::id());
            })
            ->findOrFail($id);

        if ($commande->statut !== 'en_attente') {
            return response()->json([
                'message' => 'Cette commande ne peut pas être validée (statut : ' . $commande->statut . ')'
            ], 400);
        }

        $commande->update(['statut' => 'validee']);

        // ✅ Mettre à jour la transaction existante (créée par payerLivraison)
        // ou en créer une nouvelle si elle n'existe pas
        $transactionExistante = \App\Models\Transaction::where('commande_id', $commande->id)
            ->first();

        if ($transactionExistante) {
            // ✅ Mettre à jour la transaction existante à "validee"
            $transactionExistante->update(['statut' => 'validee']);
        } else {
            // ✅ Créer une nouvelle transaction si elle n'existe pas encore
            TransactionController::creerDepuisCommande($commande->load('produit'));
        }

        $this->logAction($request, 'valider_commande');

        return response()->json([
            'message'  => 'Commande validée avec succès',
            'commande' => $commande
        ]);
    }

    /**
     * Marquer comme livrée
     */
    public function livrer(Request $request, $id)
    {
        $commande = Commande::whereHas('produit', function ($query) {
                $query->where('producteur_id', Auth::id());
            })
            ->findOrFail($id);

        if ($commande->statut !== 'validee') {
            return response()->json([
                'message' => 'La commande doit être validée avant d\'être livrée'
            ], 400);
        }

        $commande->update(['statut' => 'livree']);

        $this->logAction($request, 'livrer_commande');

        return response()->json([
            'message'  => 'Commande marquée comme livrée',
            'commande' => $commande
        ]);
    }

    // ─── Helper ────────────────────────────────────────────────────────────────
    private function logAction(Request $request, string $action): void
    {
        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => $action,
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);
    }
}