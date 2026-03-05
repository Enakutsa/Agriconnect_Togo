<?php

namespace App\Filament\Resources\Commandes\Tables;

use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class CommandesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('produit.nom')
                    ->label('Produit')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('acheteur.nom')
                    ->label('Acheteur')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('quantite')
                    ->label('Quantité')
                    ->numeric()
                    ->sortable(),

                TextColumn::make('montant')
                    ->label('Montant')
                    ->sortable()
                    ->formatStateUsing(fn ($state) => number_format($state, 0, ',', ' ') . ' FCFA'),

                TextColumn::make('statut')
                    ->label('Statut')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'en_attente' => 'warning',
                        'validee'    => 'info',
                        'livree'     => 'success',
                        'annulee'    => 'danger',
                        default      => 'gray',
                    })
                    ->searchable(),

                TextColumn::make('date_commande')
                    ->label('Date commande')
                    ->date('d/m/Y')
                    ->sortable(),

                TextColumn::make('created_at')
                    ->label('Créé le')
                    ->dateTime('d/m/Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('statut')
                    ->label('Statut')
                    ->options([
                        'en_attente' => 'En attente',
                        'validee'    => 'Validée',
                        'livree'     => 'Livrée',
                        'annulee'    => 'Annulée',
                    ]),
            ])
            ->recordActions([
                EditAction::make(),

                // Valider une commande
                Action::make('valider')
                    ->label('Valider')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->visible(fn ($record) => $record->statut === 'en_attente')
                    ->action(fn ($record) => $record->update(['statut' => 'validee']))
                    ->requiresConfirmation(),

                // Marquer comme livrée
                Action::make('livrer')
                    ->label('Livrée')
                    ->icon('heroicon-o-truck')
                    ->color('info')
                    ->visible(fn ($record) => $record->statut === 'validee')
                    ->action(fn ($record) => $record->update(['statut' => 'livree']))
                    ->requiresConfirmation(),

                // Annuler une commande
                Action::make('annuler')
                    ->label('Annuler')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->visible(fn ($record) => $record->statut === 'en_attente')
                    ->action(fn ($record) => $record->update(['statut' => 'annulee']))
                    ->requiresConfirmation(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }
}