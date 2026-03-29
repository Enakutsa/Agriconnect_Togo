<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Utilisateur;
use App\Models\Otp;
use App\Models\AuthLog;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use App\Notifications\OtpNotification;
use App\Jobs\SendMailJob;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'nom'                  => 'required|string|max:255',
            'prenom'               => 'required|string|max:255',
            'email'                => ['required', 'string', 'regex:/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{3,}$/', 'unique:utilisateurs,email'],
            'telephone'            => ['nullable', 'string', 'regex:/^\+?[0-9]{8,12}$/'],
            'mot_de_passe'         => 'required|string|min:6',
            'role'                 => 'required|in:consommateur,grossiste,producteur',
            'localisation'         => 'nullable|string|max:255',
            'exploitation'         => 'nullable|string|max:255',
            'type_culture'         => 'nullable|string',
            'photo_ferme'          => 'nullable|image|mimes:jpeg,png,jpg|max:5120',
            'document_agriculteur' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:5120',
            'document_grossiste'   => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:5120',
        ]);

        if ($validated['role'] === 'producteur') {
            if (!$request->hasFile('photo_ferme')) {
                return response()->json(['message' => 'La photo de votre ferme est obligatoire.', 'errors' => ['photo_ferme' => ['La photo de votre ferme est obligatoire.']]], 422);
            }
            if (!$request->hasFile('document_agriculteur')) {
                return response()->json(['message' => 'Le document prouvant votre activité agricole est obligatoire.', 'errors' => ['document_agriculteur' => ['Ce document est obligatoire.']]], 422);
            }
        }

        if ($validated['role'] === 'grossiste') {
            if (!$request->hasFile('document_grossiste')) {
                return response()->json(['message' => 'Le RCCM ou la carte nationale d\'identité est obligatoire.', 'errors' => ['document_grossiste' => ['Ce document est obligatoire.']]], 422);
            }
        }

        $photoFerme          = $request->hasFile('photo_ferme')          ? $request->file('photo_ferme')->store('documents/fermes', 'public')               : null;
        $documentAgriculteur = $request->hasFile('document_agriculteur')  ? $request->file('document_agriculteur')->store('documents/agriculteurs', 'public') : null;
        $documentGrossiste   = $request->hasFile('document_grossiste')    ? $request->file('document_grossiste')->store('documents/grossistes', 'public')     : null;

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

        $message = match($validated['role']) {
            'producteur' => 'Compte créé avec succès. Votre compte sera validé dans les 24 heures après vérification de vos documents.',
            'grossiste'  => 'Compte créé avec succès. Votre compte sera validé dans les 24 heures après vérification de votre document.',
            default      => 'Compte créé avec succès. Vous pouvez maintenant vous connecter.',
        };

        // Alerter l'admin si producteur ou grossiste s'inscrit
        if (in_array($validated['role'], ['producteur', 'grossiste'])) {
            try {
                $adminEmail = config('mail.from.address');
                $nom        = $utilisateur->prenom . ' ' . $utilisateur->nom;
                $role       = $utilisateur->role;
                $emailUser  = $utilisateur->email;
                $telephone  = $utilisateur->telephone ?? 'Non renseigné';
                $adminUrl   = url('/admin');

                Mail::queue([], [], function ($m) use ($adminEmail, $nom, $role, $emailUser, $telephone, $adminUrl) {
                    $m->to($adminEmail, 'Administrateur AgriConnect')
                      ->subject('Nouvelle inscription ' . $role . ' — Validation requise')
                      ->html('
                        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
                            <h2 style="color:#16a34a">Nouvelle inscription a valider</h2>
                            <p>Un nouveau <strong>' . $role . '</strong> vient de s inscrire sur AgriConnect Togo.</p>
                            <table style="width:100%;border-collapse:collapse;margin:16px 0">
                                <tr style="background:#f9fafb">
                                    <td style="padding:10px;border:1px solid #e5e7eb;font-weight:bold">Nom complet</td>
                                    <td style="padding:10px;border:1px solid #e5e7eb">' . $nom . '</td>
                                </tr>
                                <tr>
                                    <td style="padding:10px;border:1px solid #e5e7eb;font-weight:bold">Email</td>
                                    <td style="padding:10px;border:1px solid #e5e7eb">' . $emailUser . '</td>
                                </tr>
                                <tr style="background:#f9fafb">
                                    <td style="padding:10px;border:1px solid #e5e7eb;font-weight:bold">Telephone</td>
                                    <td style="padding:10px;border:1px solid #e5e7eb">' . $telephone . '</td>
                                </tr>
                                <tr>
                                    <td style="padding:10px;border:1px solid #e5e7eb;font-weight:bold">Role</td>
                                    <td style="padding:10px;border:1px solid #e5e7eb">' . strtoupper($role) . '</td>
                                </tr>
                            </table>
                            <p>Veuillez verifier les documents soumis et valider ou rejeter ce compte.</p>
                            <a href="' . $adminUrl . '"
                               style="display:inline-block;margin-top:16px;padding:12px 24px;background:#16a34a;color:white;border-radius:8px;text-decoration:none;font-weight:bold">
                               Voir dans le panel admin
                            </a>
                            <p style="margin-top:24px;color:#6b7280;font-size:12px">AgriConnect Togo</p>
                        </div>
                      ');
                });
            } catch (\Exception $e) {}
        }

        return response()->json(['message' => $message, 'utilisateur' => $utilisateur], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'regex:/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{3,}$/'],
        ]);

        $user = Utilisateur::where('email', $validated['email'])->first();

        if (!$user) {
            AuthLog::create(['utilisateur_id' => null, 'action' => 'login', 'status' => 'failed', 'ip_address' => $request->ip()]);
            return response()->json(['message' => 'Aucun compte trouvé avec cet email.'], 404);
        }

        // ✅ Bloquer les admins — ils utilisent /admin
        if ($user->role === 'administrateur') {
            return response()->json([
                'message' => 'Les administrateurs se connectent via le panel d\'administration (/admin).'
            ], 403);
        }

        if ($user->statut === 'en_attente') {
            return response()->json(['message' => 'Votre compte est en attente de validation. Vous serez contacté dans les 24 heures.'], 403);
        }

        if ($user->statut !== 'actif') {
            return response()->json(['message' => 'Votre compte a été suspendu. Contactez l\'administrateur.'], 403);
        }

        $otp = rand(100000, 999999);
        Otp::updateOrCreate(['utilisateur_id' => $user->id], ['code' => $otp, 'tentatives' => 0]);
        $user->notify(new OtpNotification($otp));

        AuthLog::create(['utilisateur_id' => $user->id, 'action' => 'login', 'status' => 'success', 'ip_address' => $request->ip()]);

        return response()->json(['message' => 'Code OTP envoyé à votre email', 'utilisateur_id' => $user->id, 'email' => $user->email]);
    }

    public function verifyOtp(Request $request)
    {
        $validated = $request->validate(['email' => 'required|email', 'otp' => 'required|numeric']);

        $user = Utilisateur::where('email', $validated['email'])->first();
        if (!$user) return response()->json(['message' => 'Utilisateur introuvable'], 404);

        $otpRecord = Otp::where('utilisateur_id', $user->id)->first();

        if (!$otpRecord) {
            AuthLog::create(['utilisateur_id' => $user->id, 'action' => 'verify_otp', 'status' => 'failed', 'ip_address' => $request->ip()]);
            return response()->json(['message' => 'OTP introuvable. Veuillez recommencer.'], 404);
        }

        if ($otpRecord->created_at->diffInMinutes(now()) >= 2) {
            $otpRecord->delete();
            AuthLog::create(['utilisateur_id' => $user->id, 'action' => 'verify_otp', 'status' => 'expired', 'ip_address' => $request->ip()]);
            return response()->json(['message' => 'OTP expiré. Veuillez recommencer.'], 401);
        }

        if ($otpRecord->tentatives >= 3) {
            $otpRecord->delete();
            AuthLog::create(['utilisateur_id' => $user->id, 'action' => 'verify_otp', 'status' => 'blocked', 'ip_address' => $request->ip()]);
            return response()->json(['message' => 'Trop de tentatives. Veuillez recommencer.'], 401);
        }

        if ($validated['otp'] != $otpRecord->code) {
            $otpRecord->increment('tentatives');
            AuthLog::create(['utilisateur_id' => $user->id, 'action' => 'verify_otp', 'status' => 'failed', 'ip_address' => $request->ip()]);
            return response()->json(['message' => 'Code OTP invalide.'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;
        $otpRecord->delete();

        AuthLog::create(['utilisateur_id' => $user->id, 'action' => 'verify_otp', 'status' => 'success', 'ip_address' => $request->ip()]);

        return response()->json(['message' => 'Connexion réussie', 'token' => $token, 'utilisateur' => $user]);
    }
}