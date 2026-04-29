<?php

namespace App\Filament\Resources\Utilisateurs\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Placeholder;
use Filament\Schemas\Schema;
use Illuminate\Support\HtmlString;

class UtilisateurForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('nom')->label('Nom')->required()->maxLength(255),
                TextInput::make('prenom')->label('Prénom')->required()->maxLength(255),
                TextInput::make('email')->label('Email')->email()->required()->unique(ignoreRecord: true)->maxLength(255),
                TextInput::make('telephone')->label('Téléphone')->tel()->maxLength(20),
                TextInput::make('mot_de_passe')
                    ->label('Mot de passe')->password()
                    ->dehydrateStateUsing(fn ($state) => !empty($state) ? bcrypt($state) : null)
                    ->dehydrated(fn ($state) => !empty($state))
                    ->required(fn (string $operation) => $operation === 'create')
                    ->minLength(6)->maxLength(255),
                Select::make('role')->label('Rôle')->required()->options([
                    'administrateur' => 'Administrateur',
                    'producteur'     => 'Producteur',
                    'consommateur'   => 'Consommateur',
                    'grossiste'      => 'Grossiste',
                ]),
                Select::make('statut')->label('Statut')->required()->default('actif')->options([
                    'actif'      => '✅ Actif',
                    'inactif'    => '❌ Inactif',
                    'en_attente' => '⏳ En attente',
                ]),

                // ✅ Photo ferme
                Placeholder::make('photo_ferme_view')
                    ->label('📸 Photo de la ferme (Producteur)')
                    ->content(function ($record) {
                        if (!$record || !$record->photo_ferme)
                            return new HtmlString('<span style="color:#9ca3af">Aucune photo fournie</span>');
                        $url = asset('storage/' . $record->photo_ferme);
                        return new HtmlString(
                            '<div style="margin-top:8px">'
                            . '<img src="' . $url . '" style="width:100%;max-height:450px;object-fit:contain;border-radius:8px;border:1px solid #e5e7eb;background:#f9fafb;display:block;" />'
                            . '<a href="' . $url . '" target="_blank" style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:6px 14px;background:#16a34a;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;">🔍 Voir en grand</a>'
                            . '</div>'
                        );
                    })
                    ->visible(fn ($record) => $record && $record->role === 'producteur'),

                // ✅ Document agriculteur
                Placeholder::make('document_agriculteur_view')
                    ->label('📄 Document activité agricole (Producteur)')
                    ->content(function ($record) {
                        if (!$record || !$record->document_agriculteur)
                            return new HtmlString('<span style="color:#9ca3af">Aucun document fourni</span>');
                        $url = asset('storage/' . $record->document_agriculteur);
                        $ext = strtolower(pathinfo($record->document_agriculteur, PATHINFO_EXTENSION));

                        if (in_array($ext, ['jpg', 'jpeg', 'png'])) {
                            return new HtmlString(
                                '<div style="margin-top:8px">'
                                . '<img src="' . $url . '" style="width:100%;max-height:450px;object-fit:contain;border-radius:8px;border:1px solid #e5e7eb;background:#f9fafb;display:block;" />'
                                . '<a href="' . $url . '" target="_blank" style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:6px 14px;background:#2563eb;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;">🔍 Voir en grand</a>'
                                . '</div>'
                            );
                        }

                        // PDF via Google Docs Viewer — fonctionne même en local
                        $googleUrl = 'https://docs.google.com/viewer?url=' . urlencode($url) . '&embedded=true';
                        return new HtmlString(
                            '<div style="margin-top:8px">'
                            . '<iframe src="' . $googleUrl . '" style="width:100%;height:600px;border:1px solid #e5e7eb;border-radius:8px;background:#f9fafb;" frameborder="0"></iframe>'
                            . '<div style="margin-top:8px;display:flex;gap:8px;">'
                            . '<a href="' . $url . '" target="_blank" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;background:#2563eb;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;">🔍 Ouvrir le PDF</a>'
                            . '<a href="' . $url . '" download style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;background:#6b7280;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;">⬇️ Télécharger</a>'
                            . '</div>'
                            . '</div>'
                        );
                    })
                    ->visible(fn ($record) => $record && $record->role === 'producteur'),

                // ✅ Document grossiste
                Placeholder::make('document_grossiste_view')
                    ->label('📄 RCCM / CNI (Grossiste)')
                    ->content(function ($record) {
                        if (!$record || !$record->document_grossiste)
                            return new HtmlString('<span style="color:#9ca3af">Aucun document fourni</span>');
                        $url = asset('storage/' . $record->document_grossiste);
                        $ext = strtolower(pathinfo($record->document_grossiste, PATHINFO_EXTENSION));

                        if (in_array($ext, ['jpg', 'jpeg', 'png'])) {
                            return new HtmlString(
                                '<div style="margin-top:8px">'
                                . '<img src="' . $url . '" style="width:100%;max-height:450px;object-fit:contain;border-radius:8px;border:1px solid #e5e7eb;background:#f9fafb;display:block;" />'
                                . '<a href="' . $url . '" target="_blank" style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:6px 14px;background:#7c3aed;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;">🔍 Voir en grand</a>'
                                . '</div>'
                            );
                        }

                        // PDF via Google Docs Viewer
                        $googleUrl = 'https://docs.google.com/viewer?url=' . urlencode($url) . '&embedded=true';
                        return new HtmlString(
                            '<div style="margin-top:8px">'
                            . '<iframe src="' . $googleUrl . '" style="width:100%;height:600px;border:1px solid #e5e7eb;border-radius:8px;background:#f9fafb;" frameborder="0"></iframe>'
                            . '<div style="margin-top:8px;display:flex;gap:8px;">'
                            . '<a href="' . $url . '" target="_blank" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;background:#7c3aed;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;">🔍 Ouvrir le PDF</a>'
                            . '<a href="' . $url . '" download style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;background:#6b7280;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;">⬇️ Télécharger</a>'
                            . '</div>'
                            . '</div>'
                        );
                    })
                    ->visible(fn ($record) => $record && $record->role === 'grossiste'),
            ]);
    }
}