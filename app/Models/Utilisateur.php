<?php

namespace App\Models;

use Filament\Models\Contracts\FilamentUser;
use Filament\Models\Contracts\HasName;
use Filament\Panel;
use Illuminate\Database\Eloquent\SoftDeletes; // ✅ Ajouter
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Utilisateur extends Authenticatable implements FilamentUser, HasName
{
    use HasApiTokens, Notifiable, SoftDeletes; // ✅ Ajouter SoftDeletes

    protected $table = 'utilisateurs';

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'mot_de_passe',
        'role',
        'statut',
    ];

    protected $hidden = [
        'mot_de_passe',
    ];

    public function getAuthPassword()
    {
        return $this->mot_de_passe;
    }

    public function setMotDePasseAttribute($value)
    {
        $this->attributes['mot_de_passe'] = bcrypt($value);
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return $this->role === 'administrateur' && $this->statut === 'actif';
    }

    public function getFilamentName(): string
    {
        if (!empty($this->prenom) && !empty($this->nom)) {
            return $this->prenom . ' ' . $this->nom;
        }

        return $this->nom ?? $this->email ?? 'Utilisateur';
    }

    public function produits()
    {
        return $this->hasMany(Produit::class, 'producteur_id');
    }

    public function commandes()
    {
        return $this->hasMany(Commande::class, 'consommateur_id');
    }

    public function transactionsAcheteur()
    {
        return $this->hasMany(Transaction::class, 'acheteur_id');
    }

    public function transactionsProducteur()
    {
        return $this->hasMany(Transaction::class, 'producteur_id');
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    public function messagesEnvoyes()
    {
        return $this->hasMany(Message::class, 'expediteur_id');
    }

    public function messagesRecus()
    {
        return $this->hasMany(Message::class, 'destinataire_id');

    }

    public function otps()
{
    return $this->hasMany(Otp::class, 'utilisateur_id');
}

}