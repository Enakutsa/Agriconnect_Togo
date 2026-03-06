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
        'email'         => 'required|email|unique:utilisateurs,email',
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
        'message'     => 'Utilisateur créé avec succès',
        'utilisateur' => $utilisateur
    ], 201);
}

    /**
     * 2. Connexion avec OTP
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'        => 'required|email',
            'mot_de_passe' => 'required|string',
        ]);

        $user = Utilisateur::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['mot_de_passe'], $user->mot_de_passe)) {
            AuthLog::create([
                'utilisateur_id' => $user->id ?? null,
                'action'         => 'login',
                'status'         => 'failed',
                'ip_address'     => $request->ip(),
            ]);

            // ✅ Retour JSON pour l'API
            return response()->json([
                'message' => 'Identifiants invalides'
            ], 401);
        }

        // Vérification statut
        if ($user->statut !== 'actif') {
            return response()->json([
                'message' => 'Votre compte n\'est pas encore activé'
            ], 403);
        }

        // Génération OTP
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

        // ✅ Retour JSON — le frontend gère la redirection vers la page OTP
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
            return response()->json(['message' => 'OTP introuvable'], 404);
        }

        if ($otpRecord->created_at->diffInMinutes(now()) >= 2) {
            $otpRecord->delete();
            AuthLog::create([
                'utilisateur_id' => $user->id,
                'action'         => 'verify_otp',
                'status'         => 'expired',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json(['message' => 'OTP expiré'], 401);
        }

        if ($otpRecord->tentatives >= 3) {
            $otpRecord->delete();
            AuthLog::create([
                'utilisateur_id' => $user->id,
                'action'         => 'verify_otp',
                'status'         => 'blocked',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json(['message' => 'Trop de tentatives, OTP bloqué'], 401);
        }

        if ($validated['otp'] != $otpRecord->code) {
            $otpRecord->increment('tentatives');
            AuthLog::create([
                'utilisateur_id' => $user->id,
                'action'         => 'verify_otp',
                'status'         => 'failed',
                'ip_address'     => $request->ip(),
            ]);
            return response()->json(['message' => 'OTP invalide'], 401);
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

        $redirect = match ($user->role) {
            'producteur'  => '/dashboard/producteur',
            'consommateur'=> '/dashboard/consommateur',
            'grossiste'   => '/dashboard/grossiste',
            default       => null,
        };

        if ($user->role === 'producteur' && $user->statut !== 'actif') {
            return response()->json([
                'message' => 'Votre compte producteur doit être activé par un administrateur'
            ], 403);
        }

        return response()->json([
            'message'     => 'Connexion réussie',
            'token'       => $token,
            'utilisateur' => $user,
            'redirect'    => $redirect
        ]);
    }
}