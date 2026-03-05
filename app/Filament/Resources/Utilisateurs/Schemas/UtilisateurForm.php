<?php

namespace App\Filament\Resources\Utilisateurs\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class UtilisateurForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('nom')
                    ->label('Nom')
                    ->required()
                    ->maxLength(255),

                TextInput::make('prenom')
                    ->label('Prénom')
                    ->required()
                    ->maxLength(255),

                TextInput::make('email')
                    ->label('Adresse email')
                    ->email()
                    ->required()
                    ->unique(ignoreRecord: true)
                    ->maxLength(255),

                TextInput::make('telephone')
                    ->label('Téléphone')
                    ->tel()
                    ->maxLength(20),

                TextInput::make('mot_de_passe')
                    ->label('Mot de passe')
                    ->password()
                    ->dehydrateStateUsing(fn ($state) => !empty($state) ? bcrypt($state) : null)
                    ->dehydrated(fn ($state) => !empty($state))
                    ->required(fn (string $operation) => $operation === 'create')
                    ->minLength(6)
                    ->maxLength(255),

                Select::make('role')
                    ->label('Rôle')
                    ->required()
                    ->options([
                        'administrateur' => 'Administrateur',
                        'producteur'     => 'Producteur',
                        'consommateur'   => 'Consommateur',
                        'grossiste'      => 'Grossiste',
                    ]),

                Select::make('statut')
                    ->label('Statut')
                    ->required()
                    ->default('actif')
                    ->options([
                        'actif'      => 'Actif',
                        'inactif'    => 'Inactif',
                        'en_attente' => 'En attente',
                    ]),
            ]);
    }
}