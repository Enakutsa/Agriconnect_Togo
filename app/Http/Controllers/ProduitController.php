<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Produit;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class ProduitController extends Controller
{
    /**
     * Liste de tous les produits disponibles
     * Accessible : consommateur, grossiste, producteur
     */
    public function index()
    {
        $produits = Produit::with('producteur:id,nom,prenom,email')
            ->orderBy('date_publication', 'desc')
            ->get()
            ->map(function ($produit) {
                $produit->image_url = $produit->image ? asset('storage/' . $produit->image) : null;
                return $produit;
            });

        return response()->json($produits);
    }

    /**
     * Détails d'un produit
     * Accessible : tous
     */
    public function show($id)
    {
        $produit = Produit::with('producteur:id,nom,prenom,email')
            ->findOrFail($id);

        $produit->image_url = $produit->image ? asset('storage/' . $produit->image) : null;

        return response()->json($produit);
    }

    /**
     * Mes produits (producteur connecté)
     * Accessible : producteur
     */
    public function mesProduits()
    {
        $produits = Produit::where('producteur_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($produit) {
                $produit->image_url = $produit->image ? asset('storage/' . $produit->image) : null;
                return $produit;
            });

        return response()->json($produits);
    }

    /**
     * Créer un produit avec image
     * Accessible : producteur
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom'              => 'required|string|max:255',
            'prix'             => 'required|numeric|min:0',
            'quantite'         => 'required|integer|min:1',
            'marche'           => 'required|string|max:255',
            'date_publication' => 'nullable|date',
            'image'            => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        // ✅ Upload image
        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('produits', 'public');
        }

        $produit = Produit::create([
            'nom'              => $validated['nom'],
            'prix'             => $validated['prix'],
            'quantite'         => $validated['quantite'],
            'marche'           => $validated['marche'],
            'date_publication' => $validated['date_publication'] ?? now(),
            'image'            => $imagePath,
            'producteur_id'    => Auth::id(),
        ]);

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'create_produit',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Produit créé avec succès',
            'produit' => array_merge($produit->toArray(), [
                'image_url' => $imagePath ? asset('storage/' . $imagePath) : null
            ])
        ], 201);
    }

    /**
     * Modifier un produit avec image
     * Accessible : producteur (seulement ses propres produits)
     */
    public function update(Request $request, $id)
    {
        $produit = Produit::findOrFail($id);

        // Vérifier que le producteur est bien le propriétaire
        if ($produit->producteur_id !== Auth::id()) {
            return response()->json([
                'message' => 'Vous n\'êtes pas autorisé à modifier ce produit'
            ], 403);
        }

        $validated = $request->validate([
            'nom'              => 'sometimes|string|max:255',
            'prix'             => 'sometimes|numeric|min:0',
            'quantite'         => 'sometimes|integer|min:0',
            'marche'           => 'sometimes|string|max:255',
            'date_publication' => 'sometimes|date',
            'image'            => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        // ✅ Upload nouvelle image et supprimer l'ancienne
        if ($request->hasFile('image')) {
            if ($produit->image) {
                Storage::disk('public')->delete($produit->image);
            }
            $validated['image'] = $request->file('image')->store('produits', 'public');
        }

        $produit->update($validated);

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'update_produit',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Produit mis à jour avec succès',
            'produit' => array_merge($produit->toArray(), [
                'image_url' => $produit->image ? asset('storage/' . $produit->image) : null
            ])
        ]);
    }

    /**
     * Mettre à jour le stock d'un produit
     * Accessible : producteur
     */
    public function updateStock(Request $request, $id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json([
                'message' => 'Vous n\'êtes pas autorisé à modifier ce produit'
            ], 403);
        }

        $validated = $request->validate([
            'quantite' => 'required|integer|min:0',
        ]);

        $produit->update(['quantite' => $validated['quantite']]);

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'update_stock',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Stock mis à jour avec succès',
            'produit' => $produit
        ]);
    }

    /**
     * Supprimer un produit
     * Accessible : producteur (seulement ses propres produits)
     */
    public function destroy(Request $request, $id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json([
                'message' => 'Vous n\'êtes pas autorisé à supprimer ce produit'
            ], 403);
        }

        // ✅ Supprimer l'image du storage
        if ($produit->image) {
            Storage::disk('public')->delete($produit->image);
        }

        $produit->delete();

        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'delete_produit',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Produit supprimé avec succès'
        ]);
    }

    /**
     * Suivi des ventes par produit
     * Accessible : producteur
     */
    public function suiviVentes($id)
    {
        $produit = Produit::with([
            'commandes' => function ($query) {
                $query->where('statut', 'livree')
                      ->with('acheteur:id,nom,prenom,email');
            }
        ])->findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json([
                'message' => 'Accès refusé'
            ], 403);
        }

        $totalVentes   = $produit->commandes->count();
        $totalQuantite = $produit->commandes->sum('quantite');
        $totalRevenu   = $produit->commandes->sum(function ($commande) use ($produit) {
            return $commande->quantite * $produit->prix;
        });

        return response()->json([
            'produit'        => $produit->nom,
            'image_url'      => $produit->image ? asset('storage/' . $produit->image) : null,
            'total_ventes'   => $totalVentes,
            'total_quantite' => $totalQuantite,
            'total_revenu'   => number_format($totalRevenu, 0, ',', ' ') . ' FCFA',
            'commandes'      => $produit->commandes
        ]);
    }

    /**
     * Rechercher un produit par nom, marché ou producteur
     * Accessible : consommateur, grossiste
     */
    public function rechercher(Request $request)
    {
        $request->validate([
            'q' => 'required|string|min:2',
        ]);

        $query = $request->input('q');

        $produits = Produit::with('producteur:id,nom,prenom')
            ->where(function ($q) use ($query) {
                $q->where('nom', 'ilike', '%' . $query . '%')
                  ->orWhere('marche', 'ilike', '%' . $query . '%')
                  ->orWhereHas('producteur', function ($q) use ($query) {
                      $q->where('nom', 'ilike', '%' . $query . '%');
                  });
            })
            ->where('quantite', '>', 0)
            ->orderBy('date_publication', 'desc')
            ->get()
            ->map(function ($produit) {
                $produit->image_url = $produit->image ? asset('storage/' . $produit->image) : null;
                return $produit;
            });

        if ($produits->isEmpty()) {
            return response()->json([
                'message' => 'Aucun produit trouvé pour : ' . $query
            ], 404);
        }

        return response()->json([
            'message'  => count($produits) . ' produit(s) trouvé(s)',
            'produits' => $produits
        ]);
    }
}