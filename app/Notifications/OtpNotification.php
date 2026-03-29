<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class OtpNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $otp;

    public function __construct($otp)
    {
        $this->otp = $otp;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
            ->subject('Votre code OTP — AgriConnect')
            ->line('Bonjour ' . $notifiable->prenom . ',')
            ->line('Voici votre code de vérification : **' . $this->otp . '**')
            ->line('Ce code est valable pour une seule connexion.')
            ->line('Ce code expire dans 2 minutes.')
            ->salutation('AgriConnect Togo');
    }
}