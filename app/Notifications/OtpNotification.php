<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class OtpNotification extends Notification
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
            ->subject('Votre code OTP')
            ->line('Bonjour ' . $notifiable->prenom . ',')
            ->line('Voici votre code de vérification : **' . $this->otp . '**')
            ->line('Ce code est valable pour une seule connexion.')
            ->line('Ce code est expirer dans 2 minute.')
            ->salutation('AgriConnect');
    }
}
