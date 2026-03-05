<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Commande;
use App\Models\Produit;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\TransactionController; // ✅ Ajouté

class CommandeController extends Controller
{
    /**
     * Passer une commande
     * Accessible : consommateur, grossiste
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'produit_id' => 'required|exists:produits,id',
            'quantite'   => 'required|integer|min:1',
        ]);

        $produit = Produit::findOrFail($validated['produit_id']);

        // Vérifier stock disponible
        if ($produit->quantite < $validated['quantite']) {
            return response()->json([
                'message' => 'Stock insuffisant. Disponible : ' . $produit->quantite
            ], 400);
        }

        // Calcul du montant
        $montant = $produit->prix * $validated['quantite'];

        // Création commande
        $commande = Commande::create([
            'date_commande' => now(),
            'statut'        => 'en_attente',
            'montant'       => $montant,
            'quantite'      => $validated['quantite'],
            'acheteur_id'   => Auth::id(),
            'produit_id'    => $produit->id,
        ]);

        // Réduire le stock
        $produit->decrement('quantite', $validated['quantite']);

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'create_commande',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'  => 'Commande passée avec succès',
            'commande' => $commande->load('produit:id,nom,prix')
        ], 201);
    }

    /**
     * Historique des commandes de l'acheteur connecté
     * Accessible : consommateur, grossiste
     */
    public function mesCommandes()
    {
        $commandes = Commande::where('acheteur_id', Auth::id())
            ->with('produit:id,nom,prix,marche')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($commandes);
    }

    /**
     * Détails d'une commande
     * Accessible : consommateur, grossiste
     */
    public function show($id)
    {
        $commande = Commande::where('acheteur_id', Auth::id())
            ->with([
                'produit:id,nom,prix,marche',
                'produit.producteur:id,nom,prenom,email'
            ])
            ->findOrFail($id);

        return response()->json($commande);
    }

    /**
     * Annuler une commande (seulement si en_attente)
     * Accessible : consommateur, grossiste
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

        // Remettre le stock
        $commande->produit->increment('quantite', $commande->quantite);

        $commande->update(['statut' => 'annulee']);

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'annuler_commande',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'  => 'Commande annulée avec succès',
            'commande' => $commande
        ]);
    }

    /**
     * Commandes reçues par le producteur
     * Accessible : producteur
     */
    public function commandesRecues()
    {
        $commandes = Commande::whereHas('produit', function ($query) {
                $query->where('producteur_id', Auth::id());
            })
            ->with([
                'produit:id,nom,prix',
                'acheteur:id,nom,prenom,email'
            ])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($commandes);
    }

    /**
     * Valider une commande reçue
     * Accessible : producteur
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

        // ✅ Créer la transaction automatiquement après validation
        TransactionController::creerDepuisCommande($commande->load('produit'));

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'valider_commande',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'  => 'Commande validée avec succès',
            'commande' => $commande
        ]);
    }

    /**
     * Marquer une commande comme livrée
     * Accessible : producteur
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

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'livrer_commande',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'  => 'Commande marquée comme livrée',
            'commande' => $commande
        ]);
    }
}