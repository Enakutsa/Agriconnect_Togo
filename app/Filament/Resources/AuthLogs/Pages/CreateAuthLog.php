<?php

namespace App\Filament\Resources\AuthLogs\Pages;

use App\Filament\Resources\AuthLogs\AuthLogResource;
use Filament\Resources\Pages\CreateRecord;

class CreateAuthLog extends CreateRecord
{
    protected static string $resource = AuthLogResource::class;
}
