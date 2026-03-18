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
        'categorie',
        'description',
        'prix',
        'unite',      // ✅ ajouter
        'quantite',
        'marche',
        'image',
        'statut',
        'date_publication',
        'producteur_id',
    ];

    protected $appends = ['image_url'];

    // ✅ URL complète de l'image
    public function getImageUrlAttribute(): ?string
    {
        return $this->image ? asset('storage/' . $this->image) : null;
    }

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