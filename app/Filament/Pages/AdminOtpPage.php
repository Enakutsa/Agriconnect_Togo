<?php

namespace App\Filament\Pages;

use App\Models\Otp;
use App\Models\Utilisateur;
use App\Notifications\OtpNotification;
use Filament\Pages\Page;
use Filament\Notifications\Notification;
use Illuminate\Support\Facades\Auth;

class AdminOtpPage extends Page
{
    protected static ?string $slug = 'admin-otp';
    protected static ?string $title = 'Vérification OTP';
    protected static bool $shouldRegisterNavigation = false;
    protected string $view = 'filament.pages.admin-otp-page';

    public string $otp = '';

    public function mount(): void
    {
        if (session('otp_validated') === true) {
            $this->redirect('/admin');
        }
    }

    public function verify(): void
    {
        $userId = session('otp_user_id');

        if (!$userId) {
            $this->redirect('/admin/login');
            return;
        }

        $otpRecord = Otp::where('utilisateur_id', $userId)->first();

        if (!$otpRecord) {
            Notification::make()->title('OTP introuvable')->danger()->send();
            return;
        }

        if ($otpRecord->created_at->diffInMinutes(now()) >= 2) {
            $otpRecord->delete();
            Notification::make()->title('OTP expiré, reconnectez-vous')->danger()->send();
            Auth::logout();
            $this->redirect('/admin/login');
            return;
        }

        if ($otpRecord->tentatives >= 3) {
            $otpRecord->delete();
            Notification::make()->title('Trop de tentatives, reconnectez-vous')->danger()->send();
            Auth::logout();
            $this->redirect('/admin/login');
            return;
        }

        if ($this->otp != $otpRecord->code) {
            $otpRecord->increment('tentatives');
            Notification::make()->title('Code OTP invalide')->danger()->send();
            return;
        }

        // ✅ OTP validé
        $otpRecord->delete();
        session()->forget('otp_user_id');
        session(['otp_validated' => true]);

        $this->redirect('/admin');
    }

    public function resend(): void
    {
        $userId = session('otp_user_id');

        if (!$userId) {
            $this->redirect('/admin/login');
            return;
        }

        $user = Utilisateur::find($userId);

        if (!$user) {
            $this->redirect('/admin/login');
            return;
        }

        $otp = rand(100000, 999999);

        Otp::updateOrCreate(
            ['utilisateur_id' => $userId],
            ['code' => $otp, 'tentatives' => 0]
        );

        $user->notify(new OtpNotification($otp));

        Notification::make()->title('Code OTP renvoyé avec succès !')->success()->send();
    }
}