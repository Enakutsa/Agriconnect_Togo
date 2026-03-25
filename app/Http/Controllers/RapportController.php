<?php

namespace App\Http\Controllers;

use App\Models\Utilisateur;
use App\Models\Commande;
use App\Models\Produit;
use App\Models\Transaction;
use Barryvdh\DomPDF\Facade\Pdf;

class RapportController extends Controller
{
    public function genererRapport()
    {
        // ─── Utilisateurs ───────────────────────────────────────
        $totalUtilisateurs  = Utilisateur::count();
        $totalProducteurs   = Utilisateur::where('role', 'producteur')->where('statut', 'actif')->count();
        $totalGrossistes    = Utilisateur::where('role', 'grossiste')->where('statut', 'actif')->count();
        $totalConsommateurs = Utilisateur::where('role', 'consommateur')->where('statut', 'actif')->count();
        $enAttente          = Utilisateur::where('statut', 'en_attente')->count();

        // ─── Commandes ──────────────────────────────────────────
        $totalCommandes     = Commande::count();
        $commandesAttente   = Commande::where('statut', 'en_attente')->count();
        $commandesValidees  = Commande::where('statut', 'validee')->count();
        $commandesLivrees   = Commande::where('statut', 'livree')->count();
        $commandesAnnulees  = Commande::where('statut', 'annulee')->count();

        // ─── Produits ───────────────────────────────────────────
        $totalProduits      = Produit::count();
        $produitsDispos     = Produit::where('statut', 'disponible')->count();
        $produitsEpuises    = Produit::where('statut', 'epuise')->count();

        // ─── Revenus ────────────────────────────────────────────
        $revenuTotal = Transaction::where('statut', 'validee')->sum('montant');
        $revenuMois  = Transaction::where('statut', 'validee')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('montant');

        // ─── Top 5 clients ──────────────────────────────────────
        $topClients = Utilisateur::withCount('commandes')
            ->whereIn('role', ['consommateur', 'grossiste'])
            ->where('utilisateurs.statut', 'actif')
            ->orderByDesc('commandes_count')
            ->limit(5)
            ->get();

        // ─── Top 5 producteurs ──────────────────────────────────
        $topProducteurs = Utilisateur::withCount('produits')
            ->where('role', 'producteur')
            ->where('utilisateurs.statut', 'actif')
            ->orderByDesc('produits_count')
            ->limit(5)
            ->get();

        // ─── Commandes par mois (6 derniers mois) ───────────────
        $commandesParMois = [];
        for ($i = 5; $i >= 0; $i--) {
            $date  = now()->subMonths($i);
            $count = Commande::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();
            $commandesParMois[] = [
                'mois'  => $date->format('M Y'),
                'total' => $count,
            ];
        }

        $data = compact(
            'totalUtilisateurs', 'totalProducteurs', 'totalGrossistes',
            'totalConsommateurs', 'enAttente',
            'totalCommandes', 'commandesAttente', 'commandesValidees',
            'commandesLivrees', 'commandesAnnulees',
            'totalProduits', 'produitsDispos', 'produitsEpuises',
            'revenuTotal', 'revenuMois',
            'topClients', 'topProducteurs', 'commandesParMois'
        );

        $pdf = Pdf::loadView('rapports.rapport-global', $data)
            ->setPaper('a4', 'portrait');

        return $pdf->download('rapport-agriconnect-' . now()->format('Y-m-d') . '.pdf');
    }
}