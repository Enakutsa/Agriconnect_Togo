<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use App\Models\Utilisateur;
use Carbon\Carbon;

class PasswordResetController extends Controller
{
    /**
     * Envoyer le lien de réinitialisation
     */
    public function sendResetLink(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:utilisateurs,email',
        ], [
            'email.exists' => 'Aucun compte trouvé avec cette adresse email.',
        ]);

        $email = $request->email;

        // ✅ Supprimer les anciens tokens pour cet email
        DB::table('password_reset_tokens')->where('email', $email)->delete();

        // ✅ Créer un nouveau token
        $token = Str::random(64);

        DB::table('password_reset_tokens')->insert([
            'email'      => $email,
            'token'      => Hash::make($token),
            'created_at' => Carbon::now(),
        ]);

        // ✅ Lien de reset (frontend React)
        $resetUrl = config('app.frontend_url', 'http://localhost:5173')
            . '/reset-password?token=' . $token
            . '&email=' . urlencode($email);

        // ✅ Envoyer l'email
        Mail::send('emails.reset_password', [
            'resetUrl' => $resetUrl,
            'email'    => $email,
        ], function ($message) use ($email) {
            $message->to($email)
                    ->subject('Réinitialisation de votre mot de passe — AgriConnect Togo');
        });

        return response()->json([
            'message' => 'Un lien de réinitialisation a été envoyé à votre adresse email.'
        ]);
    }

    /**
     * Réinitialiser le mot de passe
     */
    public function resetPassword(Request $request)
    {
        $request->validate([
            'token'            => 'required',
            'email'            => 'required|email|exists:utilisateurs,email',
            'mot_de_passe'     => 'required|min:6|confirmed',
        ], [
            'mot_de_passe.confirmed' => 'Les mots de passe ne correspondent pas.',
            'mot_de_passe.min'       => 'Le mot de passe doit contenir au moins 6 caractères.',
        ]);

        // ✅ Vérifier le token
        $record = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->first();

        if (!$record || !Hash::check($request->token, $record->token)) {
            return response()->json([
                'message' => 'Lien de réinitialisation invalide ou expiré.'
            ], 400);
        }

        // ✅ Token expiré après 60 minutes
        if (Carbon::parse($record->created_at)->addMinutes(60)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            return response()->json([
                'message' => 'Ce lien a expiré. Veuillez en demander un nouveau.'
            ], 400);
        }

        // ✅ Mettre à jour le mot de passe
        Utilisateur::where('email', $request->email)->update([
            'password' => Hash::make($request->mot_de_passe),
        ]);

        // ✅ Supprimer le token utilisé
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json([
            'message' => 'Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.'
        ]);
    }
}