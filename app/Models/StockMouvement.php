<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StockMouvement extends Model
{
    use HasFactory;

    protected $table = 'stock_mouvements';

    protected $fillable = [
        'produit_id',
        'producteur_id',
        'type',
        'quantite',
        'motif',
        'cout_unitaire',
        'cout_total',
        'stock_avant',
        'stock_apres',
    ];

    // Relations
    public function produit()
    {
        return $this->belongsTo(Produit::class, 'produit_id');
    }

    public function producteur()
    {
        return $this->belongsTo(Utilisateur::class, 'producteur_id');
    }
}