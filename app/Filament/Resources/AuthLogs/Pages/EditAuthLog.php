<?php

namespace App\Filament\Resources\AuthLogs\Pages;

use App\Filament\Resources\AuthLogs\AuthLogResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditAuthLog extends EditRecord
{
    protected static string $resource = AuthLogResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
