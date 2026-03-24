<?php

namespace App\Filament\Resources\Utilisateurs\Tables;

use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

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

                IconColumn::make('documents_soumis')
                    ->label('Documents')
                    ->getStateUsing(function ($record) {
                        if ($record->role === 'producteur') {
                            return $record->photo_ferme && $record->document_agriculteur;
                        }
                        if ($record->role === 'grossiste') {
                            return (bool) $record->document_grossiste;
                        }
                        return false;
                    })
                    ->boolean()
                    ->trueIcon('heroicon-o-document-check')
                    ->falseIcon('heroicon-o-document-minus')
                    ->trueColor('success')
                    ->falseColor('danger')
                    ->tooltip(fn ($record) => match($record->role) {
                        'producteur' => $record->photo_ferme && $record->document_agriculteur
                            ? 'Documents complets ✅'
                            : 'Documents manquants ❌',
                        'grossiste'  => $record->document_grossiste
                            ? 'Document soumis ✅'
                            : 'Document manquant ❌',
                        default => null,
                    }),

                TextColumn::make('created_at')
                    ->label('Inscrit le')
                    ->dateTime('d/m/Y H:i')
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('role')
                    ->label('Rôle')
                    ->options([
                        'administrateur' => 'Administrateur',
                        'producteur'     => 'Producteur',
                        'consommateur'   => 'Consommateur',
                        'grossiste'      => 'Grossiste',
                    ]),

                SelectFilter::make('statut')
                    ->label('Statut')
                    ->options([
                        'actif'      => 'Actif',
                        'inactif'    => 'Inactif',
                        'en_attente' => 'En attente',
                    ]),

                TrashedFilter::make(),
            ])
            ->recordActions([
                EditAction::make()
                    ->label('Voir / Modifier'),

                // ✅ Valider le compte + email
                Action::make('valider')
                    ->label('Valider le compte')
                    ->icon('heroicon-o-check-badge')
                    ->color('success')
                    ->visible(fn ($record) => $record->statut === 'en_attente')
                    ->action(function ($record) {
                        $record->update(['statut' => 'actif']);
                        try {
                            Mail::raw(
                                "Bonjour {$record->prenom} {$record->nom}, votre compte a été validé. Vous pouvez maintenant vous connecter.",
                                function ($message) use ($record) {
                                    $message->to($record->email)
                                            ->subject('Compte validé');
                                }
                            );
                            Log::info('Mail validé envoyé à : ' . $record->email);
                        } catch (\Exception $e) {
                            Log::error('Erreur mail validation : ' . $e->getMessage());
                        }
                    })
                    ->requiresConfirmation()
                    ->modalHeading('Valider ce compte ?')
                    ->modalDescription(fn ($record) => "Vous allez activer le compte de {$record->prenom} {$record->nom}. L'utilisateur pourra se connecter.")
                    ->modalSubmitActionLabel('Oui, valider'),

                // ✅ Rejeter le compte + email
                Action::make('rejeter')
                    ->label('Rejeter')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->visible(fn ($record) => $record->statut === 'en_attente')
                    ->action(function ($record) {
                        $record->update(['statut' => 'inactif']);
                        try {
                            Mail::raw(
                                "Bonjour {$record->prenom} {$record->nom}, votre demande d'inscription a été rejetée. Veuillez vérifier vos informations ou contacter le support.",
                                function ($message) use ($record) {
                                    $message->to($record->email)
                                            ->subject('Compte rejeté');
                                }
                            );
                            Log::info('Mail rejet envoyé à : ' . $record->email);
                        } catch (\Exception $e) {
                            Log::error('Erreur mail rejet : ' . $e->getMessage());
                        }
                    })
                    ->requiresConfirmation()
                    ->modalHeading('Rejeter ce compte ?')
                    ->modalDescription(fn ($record) => "Le compte de {$record->prenom} {$record->nom} sera marqué comme inactif.")
                    ->modalSubmitActionLabel('Oui, rejeter'),

                // ✅ Désactiver le compte + email
                Action::make('desactiver')
                    ->label('Désactiver')
                    ->icon('heroicon-o-no-symbol')
                    ->color('warning')
                    ->visible(fn ($record) => $record->statut === 'actif')
                    ->action(function ($record) {
                        $record->update(['statut' => 'inactif']);
                        try {
                            Mail::raw(
                                "Bonjour {$record->prenom} {$record->nom}, votre compte a été désactivé par l'administrateur. Veuillez contacter le support pour le réactiver.",
                                function ($message) use ($record) {
                                    $message->to($record->email)
                                            ->subject('Compte désactivé');
                                }
                            );
                            Log::info('Mail désactivation envoyé à : ' . $record->email);
                        } catch (\Exception $e) {
                            Log::error('Erreur mail désactivation : ' . $e->getMessage());
                        }
                    })
                    ->requiresConfirmation()
                    ->modalHeading('Désactiver ce compte ?')
                    ->modalDescription(fn ($record) => "Le compte de {$record->prenom} {$record->nom} sera désactivé et ne pourra plus se connecter.")
                    ->modalSubmitActionLabel('Oui, désactiver'),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                    ForceDeleteBulkAction::make(),
                    RestoreBulkAction::make(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');


            // ✅ Réactiver le compte + email
Action::make('reactiver')
->label('Réactiver')
->icon('heroicon-o-refresh')
->color('success')
->visible(fn ($record) => $record->statut === 'inactif')
->action(function ($record) {
    $record->update(['statut' => 'actif']);
    try {
        Mail::raw(
            "Bonjour {$record->prenom} {$record->nom}, votre compte a été réactivé par l'administrateur. Vous pouvez maintenant vous connecter à nouveau.",
            function ($message) use ($record) {
                $message->to($record->email)
                        ->subject('Compte réactivé');
            }
        );
        Log::info('Mail réactivation envoyé à : ' . $record->email);
    } catch (\Exception $e) {
        Log::error('Erreur mail réactivation : ' . $e->getMessage());
    }
})
->requiresConfirmation()
->modalHeading('Réactiver ce compte ?')
->modalDescription(fn ($record) => "Le compte de {$record->prenom} {$record->nom} sera réactivé et pourra de nouveau se connecter.")
->modalSubmitActionLabel('Oui, réactiver');

    }
}