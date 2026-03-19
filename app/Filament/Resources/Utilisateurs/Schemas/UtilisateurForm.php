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
                        return new HtmlString("<div style='margin-top:8px'><img src='{$url}' style='max-width:300px;max-height:200px;border-radius:8px;border:1px solid #e5e7eb;'/><br/><a href='{$url}' target='_blank' style='display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:6px 14px;background:#16a34a;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;'>🔍 Voir en grand</a></div>");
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
                        if (in_array($ext, ['jpg','jpeg','png']))
                            return new HtmlString("<div style='margin-top:8px'><img src='{$url}' style='max-width:300px;max-height:200px;border-radius:8px;'/><br/><a href='{$url}' target='_blank' style='display:inline-flex;margin-top:8px;padding:6px 14px;background:#2563eb;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;'>🔍 Voir en grand</a></div>");
                        return new HtmlString("<a href='{$url}' target='_blank' style='display:inline-flex;margin-top:8px;padding:8px 16px;background:#2563eb;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;'>📄 Télécharger le PDF</a>");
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
                        if (in_array($ext, ['jpg','jpeg','png']))
                            return new HtmlString("<div style='margin-top:8px'><img src='{$url}' style='max-width:300px;max-height:200px;border-radius:8px;'/><br/><a href='{$url}' target='_blank' style='display:inline-flex;margin-top:8px;padding:6px 14px;background:#7c3aed;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;'>🔍 Voir en grand</a></div>");
                        return new HtmlString("<a href='{$url}' target='_blank' style='display:inline-flex;margin-top:8px;padding:8px 16px;background:#7c3aed;color:white;border-radius:6px;font-size:13px;text-decoration:none;font-weight:600;'>📄 Télécharger le PDF</a>");
                    })
                    ->visible(fn ($record) => $record && $record->role === 'grossiste'),
            ]);
    }
}