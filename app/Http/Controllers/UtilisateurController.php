<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Models\Utilisateur;

class UtilisateurController extends Controller
{
    public function index()
    {
        return response()->json(Utilisateur::all());
    }

    public function show($id)
    {
        $user = Utilisateur::findOrFail($id);
        return response()->json($user);
    }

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

        if (!Hash::check($request->ancien_mot_de_passe, $user->mot_de_passe)) {
            return response()->json(['message' => 'L\'ancien mot de passe est incorrect.'], 400);
        }

        $user->update(['mot_de_passe' => Hash::make($request->mot_de_passe)]);

        return response()->json(['message' => 'Mot de passe modifié avec succès.']);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function assignRole(Request $request, $id)
    {
        $request->validate(['role' => 'required|in:consommateur,grossiste,producteur,administrateur']);

        $user = Utilisateur::findOrFail($id);
        $user->update(['role' => $request->role]);

        return response()->json([
            'message'     => "Rôle '{$request->role}' attribué à l'utilisateur",
            'utilisateur' => $user
        ]);
    }

    /**
     * Activer un producteur (admin) ✅ avec notification + email
     */
    public function activerProducteur($id)
    {
        $user = Utilisateur::findOrFail($id);

        if ($user->role !== 'producteur') {
            return response()->json(['message' => 'Cet utilisateur n\'est pas un producteur'], 400);
        }

        if ($user->statut === 'actif') {
            return response()->json(['message' => 'Ce producteur est déjà actif'], 400);
        }

        $user->update(['statut' => 'actif']);

        // ✅ Notification in-app
        try {
            NotificationController::creer(
                $user->id,
                '🎉 Compte validé !',
                'Votre compte producteur a été validé. Vous pouvez maintenant publier vos produits.',
                'compte_valide'
            );
        } catch (\Exception $e) {}

        // ✅ Email
        try {
            $nom   = $user->prenom . ' ' . $user->nom;
            $email = $user->email;
            Mail::send([], [], function ($m) use ($nom, $email) {
                $m->to($email, $nom)
                  ->subject('✅ Votre compte AgriConnect a été validé')
                  ->html('
                    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
                        <h2 style="color:#16a34a">Bienvenue sur AgriConnect Togo !</h2>
                        <p>Bonjour <strong>' . $nom . '</strong>,</p>
                        <p>Votre compte <strong>producteur</strong> a été validé par notre administrateur.</p>
                        <p>Vous pouvez maintenant vous connecter et publier vos produits.</p>
                        <a href="http://localhost:8000/login"
                           style="display:inline-block;margin-top:16px;padding:12px 24px;background:#16a34a;color:white;border-radius:8px;text-decoration:none">
                           Se connecter
                        </a>
                        <p style="margin-top:24px;color:#6b7280;font-size:12px">AgriConnect Togo</p>
                    </div>
                  ');
            });
        } catch (\Exception $e) {}

        return response()->json([
            'message'     => 'Compte producteur activé avec succès',
            'utilisateur' => $user
        ]);
    }

    /**
     * Activer un utilisateur (admin) ✅ avec notification + email
     */
    public function activer($id)
    {
        $user = Utilisateur::findOrFail($id);
        $user->update(['statut' => 'actif']);

        // ✅ Notification in-app
        try {
            $role = $user->role === 'grossiste' ? 'grossiste' : 'utilisateur';
            NotificationController::creer(
                $user->id,
                '🎉 Compte validé !',
                'Votre compte ' . $role . ' a été validé. Vous pouvez maintenant accéder à la plateforme.',
                'compte_valide'
            );
        } catch (\Exception $e) {}

        // ✅ Email
        try {
            $nom   = $user->prenom . ' ' . $user->nom;
            $email = $user->email;
            $role  = $user->role === 'grossiste' ? 'grossiste' : 'utilisateur';
            Mail::send([], [], function ($m) use ($nom, $email, $role) {
                $m->to($email, $nom)
                  ->subject('✅ Votre compte AgriConnect a été validé')
                  ->html('
                    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
                        <h2 style="color:#16a34a">Bienvenue sur AgriConnect Togo !</h2>
                        <p>Bonjour <strong>' . $nom . '</strong>,</p>
                        <p>Votre compte <strong>' . $role . '</strong> a été validé par notre administrateur.</p>
                        <p>Vous pouvez maintenant vous connecter et utiliser toutes les fonctionnalités.</p>
                        <a href="http://localhost:8000/login"
                           style="display:inline-block;margin-top:16px;padding:12px 24px;background:#16a34a;color:white;border-radius:8px;text-decoration:none">
                           Se connecter
                        </a>
                        <p style="margin-top:24px;color:#6b7280;font-size:12px">AgriConnect Togo</p>
                    </div>
                  ');
            });
        } catch (\Exception $e) {}

        return response()->json([
            'message'     => 'Utilisateur activé avec succès',
            'utilisateur' => $user
        ]);
    }

    public function desactiver($id)
    {
        $user = Utilisateur::findOrFail($id);
        $user->update(['statut' => 'inactif']);

        return response()->json([
            'message'     => 'Utilisateur désactivé',
            'utilisateur' => $user
        ]);
    }

    public function destroy($id)
    {
        $user = Utilisateur::findOrFail($id);
        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé avec succès']);
    }

    public function restore($id)
    {
        $user = Utilisateur::withTrashed()->findOrFail($id);
        $user->restore();

        return response()->json([
            'message'     => 'Utilisateur restauré avec succès',
            'utilisateur' => $user
        ]);
    }

    public function trashed()
    {
        return response()->json(Utilisateur::onlyTrashed()->get());
    }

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