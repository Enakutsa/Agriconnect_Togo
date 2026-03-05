<?php

namespace App\Filament\Resources\AuthLogs\Schemas;

use App\Models\Utilisateur;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class AuthLogForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('utilisateur_id')
                    ->label('Utilisateur')
                    ->options(
                        Utilisateur::all()->mapWithKeys(
                            fn ($u) => [$u->id => $u->nom . ' ' . $u->prenom . ' (' . $u->role . ')']
                        )
                    )
                    ->searchable(),

                Select::make('action')
                    ->label('Action')
                    ->required()
                    ->options([
                        'login'              => 'Connexion',
                        'logout'             => 'Déconnexion',
                        'verify_otp'         => 'Vérification OTP',
                        'create_produit'     => 'Création produit',
                        'update_produit'     => 'Modification produit',
                        'delete_produit'     => 'Suppression produit',
                        'update_stock'       => 'Mise à jour stock',
                        'create_commande'    => 'Création commande',
                        'valider_commande'   => 'Validation commande',
                        'livrer_commande'    => 'Livraison commande',
                        'annuler_commande'   => 'Annulation commande',
                    ]),

                Select::make('status')
                    ->label('Statut')
                    ->required()
                    ->options([
                        'success' => 'Succès',
                        'failed'  => 'Échec',
                        'expired' => 'Expiré',
                        'blocked' => 'Bloqué',
                    ]),

                TextInput::make('ip_address')
                    ->label('Adresse IP')
                    ->maxLength(45),
            ]);
    }
}