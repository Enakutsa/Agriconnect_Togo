<?php

namespace App\Filament\Pages;

use App\Models\Otp;
use App\Models\Utilisateur;
use App\Notifications\OtpNotification;
use Filament\Auth\Pages\Login as BaseLogin;
use Filament\Auth\Http\Responses\Contracts\LoginResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AdminLogin extends BaseLogin
{
    public function authenticate(): ?LoginResponse
    {
        $data = $this->form->getState();

        $user = Utilisateur::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->mot_de_passe)) {
            throw ValidationException::withMessages([
                'data.email' => 'Identifiants invalides.',
            ]);
        }

        if ($user->role !== 'administrateur' || $user->statut !== 'actif') {
            throw ValidationException::withMessages([
                'data.email' => 'Accès refusé.',
            ]);
        }

        $otp = rand(100000, 999999);

        Otp::updateOrCreate(
            ['utilisateur_id' => $user->id],
            ['code' => $otp, 'tentatives' => 0]
        );

        $user->notify(new OtpNotification($otp));

        // ✅ Connecter d'abord pour passer le middleware auth
        Auth::login($user);

        // ✅ Marquer que OTP n'est pas encore validé
        session(['otp_validated' => false]);
        session(['otp_user_id' => $user->id]);
        session()->save();

        $this->js("window.location.href = '/admin/admin-otp';");

        return null;
    }
}