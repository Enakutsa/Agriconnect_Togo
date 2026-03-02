<?php

namespace App\Filament\Resources;

use App\Models\Utilisateur;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Schemas\Schema;
use Filament\Forms;
use BackedEnum;
use App\Filament\Resources\UtilisateurResource\Pages;

class UtilisateurResource extends Resource
{
    protected static ?string $model = Utilisateur::class;

    // ✅ Correction : type string|BackedEnum|null
    protected static string|BackedEnum|null $navigationIcon = 'heroicon-o-user-group';

    protected static ?string $recordTitleAttribute = 'email';

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->schema([
                Forms\Components\TextInput::make('nom')->required(),
                Forms\Components\TextInput::make('prenom')->required(),
                Forms\Components\TextInput::make('email')->email()->required(),
                Forms\Components\Select::make('role')
                    ->options([
                        'producteur' => 'Producteur',
                        'consommateur' => 'Consommateur',
                        'grossiste' => 'Grossiste',
                        'administrateur' => 'Administrateur',
                    ])
                    ->required(),
                Forms\Components\Select::make('statut')
                    ->options([
                        'en_attente' => 'En attente',
                        'actif' => 'Actif',
                        'suspendu' => 'Suspendu',
                    ])
                    ->required(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('id')->sortable(),
                Tables\Columns\TextColumn::make('nom')->searchable(),
                Tables\Columns\TextColumn::make('prenom')->searchable(),
                Tables\Columns\TextColumn::make('email')->searchable(),
                Tables\Columns\BadgeColumn::make('role')
                    ->colors([
                        'primary' => 'administrateur',
                        'success' => 'producteur',
                        'warning' => 'grossiste',
                        'info' => 'consommateur',
                    ]),
                Tables\Columns\BadgeColumn::make('statut')
                    ->colors([
                        'danger' => 'en_attente',
                        'success' => 'actif',
                        'warning' => 'suspendu',
                    ]),
                Tables\Columns\TextColumn::make('created_at')->dateTime(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('role')
                    ->options([
                        'producteur' => 'Producteur',
                        'consommateur' => 'Consommateur',
                        'grossiste' => 'Grossiste',
                        'administrateur' => 'Administrateur',
                    ]),
                Tables\Filters\SelectFilter::make('statut')
                    ->options([
                        'en_attente' => 'En attente',
                        'actif' => 'Actif',
                        'suspendu' => 'Suspendu',
                    ]),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
                Tables\Actions\Action::make('activer')
                    ->label('Activer Producteur')
                    ->visible(fn ($record) => $record->role === 'producteur' && $record->statut === 'en_attente')
                    ->action(fn ($record) => $record->update(['statut' => 'actif'])),
                Tables\Actions\Action::make('suspendre')
                    ->label('Suspendre')
                    ->visible(fn ($record) => $record->statut === 'actif')
                    ->action(fn ($record) => $record->update(['statut' => 'suspendu'])),
            ]);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListUtilisateurs::route('/'),
            'create' => Pages\CreateUtilisateur::route('/create'),
            'edit' => Pages\EditUtilisateur::route('/{record}/edit'),
        ];
    }
}
