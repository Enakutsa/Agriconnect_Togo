<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Utilisateur;
use App\Models\Otp;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Hash;
use App\Notifications\OtpNotification;

class AuthController extends Controller
{
    /**
     * 1. Inscription
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'nom'           => 'required|string|max:255',
            'prenom'        => 'required|string|max:255',
            'email'         => ['required', 'string', 'regex:/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/', 'unique:utilisateurs,email'],
            'telephone'     => 'nullable|string|max:20',
            'mot_de_passe'  => 'required|string|min:6',
            'role'          => 'required|in:consommateur,grossiste,producteur',
            'localisation'  => 'nullable|string|max:255',
            'exploitation'  => 'nullable|string|max:255',
            'type_culture'  => 'nullable|string',
        ]);

        $validated['mot_de_passe'] = Hash::make($validated['mot_de_passe']);
        $validated['statut'] = $validated['role'] === 'producteur' ? 'en_attente' : 'actif';

        $utilisateur = Utilisateur::create($validated);

        return response()->json([
            'message'     => 'Compte créé avec succès',
            'utilisateur' => $utilisateur
        ], 201);
    }

    /**
     * 2. Connexion — email uniquement, sans mot de passe
     */
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'regex:/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/'],
        ]);

        $user = Utilisateur::where('email', $validated['email'])->first();

        // ✅ Email inconnu → 404 pour que le frontend affiche une erreur
        if (!$user) {
            AuthLog::create([
                'utilisateur_id' => null,
                'action'         => 'login',
                'status'         => 'failed',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json([
                'message' => 'Aucun compte trouvé avec cet email.'
            ], 404);
        }

        // Vérification statut
        if ($user->statut === 'en_attente') {
            return response()->json([
                'message' => 'Votre compte est en attente de validation par un administrateur.'
            ], 403);
        }

        if ($user->statut !== 'actif') {
            return response()->json([
                'message' => 'Votre compte a été suspendu. Contactez l\'administrateur.'
            ], 403);
        }

        // ✅ Génération OTP
        $otp = rand(100000, 999999);

        Otp::updateOrCreate(
            ['utilisateur_id' => $user->id],
            ['code' => $otp, 'tentatives' => 0]
        );

        $user->notify(new OtpNotification($otp));

        AuthLog::create([
            'utilisateur_id' => $user->id,
            'action'         => 'login',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'        => 'Code OTP envoyé à votre email',
            'utilisateur_id' => $user->id,
            'email'          => $user->email,
        ]);
    }

    /**
     * 3. Vérification OTP
     */
    public function verifyOtp(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'otp'   => 'required|numeric',
        ]);

        $user = Utilisateur::where('email', $validated['email'])->first();

        if (!$user) {
            return response()->json(['message' => 'Utilisateur introuvable'], 404);
        }

        $otpRecord = Otp::where('utilisateur_id', $user->id)->first();

        if (!$otpRecord) {
            AuthLog::create([
                'utilisateur_id' => $user->id,
                'action'         => 'verify_otp',
                'status'         => 'failed',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json(['message' => 'OTP introuvable. Veuillez recommencer.'], 404);
        }

        if ($otpRecord->created_at->diffInMinutes(now()) >= 2) {
            $otpRecord->delete();
            AuthLog::create([
                'utilisateur_id' => $user->id,
                'action'         => 'verify_otp',
                'status'         => 'expired',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json(['message' => 'OTP expiré. Veuillez recommencer.'], 401);
        }

        if ($otpRecord->tentatives >= 3) {
            $otpRecord->delete();
            AuthLog::create([
                'utilisateur_id' => $user->id,
                'action'         => 'verify_otp',
                'status'         => 'blocked',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json(['message' => 'Trop de tentatives. Veuillez recommencer.'], 401);
        }

        if ($validated['otp'] != $otpRecord->code) {
            $otpRecord->increment('tentatives');
            AuthLog::create([
                'utilisateur_id' => $user->id,
                'action'         => 'verify_otp',
                'status'         => 'failed',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json(['message' => 'Code OTP invalide.'], 401);
        }

        // ✅ OTP validé — génération token
        $token = $user->createToken('auth_token')->plainTextToken;
        $otpRecord->delete();

        AuthLog::create([
            'utilisateur_id' => $user->id,
            'action'         => 'verify_otp',
            'status'         => 'success',
            'ip_address'     => $request->ip(),
        ]);

        return response()->json([
            'message'     => 'Connexion réussie',
            'token'       => $token,
            'utilisateur' => $user,
        ]);
    }
}