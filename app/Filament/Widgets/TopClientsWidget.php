<?php

namespace App\Filament\Widgets;

use App\Models\Commande;
use App\Models\Produit;
use App\Models\Utilisateur;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget as BaseWidget;

class TopClientsWidget extends BaseWidget
{
    protected static ?int $sort = 2;
    protected int | string | array $columnSpan = 'full';

    public static function getHeading(): string
    {
        return '🏆 Clients les plus actifs';
    }

    public function table(Table $table): Table
    {
        return $table
            ->query(
                Utilisateur::withCount('commandes')
                    ->whereIn('role', ['consommateur', 'grossiste'])
                    ->where('utilisateurs.statut', 'actif')
                    ->orderByDesc('commandes_count')
                    ->limit(5)
            )
            ->columns([
                TextColumn::make('prenom')
                    ->label('Prénom')
                    ->searchable(),

                TextColumn::make('nom')
                    ->label('Nom')
                    ->searchable(),

                TextColumn::make('email')
                    ->label('Email')
                    ->searchable(),

                TextColumn::make('role')
                    ->label('Rôle')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'grossiste'   => 'info',
                        'consommateur'=> 'success',
                        default       => 'gray',
                    }),

                TextColumn::make('commandes_count')
                    ->label('Nb commandes')
                    ->badge()
                    ->color('warning')
                    ->sortable(),

                TextColumn::make('montant_total')
                    ->label('Montant total')
                    ->getStateUsing(fn ($record) =>
                        number_format(
                            Commande::where('acheteur_id', $record->id)
                                ->whereIn('statut', ['validee', 'livree'])
                                ->sum('montant'),
                            0, ',', ' '
                        ) . ' FCFA'
                    ),

                TextColumn::make('created_at')
                    ->label('Inscrit le')
                    ->date('d/m/Y')
                    ->sortable(),
            ])
            ->paginated(false);
    }
}