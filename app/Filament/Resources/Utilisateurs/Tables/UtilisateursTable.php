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
use App\Http\Controllers\NotificationController;

class UtilisateursTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('nom')->label('Nom')->searchable()->sortable(),
                TextColumn::make('prenom')->label('Prénom')->searchable()->sortable(),
                TextColumn::make('email')->label('Email')->searchable()->sortable(),
                TextColumn::make('telephone')->label('Téléphone')->searchable()->default('—'),
                TextColumn::make('role')->label('Rôle')->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'administrateur' => 'danger',
                        'producteur'     => 'warning',
                        'grossiste'      => 'info',
                        'consommateur'   => 'success',
                        default          => 'gray',
                    })->searchable(),
                TextColumn::make('statut')->label('Statut')->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'actif'      => 'success',
                        'inactif'    => 'danger',
                        'en_attente' => 'warning',
                        default      => 'gray',
                    })->searchable(),
                IconColumn::make('documents_soumis')->label('Documents')
                    ->getStateUsing(function ($record) {
                        if ($record->role === 'producteur') return $record->photo_ferme && $record->document_agriculteur;
                        if ($record->role === 'grossiste')  return (bool) $record->document_grossiste;
                        return false;
                    })
                    ->boolean()
                    ->trueIcon('heroicon-o-document-check')->falseIcon('heroicon-o-document-minus')
                    ->trueColor('success')->falseColor('danger')
                    ->tooltip(fn ($record) => match($record->role) {
                        'producteur' => $record->photo_ferme && $record->document_agriculteur ? 'Documents complets ✅' : 'Documents manquants ❌',
                        'grossiste'  => $record->document_grossiste ? 'Document soumis ✅' : 'Document manquant ❌',
                        default => null,
                    }),
                TextColumn::make('created_at')->label('Inscrit le')->dateTime('d/m/Y H:i')->sortable(),
            ])
            ->filters([
                SelectFilter::make('role')->label('Rôle')->options([
                    'administrateur' => 'Administrateur',
                    'producteur'     => 'Producteur',
                    'consommateur'   => 'Consommateur',
                    'grossiste'      => 'Grossiste',
                ]),
                SelectFilter::make('statut')->label('Statut')->options([
                    'actif'      => 'Actif',
                    'inactif'    => 'Inactif',
                    'en_attente' => 'En attente',
                ]),
                TrashedFilter::make(),
            ])
            ->recordActions([
                EditAction::make()->label('Voir / Modifier'),

                // ✅ Valider le compte
                Action::make('valider')
                    ->label('Valider le compte')
                    ->icon('heroicon-o-check-badge')
                    ->color('success')
                    ->visible(fn ($record) => $record->statut === 'en_attente')
                    ->action(function ($record) {
                        $record->update(['statut' => 'actif']);

                        // Notification in-app
                        try {
                            NotificationController::creer(
                                $record->id,
                                '🎉 Compte validé !',
                                'Votre compte ' . $record->role . ' a été validé. Vous pouvez maintenant accéder à la plateforme.',
                                'compte_valide'
                            );
                        } catch (\Exception $e) {}

                        // Email HTML
                        try {
                            $nom   = $record->prenom . ' ' . $record->nom;
                            $email = $record->email;
                            $role  = $record->role;
                            Mail::send([], [], function ($m) use ($nom, $email, $role) {
                                $m->to($email, $nom)
                                  ->subject('✅ Votre compte AgriConnect a été validé')
                                  ->html('
                                    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
                                        <h2 style="color:#16a34a">Bienvenue sur AgriConnect Togo !</h2>
                                        <p>Bonjour <strong>' . $nom . '</strong>,</p>
                                        <p>Votre compte <strong>' . $role . '</strong> a été validé par notre administrateur.</p>
                                        <p>Vous pouvez maintenant vous connecter et utiliser toutes les fonctionnalités.</p>
                                        <a href="http://localhost:8000/login"
                                           style="display:inline-block;margin-top:16px;padding:12px 24px;background:#16a34a;color:white;border-radius:8px;text-decoration:none">
                                           Se connecter
                                        </a>
                                        <p style="margin-top:24px;color:#6b7280;font-size:12px">AgriConnect Togo</p>
                                    </div>
                                  ');
                            });
                            Log::info('Mail validation envoyé à : ' . $email);
                        } catch (\Exception $e) {
                            Log::error('Erreur mail validation : ' . $e->getMessage());
                        }
                    })
                    ->requiresConfirmation()
                    ->modalHeading('Valider ce compte ?')
                    ->modalDescription(fn ($record) => "Vous allez activer le compte de {$record->prenom} {$record->nom}.")
                    ->modalSubmitActionLabel('Oui, valider'),

                // ✅ Rejeter le compte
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
                                fn ($m) => $m->to($record->email)->subject('Demande rejetée — AgriConnect')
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

                // ✅ Désactiver le compte
                Action::make('desactiver')
                    ->label('Désactiver')
                    ->icon('heroicon-o-no-symbol')
                    ->color('warning')
                    ->visible(fn ($record) => $record->statut === 'actif')
                    ->action(function ($record) {
                        $record->update(['statut' => 'inactif']);
                        try {
                            Mail::raw(
                                "Bonjour {$record->prenom} {$record->nom}, votre compte a été désactivé. Contactez le support pour le réactiver.",
                                fn ($m) => $m->to($record->email)->subject('Compte désactivé — AgriConnect')
                            );
                            Log::info('Mail désactivation envoyé à : ' . $record->email);
                        } catch (\Exception $e) {
                            Log::error('Erreur mail désactivation : ' . $e->getMessage());
                        }
                    })
                    ->requiresConfirmation()
                    ->modalHeading('Désactiver ce compte ?')
                    ->modalDescription(fn ($record) => "Le compte de {$record->prenom} {$record->nom} sera désactivé.")
                    ->modalSubmitActionLabel('Oui, désactiver'),

                // ✅ Réactiver le compte — CORRIGÉ (était en dehors du return)
                Action::make('reactiver')
                    ->label('Réactiver')
                    ->icon('heroicon-o-arrow-path')
                    ->color('success')
                    ->visible(fn ($record) => $record->statut === 'inactif')
                    ->action(function ($record) {
                        $record->update(['statut' => 'actif']);
                        try {
                            Mail::raw(
                                "Bonjour {$record->prenom} {$record->nom}, votre compte a été réactivé. Vous pouvez maintenant vous connecter.",
                                fn ($m) => $m->to($record->email)->subject('Compte réactivé — AgriConnect')
                            );
                            Log::info('Mail réactivation envoyé à : ' . $record->email);
                        } catch (\Exception $e) {
                            Log::error('Erreur mail réactivation : ' . $e->getMessage());
                        }
                    })
                    ->requiresConfirmation()
                    ->modalHeading('Réactiver ce compte ?')
                    ->modalDescription(fn ($record) => "Le compte de {$record->prenom} {$record->nom} sera réactivé.")
                    ->modalSubmitActionLabel('Oui, réactiver'),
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