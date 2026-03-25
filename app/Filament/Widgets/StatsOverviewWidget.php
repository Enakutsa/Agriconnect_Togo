<?php

namespace App\Filament\Widgets;

use App\Models\Utilisateur;
use App\Models\Commande;
use App\Models\Produit;
use App\Models\Transaction;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StatsOverviewWidget extends BaseWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        // Stats utilisateurs
        $totalUtilisateurs  = Utilisateur::count();
        $totalProducteurs   = Utilisateur::where('role', 'producteur')->where('statut', 'actif')->count();
        $totalGrossistes    = Utilisateur::where('role', 'grossiste')->where('statut', 'actif')->count();
        $totalConsommateurs = Utilisateur::where('role', 'consommateur')->where('statut', 'actif')->count();
        $enAttente          = Utilisateur::where('statut', 'en_attente')->count();

        // Stats commandes
        $totalCommandes    = Commande::count();
        $commandesAttente  = Commande::where('statut', 'en_attente')->count();
        $commandesValidees = Commande::where('statut', 'validee')->count();
        $commandesLivrees  = Commande::where('statut', 'livree')->count();

        // Stats produits
        $totalProduits     = Produit::count();
        $produitsDispos    = Produit::where('statut', 'disponible')->count();

        // Stats revenus
        $revenuTotal = Transaction::where('statut', 'validee')->sum('montant');
        $revenuMois  = Transaction::where('statut', 'validee')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('montant');

        return [
            // ─── Utilisateurs ───────────────────────────────────────
            Stat::make('👥 Utilisateurs total', $totalUtilisateurs)
                ->description($enAttente . ' en attente de validation')
                ->descriptionIcon('heroicon-m-clock')
                ->color($enAttente > 0 ? 'warning' : 'success'),

            Stat::make('🌾 Producteurs actifs', $totalProducteurs)
                ->description($totalGrossistes . ' grossistes actifs')
                ->descriptionIcon('heroicon-m-building-storefront')
                ->color('warning'),

            Stat::make('🛒 Consommateurs', $totalConsommateurs)
                ->description('Comptes actifs')
                ->descriptionIcon('heroicon-m-users')
                ->color('success'),

            // ─── Commandes ──────────────────────────────────────────
            Stat::make('📦 Commandes total', $totalCommandes)
                ->description($commandesAttente . ' en attente')
                ->descriptionIcon('heroicon-m-shopping-bag')
                ->color($commandesAttente > 0 ? 'warning' : 'success'),

            Stat::make('✅ Commandes validées', $commandesValidees)
                ->description($commandesLivrees . ' livrées')
                ->descriptionIcon('heroicon-m-check-circle')
                ->color('success'),

            // ─── Produits ───────────────────────────────────────────
            Stat::make('🥬 Produits publiés', $totalProduits)
                ->description($produitsDispos . ' disponibles')
                ->descriptionIcon('heroicon-m-tag')
                ->color('info'),

            // ─── Revenus ────────────────────────────────────────────
            Stat::make('💰 Revenu total', number_format($revenuTotal, 0, ',', ' ') . ' FCFA')
                ->description('Toutes transactions validées')
                ->descriptionIcon('heroicon-m-banknotes')
                ->color('success'),

            Stat::make('📅 Revenu ce mois', number_format($revenuMois, 0, ',', ' ') . ' FCFA')
                ->description(now()->format('F Y'))
                ->descriptionIcon('heroicon-m-calendar')
                ->color('info'),
        ];
    }
}