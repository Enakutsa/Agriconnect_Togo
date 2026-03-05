<?php

namespace App\Filament\Resources\AuthLogs\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class AuthLogsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('utilisateur.nom')
                    ->label('Utilisateur')
                    ->searchable()
                    ->sortable()
                    ->default('—'),

                TextColumn::make('utilisateur.role')
                    ->label('Rôle')
                    ->badge()
                    ->color(fn ($state): string => match ($state) {
                        'administrateur' => 'danger',
                        'producteur'     => 'warning',
                        'grossiste'      => 'info',
                        'consommateur'   => 'success',
                        default          => 'gray',
                    }),

                TextColumn::make('action')
                    ->label('Action')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'login'            => 'success',
                        'logout'           => 'gray',
                        'verify_otp'       => 'info',
                        'create_produit'   => 'success',
                        'create_commande'  => 'success',
                        'valider_commande' => 'info',
                        'livrer_commande'  => 'success',
                        'annuler_commande' => 'danger',
                        'delete_produit'   => 'danger',
                        default            => 'gray',
                    })
                    ->searchable(),

                TextColumn::make('status')
                    ->label('Statut')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'success' => 'success',
                        'failed'  => 'danger',
                        'expired' => 'warning',
                        'blocked' => 'danger',
                        default   => 'gray',
                    })
                    ->searchable(),

                TextColumn::make('ip_address')
                    ->label('Adresse IP')
                    ->searchable(),

                TextColumn::make('created_at')
                    ->label('Date')
                    ->dateTime('d/m/Y H:i')
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('action')
                    ->label('Action')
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

                SelectFilter::make('status')
                    ->label('Statut')
                    ->options([
                        'success' => 'Succès',
                        'failed'  => 'Échec',
                        'expired' => 'Expiré',
                        'blocked' => 'Bloqué',
                    ]),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }
}