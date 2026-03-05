<?php

namespace App\Filament\Resources\Produits\Schemas;

use App\Models\Utilisateur;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class ProduitForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('nom')
                    ->label('Nom du produit')
                    ->required()
                    ->maxLength(255),

                TextInput::make('prix')
                    ->label('Prix (FCFA)')
                    ->required()
                    ->numeric()
                    ->minValue(0),

                TextInput::make('quantite')
                    ->label('Quantité en stock')
                    ->required()
                    ->numeric()
                    ->minValue(0),

                TextInput::make('marche')
                    ->label('Marché')
                    ->required()
                    ->maxLength(255),

                DatePicker::make('date_publication')
                    ->label('Date de publication')
                    ->default(now())
                    ->required(),

                Select::make('producteur_id')
                    ->label('Producteur')
                    ->required()
                    ->options(
                        Utilisateur::where('role', 'producteur')
                            ->where('statut', 'actif')
                            ->get()
                            ->pluck('nom', 'id')
                    )
                    ->searchable(),
            ]);
    }
}