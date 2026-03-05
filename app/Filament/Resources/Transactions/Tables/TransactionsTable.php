<?php

namespace App\Filament\Resources\Transactions\Tables;

use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class TransactionsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('commande.id')
                    ->label('Commande')
                    ->formatStateUsing(fn ($state) => 'Commande #' . $state)
                    ->sortable(),

                TextColumn::make('acheteur.nom')
                    ->label('Acheteur')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('producteur.nom')
                    ->label('Producteur')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('montant')
                    ->label('Montant')
                    ->sortable()
                    ->formatStateUsing(fn ($state) => number_format($state, 0, ',', ' ') . ' FCFA'),

                TextColumn::make('type')
                    ->label('Type')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'paiement'      => 'success',
                        'remboursement' => 'warning',
                        default         => 'gray',
                    })
                    ->searchable(),

                TextColumn::make('statut')
                    ->label('Statut')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'en_attente'  => 'warning',
                        'validee'     => 'success',
                        'echouee'     => 'danger',
                        'remboursee'  => 'info',
                        default       => 'gray',
                    })
                    ->searchable(),

                TextColumn::make('date_transaction')
                    ->label('Date')
                    ->dateTime('d/m/Y H:i')
                    ->sortable(),

                TextColumn::make('created_at')
                    ->label('Créé le')
                    ->dateTime('d/m/Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('type')
                    ->label('Type')
                    ->options([
                        'paiement'      => 'Paiement',
                        'remboursement' => 'Remboursement',
                    ]),

                SelectFilter::make('statut')
                    ->label('Statut')
                    ->options([
                        'en_attente'  => 'En attente',
                        'validee'     => 'Validée',
                        'echouee'     => 'Échouée',
                        'remboursee'  => 'Remboursée',
                    ]),
            ])
            ->recordActions([
                EditAction::make(),

                // Valider une transaction
                Action::make('valider')
                    ->label('Valider')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->visible(fn ($record) => $record->statut === 'en_attente')
                    ->action(fn ($record) => $record->update(['statut' => 'validee']))
                    ->requiresConfirmation(),

                // Marquer comme échouée
                Action::make('echouer')
                    ->label('Échouée')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->visible(fn ($record) => $record->statut === 'en_attente')
                    ->action(fn ($record) => $record->update(['statut' => 'echouee']))
                    ->requiresConfirmation(),

                // Rembourser
                Action::make('rembourser')
                    ->label('Rembourser')
                    ->icon('heroicon-o-arrow-uturn-left')
                    ->color('warning')
                    ->visible(fn ($record) => $record->statut === 'validee')
                    ->action(fn ($record) => $record->update(['statut' => 'remboursee']))
                    ->requiresConfirmation(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('date_transaction', 'desc');
    }
}