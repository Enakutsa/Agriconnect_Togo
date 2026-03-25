<?php

namespace App\Filament\Pages;

use Filament\Pages\Page;
use Filament\Actions\Action;
use App\Models\Utilisateur;
use App\Models\Commande;
use App\Models\Produit;
use App\Models\Transaction;

class RapportPage extends Page
{
    protected static ?string $navigationLabel = '📊 Rapport PDF';
    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-document-chart-bar';
    protected static ?string $title           = 'Rapport Global d\'Activité';
    protected static ?int    $navigationSort  = 10;
    protected string $view = 'filament.pages.rapport-page';

    protected function getHeaderActions(): array
    {
        return [
            Action::make('telecharger')
                ->label('⬇️ Télécharger le PDF')
                ->color('success')
                ->url(route('admin.rapport.pdf'))
                ->openUrlInNewTab(),
        ];
    }

    public function getViewData(): array
    {
        return [
            'totalUtilisateurs'  => Utilisateur::count(),
            'totalProducteurs'   => Utilisateur::where('role', 'producteur')->where('statut', 'actif')->count(),
            'totalGrossistes'    => Utilisateur::where('role', 'grossiste')->where('statut', 'actif')->count(),
            'totalConsommateurs' => Utilisateur::where('role', 'consommateur')->where('statut', 'actif')->count(),
            'enAttente'          => Utilisateur::where('statut', 'en_attente')->count(),
            'totalCommandes'     => Commande::count(),
            'commandesAttente'   => Commande::where('statut', 'en_attente')->count(),
            'commandesValidees'  => Commande::where('statut', 'validee')->count(),
            'commandesLivrees'   => Commande::where('statut', 'livree')->count(),
            'totalProduits'      => Produit::count(),
            'revenuTotal'        => Transaction::where('statut', 'validee')->sum('montant'),
            'revenuMois'         => Transaction::where('statut', 'validee')
                ->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->sum('montant'),
        ];
    }
}