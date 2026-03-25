<x-filament-panels::page>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#16a34a">{{ $totalUtilisateurs }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">👥 Utilisateurs total</div>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#16a34a">{{ $totalProducteurs }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">🌾 Producteurs actifs</div>
        </div>

        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#2563eb">{{ $totalGrossistes }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">🏢 Grossistes actifs</div>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#16a34a">{{ $totalConsommateurs }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">🛒 Consommateurs</div>
        </div>

        <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#ea580c">{{ $totalCommandes }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">📦 Total commandes</div>
        </div>

        <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#ea580c">{{ $commandesAttente }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">⏳ En attente</div>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#16a34a">{{ $commandesValidees }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">✅ Validées</div>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center">
            <div style="font-size:28px;font-weight:bold;color:#16a34a">{{ $commandesLivrees }}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">🚚 Livrées</div>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center;grid-column:span 2">
            <div style="font-size:28px;font-weight:bold;color:#16a34a">{{ number_format($revenuTotal, 0, ',', ' ') }} FCFA</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">💰 Revenu total</div>
        </div>

        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:20px;text-align:center;grid-column:span 2">
            <div style="font-size:28px;font-weight:bold;color:#2563eb">{{ number_format($revenuMois, 0, ',', ' ') }} FCFA</div>
            <div style="font-size:12px;color:#6b7280;margin-top:4px">📅 Revenu ce mois</div>
        </div>

    </div>

    @if($enAttente > 0)
    <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:14px;margin-bottom:16px;color:#9a3412">
        ⚠️ <strong>{{ $enAttente }} compte(s)</strong> en attente de validation — pensez à les vérifier dans la section Utilisateurs.
    </div>
    @endif

    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:20px;text-align:center">
        <p style="color:#6b7280;margin-bottom:12px">Cliquez sur le bouton ci-dessus pour télécharger le rapport complet en PDF avec toutes les statistiques, le top clients et le top producteurs.</p>
        <p style="font-size:12px;color:#9ca3af">Le PDF sera généré avec les données en temps réel.</p>
    </div>

</x-filament-panels::page>