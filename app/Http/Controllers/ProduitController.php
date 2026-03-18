<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Produit;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class ProduitController extends Controller
{
    public function index()
    {
        $produits = Produit::with('producteur:id,nom,prenom,email,telephone,localisation')
            ->orderBy('date_publication', 'desc')
            ->get()
            ->map(fn($p) => $this->appendImageUrl($p));

        return response()->json($produits);
    }

    public function show($id)
    {
        $produit = Produit::with('producteur:id,nom,prenom,email,telephone,localisation')
            ->findOrFail($id);

        return response()->json($this->appendImageUrl($produit));
    }

    public function mesProduits()
    {
        $produits = Produit::where('producteur_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($p) => $this->appendImageUrl($p));

        return response()->json($produits);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom'              => 'required|string|max:255',
            'categorie'        => 'nullable|string|in:céréales,légumes,fruits,tubercules,légumineuses',
            'unite'            => 'nullable|string|in:kg,litre,panier,sac,tas',
            'description'      => 'nullable|string|max:2000',
            'prix'             => 'required|numeric|min:0',
            'quantite'         => 'required|numeric|min:0.5',
            'marche'           => 'required|string|max:255',
            'date_publication' => 'nullable|date',
            'image'            => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('produits', 'public');
        }

        $produit = Produit::create([
            'nom'              => $validated['nom'],
            'categorie'        => $validated['categorie']   ?? null,
            'unite'            => $validated['unite']       ?? 'kg',
            'description'      => $validated['description'] ?? null,
            'prix'             => $validated['prix'],
            'quantite'         => $validated['quantite'],
            'marche'           => $validated['marche'],
            'statut'           => 'disponible',
            'date_publication' => $validated['date_publication'] ?? now(),
            'image'            => $imagePath,
            'producteur_id'    => Auth::id(),
        ]);

        $this->logAction($request, 'create_produit');

        return response()->json([
            'message' => 'Produit créé avec succès',
            'produit' => $this->appendImageUrl($produit)
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        $validated = $request->validate([
            'nom'              => 'sometimes|string|max:255',
            'categorie'        => 'sometimes|nullable|string|in:céréales,légumes,fruits,tubercules,légumineuses',
            'description'      => 'sometimes|nullable|string|max:2000',
            'prix'             => 'sometimes|numeric|min:0',
            'quantite'         => 'sometimes|integer|min:0',
            'marche'           => 'sometimes|string|max:255',
            'statut'           => 'sometimes|in:disponible,epuise,suspendu',
            'date_publication' => 'sometimes|date',
            'image'            => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {
            if ($produit->image) {
                Storage::disk('public')->delete($produit->image);
            }
            $validated['image'] = $request->file('image')->store('produits', 'public');
        }

        $produit->update($validated);

        $this->logAction($request, 'update_produit');

        return response()->json([
            'message' => 'Produit mis à jour avec succès',
            'produit' => $this->appendImageUrl($produit->fresh())
        ]);
    }

    public function updateStock(Request $request, $id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        $validated = $request->validate([
            'quantite' => 'required|integer|min:0',
        ]);

        $produit->update([
            'quantite' => $validated['quantite'],
            'statut'   => $validated['quantite'] > 0 ? 'disponible' : 'epuise',
        ]);

        $this->logAction($request, 'update_stock');

        return response()->json([
            'message' => 'Stock mis à jour avec succès',
            'produit' => $this->appendImageUrl($produit->fresh())
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        if ($produit->image) {
            Storage::disk('public')->delete($produit->image);
        }

        $produit->delete();

        $this->logAction($request, 'delete_produit');

        return response()->json(['message' => 'Produit supprimé avec succès']);
    }

    public function suiviVentes($id)
    {
        $produit = Produit::with([
            'commandes' => fn($q) => $q->where('statut', 'livree')
                                       ->with('acheteur:id,nom,prenom,email')
        ])->findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        return response()->json([
            'produit'        => $produit->nom,
            'categorie'      => $produit->categorie,
            'image_url'      => $produit->image ? asset('storage/' . $produit->image) : null,
            'total_ventes'   => $produit->commandes->count(),
            'total_quantite' => $produit->commandes->sum('quantite'),
            'total_revenu'   => number_format(
                $produit->commandes->sum(fn($c) => $c->quantite * $produit->prix),
                0, ',', ' '
            ) . ' FCFA',
            'commandes'      => $produit->commandes,
        ]);
    }

    /**
     * ✅ CORRIGÉ — retourne toujours 200, jamais 404
     */
    public function rechercher(Request $request)
    {
        $request->validate(['q' => 'required|string|min:2']);

        $query = $request->input('q');

        $produits = Produit::with('producteur:id,nom,prenom')
            ->where(function ($q) use ($query) {
                $q->where('nom',       'like', '%' . $query . '%')
                  ->orWhere('marche',    'like', '%' . $query . '%')
                  ->orWhere('categorie', 'like', '%' . $query . '%')
                  ->orWhereHas('producteur', fn($q) =>
                      $q->where('nom', 'like', '%' . $query . '%')
                  );
            })
            ->where('quantite', '>', 0)
            ->where('statut', 'disponible')
            ->orderBy('date_publication', 'desc')
            ->get()
            ->map(fn($p) => $this->appendImageUrl($p));

        // ✅ Toujours 200 — tableau vide si aucun résultat
        return response()->json($produits);
    }

    private function appendImageUrl(Produit $produit): Produit
    {
        $produit->image_url = $produit->image
            ? asset('storage/' . $produit->image)
            : null;
        return $produit;
    }

    private function logAction(Request $request, string $action): void
    {
        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => $action,
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);
    }

    /**
     * ✅ Mouvement de stock — entrée ou sortie
     * Ajouter cette méthode dans ProduitController.php
     * après la méthode updateStock()
     */
    public function mouvementStock(Request $request, $id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        $validated = $request->validate([
            'type'        => 'required|in:entree,sortie',
            'quantite'    => 'required|numeric|min:0.5',
            'motif'       => 'required|string|max:255',
            'cout_unitaire' => 'nullable|numeric|min:0',
        ]);

        $quantiteActuelle = floatval($produit->quantite);
        $quantiteMouvement = floatval($validated['quantite']);

        // ✅ Vérifier stock suffisant pour une sortie
        if ($validated['type'] === 'sortie' && $quantiteMouvement > $quantiteActuelle) {
            return response()->json([
                'message' => 'Stock insuffisant. Disponible : ' . $quantiteActuelle . ' ' . ($produit->unite ?? 'kg')
            ], 400);
        }

        // ✅ Calculer nouveau stock
        if ($validated['type'] === 'entree') {
            $nouveauStock = $quantiteActuelle + $quantiteMouvement;
        } else {
            $nouveauStock = $quantiteActuelle - $quantiteMouvement;
        }

        // ✅ Calculer coût total du mouvement
        $coutTotal = $validated['cout_unitaire']
            ? floatval($validated['cout_unitaire']) * $quantiteMouvement
            : null;

        // ✅ Mettre à jour le stock
        $produit->update([
            'quantite' => $nouveauStock,
            'statut'   => $nouveauStock > 0 ? 'disponible' : 'epuise',
        ]);

        // ✅ Enregistrer le mouvement dans AuthLog pour traçabilité
        AuthLog::create([
            'utilisateur_id' => Auth::id(),
            'action'         => 'mouvement_stock_' . $validated['type'],
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'          => $validated['type'] === 'entree'
                ? 'Entrée de stock enregistrée avec succès'
                : 'Sortie de stock enregistrée avec succès',
            'stock_avant'      => $quantiteActuelle,
            'stock_apres'      => $nouveauStock,
            'quantite_mouvement' => $quantiteMouvement,
            'type'             => $validated['type'],
            'motif'            => $validated['motif'],
            'cout_total'       => $coutTotal,
            'unite'            => $produit->unite ?? 'kg',
            'produit'          => $this->appendImageUrl($produit->fresh()),
        ]);
    }

    /**
     * ✅ Historique des mouvements de stock d'un produit
     * (basé sur les AuthLogs filtrés)
     */
    public function historiqueStock($id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->producteur_id !== Auth::id()) {
            return response()->json(['message' => 'Action non autorisée'], 403);
        }

        $logs = AuthLog::where('utilisateur_id', Auth::id())
            ->whereIn('action', ['mouvement_stock_entree', 'mouvement_stock_sortie'])
            ->orderBy('created_at', 'desc')
            ->take(50)
            ->get();

        return response()->json([
            'produit' => $this->appendImageUrl($produit),
            'logs'    => $logs,
        ]);
    }
}