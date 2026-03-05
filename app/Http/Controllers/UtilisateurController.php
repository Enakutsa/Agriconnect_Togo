<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Utilisateur;

class UtilisateurController extends Controller
{
    /**
     * Liste des utilisateurs
     */
    public function index()
    {
        return response()->json(Utilisateur::all());
    }

    /**
     * Afficher un utilisateur
     */
    public function show($id)
    {
        $user = Utilisateur::findOrFail($id);
        return response()->json($user);
    }

    /**
     * Attribuer un rôle à un utilisateur
     */
    public function assignRole(Request $request, $id)
    {
        $request->validate([
            'role' => 'required|in:consommateur,grossiste,producteur,administrateur'
        ]);

        $user = Utilisateur::findOrFail($id);
        $user->update(['role' => $request->role]); // ✅ Colonne directe

        return response()->json([
            'message'     => "Rôle '{$request->role}' attribué à l'utilisateur",
            'utilisateur' => $user
        ]);
    }

    /**
     * Activer un producteur (par admin uniquement)
     */
    public function activerProducteur($id)
    {
        $user = Utilisateur::findOrFail($id);

        if ($user->role !== 'producteur') {
            return response()->json([
                'message' => 'Cet utilisateur n\'est pas un producteur'
            ], 400);
        }

        if ($user->statut === 'actif') {
            return response()->json([
                'message' => 'Ce producteur est déjà actif'
            ], 400);
        }

        $user->update(['statut' => 'actif']);

        return response()->json([
            'message'     => 'Compte producteur activé avec succès',
            'utilisateur' => $user
        ]);
    }

    /**
     * Désactiver un utilisateur
     */
    public function desactiver($id)
    {
        $user = Utilisateur::findOrFail($id);
        $user->update(['statut' => 'inactif']);

        return response()->json([
            'message'     => 'Utilisateur désactivé',
            'utilisateur' => $user
        ]);
    }

    /**
     * Supprimer un utilisateur (soft delete)
     */
    public function destroy($id)
    {
        $user = Utilisateur::findOrFail($id);
        $user->delete();

        return response()->json([
            'message' => 'Utilisateur supprimé avec succès'
        ]);
    }

    /**
     * Restaurer un utilisateur supprimé
     */
    public function restore($id)
    {
        $user = Utilisateur::withTrashed()->findOrFail($id);
        $user->restore();

        return response()->json([
            'message'     => 'Utilisateur restauré avec succès',
            'utilisateur' => $user
        ]);
    }

    /**
     * Liste des utilisateurs supprimés
     */
    public function trashed()
    {
        return response()->json(Utilisateur::onlyTrashed()->get());
    }
}