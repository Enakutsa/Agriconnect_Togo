<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $table = 'transactions';

    protected $fillable = [
        'date_transaction',
        'montant',
        'type',
        'statut',
        'commande_id',
        'acheteur_id',
        'producteur_id',
        'fedapay_id',
    ];

    // Relations
    public function commande()
    {
        return $this->belongsTo(Commande::class, 'commande_id');
    }

    public function acheteur()
    {
        return $this->belongsTo(Utilisateur::class, 'acheteur_id');
    }

    public function producteur()
    {
        return $this->belongsTo(Utilisateur::class, 'producteur_id');
    }
}
