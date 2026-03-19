<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Utilisateur;
use App\Models\Otp;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use App\Notifications\OtpNotification;

class AuthController extends Controller
{
    /**
     * 1. Inscription
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'nom'                  => 'required|string|max:255',
            'prenom'               => 'required|string|max:255',
            'email'                => ['required', 'string', 'regex:/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/', 'unique:utilisateurs,email'],
            'telephone'            => ['nullable', 'string', 'regex:/^\+?[0-9]{8,12}$/'],
            'mot_de_passe'         => 'required|string|min:6',
            'role'                 => 'required|in:consommateur,grossiste,producteur',
            'localisation'         => 'nullable|string|max:255',
            'exploitation'         => 'nullable|string|max:255',
            'type_culture'         => 'nullable|string',

            // ✅ Documents producteur
            'photo_ferme'          => 'nullable|image|mimes:jpeg,png,jpg|max:5120',
            'document_agriculteur' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:5120',

            // ✅ Document grossiste
            'document_grossiste'   => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:5120',
        ]);

        // ✅ Validation : producteur doit fournir les 2 documents
        if ($validated['role'] === 'producteur') {
            if (!$request->hasFile('photo_ferme')) {
                return response()->json([
                    'message' => 'La photo de votre ferme est obligatoire.',
                    'errors'  => ['photo_ferme' => ['La photo de votre ferme est obligatoire.']]
                ], 422);
            }
            if (!$request->hasFile('document_agriculteur')) {
                return response()->json([
                    'message' => 'Le document prouvant votre activité agricole est obligatoire.',
                    'errors'  => ['document_agriculteur' => ['Ce document est obligatoire.']]
                ], 422);
            }
        }

        // ✅ Validation : grossiste doit fournir un document
        if ($validated['role'] === 'grossiste') {
            if (!$request->hasFile('document_grossiste')) {
                return response()->json([
                    'message' => 'Le RCCM ou la carte nationale d\'identité est obligatoire.',
                    'errors'  => ['document_grossiste' => ['Ce document est obligatoire.']]
                ], 422);
            }
        }

        // ✅ Stocker les fichiers uploadés
        $photoFerme         = null;
        $documentAgriculteur = null;
        $documentGrossiste   = null;

        if ($request->hasFile('photo_ferme')) {
            $photoFerme = $request->file('photo_ferme')->store('documents/fermes', 'public');
        }
        if ($request->hasFile('document_agriculteur')) {
            $documentAgriculteur = $request->file('document_agriculteur')->store('documents/agriculteurs', 'public');
        }
        if ($request->hasFile('document_grossiste')) {
            $documentGrossiste = $request->file('document_grossiste')->store('documents/grossistes', 'public');
        }

        // ✅ Statut en_attente pour producteur ET grossiste
        $statut = in_array($validated['role'], ['producteur', 'grossiste']) ? 'en_attente' : 'actif';

        $utilisateur = Utilisateur::create([
            'nom'                  => $validated['nom'],
            'prenom'               => $validated['prenom'],
            'email'                => $validated['email'],
            'telephone'            => $validated['telephone'] ?? null,
            'mot_de_passe'         => Hash::make($validated['mot_de_passe']),
            'role'                 => $validated['role'],
            'localisation'         => $validated['localisation'] ?? null,
            'exploitation'         => $validated['exploitation'] ?? null,
            'type_culture'         => $validated['type_culture'] ?? null,
            'statut'               => $statut,
            'photo_ferme'          => $photoFerme,
            'document_agriculteur' => $documentAgriculteur,
            'document_grossiste'   => $documentGrossiste,
        ]);

        // ✅ Message selon le rôle
        $message = match($validated['role']) {
            'producteur' => 'Compte créé avec succès. Votre compte sera validé dans les 24 heures après vérification de vos documents.',
            'grossiste'  => 'Compte créé avec succès. Votre compte sera validé dans les 24 heures après vérification de votre document.',
            default      => 'Compte créé avec succès. Vous pouvez maintenant vous connecter.',
        };

        return response()->json([
            'message'     => $message,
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

        if ($user->statut === 'en_attente') {
            return response()->json([
                'message' => 'Votre compte est en attente de validation. Vous serez contacté dans les 24 heures.'
            ], 403);
        }

        if ($user->statut !== 'actif') {
            return response()->json([
                'message' => 'Votre compte a été suspendu. Contactez l\'administrateur.'
            ], 403);
        }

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