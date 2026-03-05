<?php

namespace App\Filament\Resources\Commandes\Schemas;

use App\Models\Produit;
use App\Models\Utilisateur;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class CommandeForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                DatePicker::make('date_commande')
                    ->label('Date de commande')
                    ->default(now())
                    ->required(),

                Select::make('statut')
                    ->label('Statut')
                    ->required()
                    ->default('en_attente')
                    ->options([
                        'en_attente' => 'En attente',
                        'validee'    => 'Validée',
                        'livree'     => 'Livrée',
                        'annulee'    => 'Annulée',
                    ]),

                TextInput::make('montant')
                    ->label('Montant (FCFA)')
                    ->required()
                    ->numeric()
                    ->minValue(0),

                TextInput::make('quantite')
                    ->label('Quantité')
                    ->required()
                    ->numeric()
                    ->minValue(1)
                    ->default(1),

                Select::make('produit_id')
                    ->label('Produit')
                    ->required()
                    ->options(
                        Produit::all()->pluck('nom', 'id')
                    )
                    ->searchable(),

                Select::make('acheteur_id')
                    ->label('Acheteur')
                    ->required()
                    ->options(
                        Utilisateur::whereIn('role', ['consommateur', 'grossiste'])
                            ->where('statut', 'actif')
                            ->get()
                            ->map(fn ($u) => ['id' => $u->id, 'name' => $u->nom . ' ' . $u->prenom])
                            ->pluck('name', 'id')
                    )
                    ->searchable(),
            ]);
    }
}