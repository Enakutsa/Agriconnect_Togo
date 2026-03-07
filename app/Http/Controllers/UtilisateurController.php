<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\Utilisateur;

class UtilisateurController extends Controller
{
    /**
     * Liste des utilisateurs (admin)
     */
    public function index()
    {
        return response()->json(Utilisateur::all());
    }

    /**
     * Afficher un utilisateur (admin)
     */
    public function show($id)
    {
        $user = Utilisateur::findOrFail($id);
        return response()->json($user);
    }

    /**
     * ✅ Mettre à jour le profil (utilisateur connecté)
     */
    public function updateProfil(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'nom'          => 'sometimes|string|max:255',
            'prenom'       => 'sometimes|string|max:255',
            'telephone'    => 'sometimes|string|max:20',
            'localisation' => 'sometimes|string|max:255',
        ]);

        $user->update($validated);

        return response()->json([
            'message'      => 'Profil mis à jour avec succès',
            'utilisateur'  => $user->fresh(),
        ]);
    }

    /**
     * ✅ Changer le mot de passe (utilisateur connecté)
     */
    public function changeMotDePasse(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'ancien_mot_de_passe'  => 'required|string',
            'mot_de_passe'         => 'required|string|min:6|confirmed',
        ], [
            'mot_de_passe.confirmed' => 'Les mots de passe ne correspondent pas.',
            'mot_de_passe.min'       => 'Le mot de passe doit contenir au moins 6 caractères.',
        ]);

        // ✅ Vérifier l'ancien mot de passe
        if (!Hash::check($request->ancien_mot_de_passe, $user->mot_de_passe)) {
            return response()->json([
                'message' => 'L\'ancien mot de passe est incorrect.'
            ], 400);
        }

        $user->update([
            'mot_de_passe' => Hash::make($request->mot_de_passe),
        ]);

        return response()->json([
            'message' => 'Mot de passe modifié avec succès.',
        ]);
    }

    /**
     * ✅ Déconnexion (utilisateur connecté)
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie.'
        ]);
    }

    /**
     * Attribuer un rôle (admin)
     */
    public function assignRole(Request $request, $id)
    {
        $request->validate([
            'role' => 'required|in:consommateur,grossiste,producteur,administrateur'
        ]);

        $user = Utilisateur::findOrFail($id);
        $user->update(['role' => $request->role]);

        return response()->json([
            'message'     => "Rôle '{$request->role}' attribué à l'utilisateur",
            'utilisateur' => $user
        ]);
    }

    /**
     * Activer un producteur (admin)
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
     * ✅ Activer un utilisateur (admin)
     */
    public function activer($id)
    {
        $user = Utilisateur::findOrFail($id);
        $user->update(['statut' => 'actif']);

        return response()->json([
            'message'     => 'Utilisateur activé avec succès',
            'utilisateur' => $user
        ]);
    }

    /**
     * Désactiver un utilisateur (admin)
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

    /**
     * Modifier un utilisateur (admin)
     */
    public function update(Request $request, $id)
    {
        $user = Utilisateur::findOrFail($id);

        $validated = $request->validate([
            'nom'          => 'sometimes|string|max:255',
            'prenom'       => 'sometimes|string|max:255',
            'email'        => 'sometimes|email|unique:utilisateurs,email,' . $id,
            'telephone'    => 'sometimes|string|max:20',
            'localisation' => 'sometimes|string|max:255',
            'role'         => 'sometimes|in:consommateur,grossiste,producteur,administrateur',
            'statut'       => 'sometimes|in:actif,inactif',
        ]);

        $user->update($validated);

        return response()->json([
            'message'     => 'Utilisateur mis à jour',
            'utilisateur' => $user->fresh(),
        ]);
    }
}