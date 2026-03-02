<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Produit extends Model
{
    use HasFactory;

    protected $table = 'produits';

    protected $fillable = [
        'nom',
        'prix',
        'quantite',
        'marche',
        'date_publication',
        'producteur_id',
    ];

    // Relations
    public function producteur()
    {
        return $this->belongsTo(Utilisateur::class, 'producteur_id');
    }

    public function commandes()
    {
        return $this->hasMany(Commande::class);
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
