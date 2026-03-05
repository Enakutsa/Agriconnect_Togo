<?php

namespace App\Filament\Resources\Transactions\Schemas;

use App\Models\Commande;
use App\Models\Utilisateur;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class TransactionForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                DateTimePicker::make('date_transaction')
                    ->label('Date de transaction')
                    ->default(now())
                    ->required(),

                TextInput::make('montant')
                    ->label('Montant (FCFA)')
                    ->required()
                    ->numeric()
                    ->minValue(0),

                Select::make('type')
                    ->label('Type')
                    ->required()
                    ->options([
                        'paiement'     => 'Paiement',
                        'remboursement'=> 'Remboursement',
                    ]),

                Select::make('statut')
                    ->label('Statut')
                    ->required()
                    ->default('en_attente')
                    ->options([
                        'en_attente'   => 'En attente',
                        'validee'      => 'Validée',
                        'echouee'      => 'Échouée',
                        'remboursee'   => 'Remboursée',
                    ]),

                Select::make('commande_id')
                    ->label('Commande')
                    ->required()
                    ->options(
                        Commande::all()->mapWithKeys(fn ($c) => [
                            $c->id => 'Commande #' . $c->id . ' — ' . number_format($c->montant, 0, ',', ' ') . ' FCFA'
                        ])
                    )
                    ->searchable(),

                Select::make('acheteur_id')
                    ->label('Acheteur')
                    ->required()
                    ->options(
                        Utilisateur::whereIn('role', ['consommateur', 'grossiste'])
                            ->get()
                            ->mapWithKeys(fn ($u) => [$u->id => $u->nom . ' ' . $u->prenom])
                    )
                    ->searchable(),

                Select::make('producteur_id')
                    ->label('Producteur')
                    ->required()
                    ->options(
                        Utilisateur::where('role', 'producteur')
                            ->get()
                            ->mapWithKeys(fn ($u) => [$u->id => $u->nom . ' ' . $u->prenom])
                    )
                    ->searchable(),
            ]);
    }
}