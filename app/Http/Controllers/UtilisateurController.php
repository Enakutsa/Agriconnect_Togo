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
        $user = Utilisateur::findOrFail($id);
        $role = $request->input('role'); // ex: admin, producteur, consommateur

        $user->assignRole($role);

        return response()->json([
            'message' => "Rôle '$role' attribué à l’utilisateur",
            'utilisateur' => $user
        ]);
    }

    /**
     * Retirer un rôle à un utilisateur
     */
    public function removeRole(Request $request, $id)
    {
        $user = Utilisateur::findOrFail($id);
        $role = $request->input('role');

        $user->removeRole($role);

        return response()->json([
            'message' => "Rôle '$role' retiré à l’utilisateur",
            'utilisateur' => $user
        ]);
    }

    /**
     * Activer un producteur (par admin uniquement)
     */
    public function activerProducteur($id)
    {
        $user = Utilisateur::findOrFail($id);

        if ($user->hasRole('producteur')) {
            $user->update(['statut' => 'actif']);
            return response()->json([
                'message' => 'Compte producteur activé avec succès',
                'utilisateur' => $user
            ]);
        }

        return response()->json(['message' => 'Cet utilisateur n’est pas un producteur'], 400);
    }

    /**
     * Vérifier si un utilisateur a un rôle
     */
    public function hasRole($id, $role)
    {
        $user = Utilisateur::findOrFail($id);

        return response()->json([
            'utilisateur' => $user,
            'hasRole' => $user->hasRole($role)
        ]);
    }
}
