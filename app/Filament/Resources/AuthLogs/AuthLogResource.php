<?php

namespace App\Filament\Resources\AuthLogs;

use App\Filament\Resources\AuthLogs\Pages\CreateAuthLog;
use App\Filament\Resources\AuthLogs\Pages\EditAuthLog;
use App\Filament\Resources\AuthLogs\Pages\ListAuthLogs;
use App\Filament\Resources\AuthLogs\Schemas\AuthLogForm;
use App\Filament\Resources\AuthLogs\Tables\AuthLogsTable;
use App\Models\AuthLog;
use BackedEnum;
use UnitEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Table;

class AuthLogResource extends Resource
{
    protected static ?string $model = AuthLog::class;
    protected static string|BackedEnum|null $navigationIcon = 'heroicon-o-shield-check';
    protected static ?string $navigationLabel = 'Journaux d\'activité';
    protected static string|UnitEnum|null $navigationGroup = 'Sécurité';
    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return AuthLogForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return AuthLogsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index'  => ListAuthLogs::route('/'),
            'create' => CreateAuthLog::route('/create'),
            'edit'   => EditAuthLog::route('/{record}/edit'),
        ];
    }
}