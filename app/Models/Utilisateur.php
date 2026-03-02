<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Utilisateur extends Authenticatable
{
    use HasApiTokens, Notifiable;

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

    public function canAccessFilament(): bool
    {
        return $this->role === 'administrateur' && $this->statut === 'actif';
    }

    // ✅ Ajout pour Filament : retourne un nom lisible
    public function getFilamentName(): string
    {
        // Si nom et prénom existent, on les affiche
        if ($this->nom && $this->prenom) {
            return $this->prenom . ' ' . $this->nom;
        }

        // Sinon, fallback sur l'email
        return $this->email;
    }

    // Relations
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
}
