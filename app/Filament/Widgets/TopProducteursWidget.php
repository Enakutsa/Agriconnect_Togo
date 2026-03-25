<?php

namespace App\Filament\Widgets;

use App\Models\Commande;
use App\Models\Transaction;
use App\Models\Utilisateur;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget as BaseWidget;

class TopProducteursWidget extends BaseWidget
{
    protected static ?int $sort = 3;
    protected int | string | array $columnSpan = 'full';

    public static function getHeading(): string
    {
        return '🌾 Producteurs les plus performants';
    }

    public function table(Table $table): Table
    {
        return $table
            ->query(
                Utilisateur::withCount([
                    'produits',
                    'commandesRecues' => fn ($q) => $q->whereIn('commandes.statut', ['validee', 'livree'])
                ])
                    ->where('role', 'producteur')
                    ->where('utilisateurs.statut', 'actif')
                    ->orderByDesc('commandes_recues_count')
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

                TextColumn::make('produits_count')
                    ->label('Produits publiés')
                    ->badge()
                    ->color('info')
                    ->sortable(),

                TextColumn::make('commandes_recues_count')
                    ->label('Commandes traitées')
                    ->badge()
                    ->color('success')
                    ->sortable(),

                TextColumn::make('revenu_total')
                    ->label('Revenu total')
                    ->getStateUsing(fn ($record) =>
                        number_format(
                            Transaction::where('producteur_id', $record->id)
                                ->where('statut', 'validee')
                                ->sum('montant'),
                            0, ',', ' '
                        ) . ' FCFA'
                    ),

                TextColumn::make('localisation')
                    ->label('Localisation')
                    ->default('—'),
            ])
            ->paginated(false);
    }
}