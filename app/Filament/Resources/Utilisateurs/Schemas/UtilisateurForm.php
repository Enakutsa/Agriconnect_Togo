<?php

namespace App\Filament\Resources\Utilisateurs\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class UtilisateurForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('nom')
                    ->required(),
                TextInput::make('prenom')
                    ->required(),
                TextInput::make('email')
                    ->label('Email address')
                    ->email()
                    ->required(),
                TextInput::make('mot_de_passe')
                    ->required(),
                TextInput::make('role')
                    ->required(),
                TextInput::make('statut')
                    ->required()
                    ->default('actif'),
            ]);
    }
}
