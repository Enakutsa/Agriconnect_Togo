<?php

namespace App\Filament\Resources\Utilisateurs\Pages;

use App\Filament\Resources\Utilisateurs\UtilisateurResource;
use Filament\Actions\DeleteAction;
use Filament\Actions\ForceDeleteAction;
use Filament\Actions\RestoreAction;
use Filament\Actions\Action;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\NotificationController;
use App\Jobs\SendMailJob;

class EditUtilisateur extends EditRecord
{
    protected static string $resource = UtilisateurResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // ✅ Bouton Valider
            Action::make('valider')
                ->label('✅ Valider le compte')
                ->color('success')
                ->icon('heroicon-o-check-badge')
                ->visible(fn () => $this->record->statut === 'en_attente')
                ->requiresConfirmation()
                ->modalHeading('Valider ce compte ?')
                ->modalDescription(fn () => "Vous allez activer le compte de {$this->record->prenom} {$this->record->nom}. Il recevra un email de confirmation.")
                ->modalSubmitActionLabel('Oui, valider')
                ->action(function () {
                    $this->record->update(['statut' => 'actif']);

                    // Notification in-app
                    try {
                        NotificationController::creer(
                            $this->record->id,
                            '🎉 Compte validé !',
                            'Votre compte ' . $this->record->role . ' a été validé. Vous pouvez maintenant accéder à la plateforme.',
                            'compte_valide'
                        );
                    } catch (\Exception $e) {}

                    // Email async
                    try {
                        $nom  = $this->record->prenom . ' ' . $this->record->nom;
                        $html = '
                            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
                                <h2 style="color:#16a34a">🎉 Bienvenue sur AgriConnect Togo !</h2>
                                <p>Bonjour <strong>' . $nom . '</strong>,</p>
                                <p>Votre compte <strong>' . $this->record->role . '</strong> a été validé par notre administrateur.</p>
                                <p>Vous pouvez maintenant vous connecter et utiliser toutes les fonctionnalités.</p>
                                <a href="http://localhost:8000/login"
                                   style="display:inline-block;margin-top:16px;padding:12px 24px;background:#16a34a;color:white;border-radius:8px;text-decoration:none;font-weight:bold;">
                                   Se connecter
                                </a>
                                <p style="margin-top:24px;color:#6b7280;font-size:12px">AgriConnect Togo</p>
                            </div>';
                        SendMailJob::dispatch($this->record->email, $nom, '✅ Votre compte AgriConnect a été validé', $html);
                    } catch (\Exception $e) {
                        Log::error('Erreur mail validation : ' . $e->getMessage());
                    }

                    $this->refreshFormData(['statut']);
                    \Filament\Notifications\Notification::make()
                        ->title('Compte validé avec succès !')
                        ->success()
                        ->send();
                }),

            // ✅ Bouton Rejeter avec motif
            Action::make('rejeter')
                ->label('❌ Rejeter le compte')
                ->color('danger')
                ->icon('heroicon-o-x-circle')
                ->visible(fn () => $this->record->statut === 'en_attente')
                ->form([
                    \Filament\Forms\Components\Textarea::make('motif_rejet')
                        ->label('Motif du rejet')
                        ->placeholder('Expliquez pourquoi le compte est rejeté...')
                        ->required()
                        ->rows(3),
                ])
                ->requiresConfirmation()
                ->modalHeading('Rejeter ce compte ?')
                ->modalSubmitActionLabel('Oui, rejeter')
                ->action(function (array $data) {
                    $this->record->update(['statut' => 'inactif']);

                    // Email avec motif async
                    try {
                        $nom  = $this->record->prenom . ' ' . $this->record->nom;
                        $html = '
                            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
                                <h2 style="color:#dc2626">❌ Compte rejeté — AgriConnect Togo</h2>
                                <p>Bonjour <strong>' . $nom . '</strong>,</p>
                                <p>Votre demande d\'inscription a été examinée et malheureusement <strong>rejetée</strong>.</p>
                                <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px;margin:16px 0">
                                    <p style="font-weight:bold;color:#dc2626;margin-bottom:8px">Motif du rejet :</p>
                                    <p style="color:#374151">' . $data['motif_rejet'] . '</p>
                                </div>
                                <p>Si vous pensez qu\'il s\'agit d\'une erreur, veuillez contacter notre support.</p>
                                <p style="margin-top:24px;color:#6b7280;font-size:12px">AgriConnect Togo</p>
                            </div>';
                        SendMailJob::dispatch($this->record->email, $nom, '❌ Votre demande d\'inscription a été rejetée', $html);
                    } catch (\Exception $e) {
                        Log::error('Erreur mail rejet : ' . $e->getMessage());
                    }

                    $this->refreshFormData(['statut']);
                    \Filament\Notifications\Notification::make()
                        ->title('Compte rejeté.')
                        ->danger()
                        ->send();
                }),

            DeleteAction::make(),
            ForceDeleteAction::make(),
            RestoreAction::make(),
        ];
    }
}