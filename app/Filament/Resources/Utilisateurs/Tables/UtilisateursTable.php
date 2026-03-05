<?php

namespace App\Filament\Resources\Utilisateurs\Tables;

use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Hash;

class UtilisateursTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('nom')
                    ->label('Nom')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('prenom')
                    ->label('Prénom')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('email')
                    ->label('Email')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('telephone')
                    ->label('Téléphone')
                    ->searchable()
                    ->default('—'),

                TextColumn::make('role')
                    ->label('Rôle')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'administrateur' => 'danger',
                        'producteur'     => 'warning',
                        'grossiste'      => 'info',
                        'consommateur'   => 'success',
                        default          => 'gray',
                    })
                    ->searchable(),

                TextColumn::make('statut')
                    ->label('Statut')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'actif'      => 'success',
                        'inactif'    => 'danger',
                        'en_attente' => 'warning',
                        default      => 'gray',
                    })
                    ->searchable(),

                TextColumn::make('created_at')
                    ->label('Créé le')
                    ->dateTime('d/m/Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('deleted_at')
                    ->label('Supprimé le')
                    ->dateTime('d/m/Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                // Filtrer par rôle
                SelectFilter::make('role')
                    ->label('Rôle')
                    ->options([
                        'administrateur' => 'Administrateur',
                        'producteur'     => 'Producteur',
                        'consommateur'   => 'Consommateur',
                        'grossiste'      => 'Grossiste',
                    ]),

                // Filtrer par statut
                SelectFilter::make('statut')
                    ->label('Statut')
                    ->options([
                        'actif'      => 'Actif',
                        'inactif'    => 'Inactif',
                        'en_attente' => 'En attente',
                    ]),

                // Afficher les supprimés
                TrashedFilter::make(),
            ])
            ->recordActions([
                EditAction::make(),

                // Activer un utilisateur
                Action::make('activer')
                    ->label('Activer')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->visible(fn ($record) => $record->statut !== 'actif')
                    ->action(fn ($record) => $record->update(['statut' => 'actif']))
                    ->requiresConfirmation(),

                // Désactiver un utilisateur
                Action::make('desactiver')
                    ->label('Désactiver')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->visible(fn ($record) => $record->statut === 'actif')
                    ->action(fn ($record) => $record->update(['statut' => 'inactif']))
                    ->requiresConfirmation(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                    ForceDeleteBulkAction::make(),
                    RestoreBulkAction::make(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }
}