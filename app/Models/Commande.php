<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Commande extends Model
{
    use HasFactory;

    protected $table = 'commandes';

    protected $fillable = [
        'date_commande',
        'statut',
        'montant',
        'quantite', // ✅ Ajouté
        'acheteur_id',
        'produit_id',
    ];

    // Relations
    public function acheteur()
    {
        return $this->belongsTo(Utilisateur::class, 'acheteur_id');
    }

    public function produit()
    {
        return $this->belongsTo(Produit::class, 'produit_id');
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
