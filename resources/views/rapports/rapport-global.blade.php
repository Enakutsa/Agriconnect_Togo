<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 12px; color: #1f2937; background: #fff; }

        /* ─── Header ─── */
        .header {
            background: #16a34a;
            color: white;
            padding: 24px 30px;
            margin-bottom: 24px;
        }
        .header h1 { font-size: 22px; margin-bottom: 4px; }
        .header p  { font-size: 11px; opacity: 0.85; }
        .header .date { float: right; font-size: 11px; margin-top: -30px; }

        /* ─── Sections ─── */
        .section { margin: 0 30px 20px 30px; }
        .section-title {
            font-size: 14px;
            font-weight: bold;
            color: #16a34a;
            border-bottom: 2px solid #16a34a;
            padding-bottom: 4px;
            margin-bottom: 12px;
        }

        /* ─── Stats cards ─── */
        .stats-grid { display: table; width: 100%; border-collapse: separate; border-spacing: 8px; }
        .stats-row  { display: table-row; }
        .stat-card  {
            display: table-cell;
            width: 25%;
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            border-radius: 8px;
            padding: 12px;
            text-align: center;
        }
        .stat-card .value { font-size: 20px; font-weight: bold; color: #16a34a; }
        .stat-card .label { font-size: 10px; color: #6b7280; margin-top: 4px; }
        .stat-card.orange { background: #fff7ed; border-color: #fed7aa; }
        .stat-card.orange .value { color: #ea580c; }
        .stat-card.blue   { background: #eff6ff; border-color: #bfdbfe; }
        .stat-card.blue   .value { color: #2563eb; }
        .stat-card.red    { background: #fef2f2; border-color: #fecaca; }
        .stat-card.red    .value { color: #dc2626; }

        /* ─── Tables ─── */
        table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
        th {
            background: #16a34a;
            color: white;
            padding: 8px 10px;
            text-align: left;
            font-size: 11px;
        }
        td { padding: 7px 10px; font-size: 11px; border-bottom: 1px solid #e5e7eb; }
        tr:nth-child(even) td { background: #f9fafb; }

        /* ─── Mois chart ─── */
        .bar-chart { margin-top: 8px; }
        .bar-row { display: table; width: 100%; margin-bottom: 6px; }
        .bar-label { display: table-cell; width: 70px; font-size: 10px; color: #6b7280; vertical-align: middle; }
        .bar-wrap  { display: table-cell; vertical-align: middle; }
        .bar       { height: 16px; background: #16a34a; border-radius: 3px; min-width: 4px; }
        .bar-value { display: table-cell; width: 40px; font-size: 10px; color: #374151; vertical-align: middle; padding-left: 6px; }

        /* ─── Footer ─── */
        .footer {
            margin-top: 30px;
            padding: 12px 30px;
            border-top: 1px solid #e5e7eb;
            font-size: 10px;
            color: #9ca3af;
            text-align: center;
        }

        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10px;
            font-weight: bold;
        }
        .badge-green  { background: #dcfce7; color: #166534; }
        .badge-orange { background: #ffedd5; color: #9a3412; }
        .badge-blue   { background: #dbeafe; color: #1e40af; }
    </style>
</head>
<body>

    <!-- Header -->
    <div class="header">
        <h1>📊 Rapport Global d'Activité</h1>
        <p>AgriConnect Togo — Plateforme numérique de gestion des prix agricoles</p>
        <div class="date">Généré le {{ now()->format('d/m/Y à H:i') }}</div>
    </div>

    <!-- 1. Utilisateurs -->
    <div class="section">
        <div class="section-title">👥 Utilisateurs</div>
        <div class="stats-grid">
            <div class="stats-row">
                <div class="stat-card">
                    <div class="value">{{ $totalUtilisateurs }}</div>
                    <div class="label">Total inscrits</div>
                </div>
                <div class="stat-card">
                    <div class="value">{{ $totalProducteurs }}</div>
                    <div class="label">Producteurs actifs</div>
                </div>
                <div class="stat-card blue">
                    <div class="value">{{ $totalGrossistes }}</div>
                    <div class="label">Grossistes actifs</div>
                </div>
                <div class="stat-card">
                    <div class="value">{{ $totalConsommateurs }}</div>
                    <div class="label">Consommateurs</div>
                </div>
            </div>
        </div>
        @if($enAttente > 0)
        <p style="margin-top:8px;color:#ea580c;font-size:11px">
            ⚠️ {{ $enAttente }} compte(s) en attente de validation
        </p>
        @endif
    </div>

    <!-- 2. Commandes -->
    <div class="section">
        <div class="section-title">📦 Commandes</div>
        <div class="stats-grid">
            <div class="stats-row">
                <div class="stat-card">
                    <div class="value">{{ $totalCommandes }}</div>
                    <div class="label">Total commandes</div>
                </div>
                <div class="stat-card orange">
                    <div class="value">{{ $commandesAttente }}</div>
                    <div class="label">En attente</div>
                </div>
                <div class="stat-card">
                    <div class="value">{{ $commandesValidees }}</div>
                    <div class="label">Validées</div>
                </div>
                <div class="stat-card blue">
                    <div class="value">{{ $commandesLivrees }}</div>
                    <div class="label">Livrées</div>
                </div>
            </div>
        </div>
    </div>

    <!-- 3. Revenus -->
    <div class="section">
        <div class="section-title">💰 Revenus</div>
        <div class="stats-grid">
            <div class="stats-row">
                <div class="stat-card">
                    <div class="value">{{ number_format($revenuTotal, 0, ',', ' ') }}</div>
                    <div class="label">Revenu total (FCFA)</div>
                </div>
                <div class="stat-card blue">
                    <div class="value">{{ number_format($revenuMois, 0, ',', ' ') }}</div>
                    <div class="label">Revenu ce mois (FCFA)</div>
                </div>
                <div class="stat-card">
                    <div class="value">{{ $totalProduits }}</div>
                    <div class="label">Produits publiés</div>
                </div>
                <div class="stat-card">
                    <div class="value">{{ $produitsDispos }}</div>
                    <div class="label">Produits disponibles</div>
                </div>
            </div>
        </div>
    </div>

    <!-- 4. Commandes par mois -->
    <div class="section">
        <div class="section-title">📅 Commandes sur les 6 derniers mois</div>
        @php $totaux = array_column($commandesParMois, "total"); $maxCommandes = count($totaux) > 0 ? max($totaux) : 1; $maxCommandes = $maxCommandes == 0 ? 1 : $maxCommandes; @endphp
        <div class="bar-chart">
            @foreach($commandesParMois as $mois)
            <div class="bar-row">
                <div class="bar-label">{{ $mois['mois'] }}</div>
                <div class="bar-wrap">
                    <div class="bar" style="width:{{ min(($mois['total'] / $maxCommandes) * 300, 300) }}px"></div>
                </div>
                <div class="bar-value">{{ $mois['total'] }}</div>
            </div>
            @endforeach
        </div>
    </div>

    <!-- 5. Top clients -->
    <div class="section">
        <div class="section-title">🏆 Top 5 clients les plus actifs</div>
        <table>
            <tr>
                <th>#</th>
                <th>Nom complet</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Nb commandes</th>
            </tr>
            @foreach($topClients as $i => $client)
            <tr>
                <td>{{ $i + 1 }}</td>
                <td>{{ $client->prenom }} {{ $client->nom }}</td>
                <td>{{ $client->email }}</td>
                <td>
                    <span class="badge {{ $client->role === 'grossiste' ? 'badge-blue' : 'badge-green' }}">
                        {{ ucfirst($client->role) }}
                    </span>
                </td>
                <td><strong>{{ $client->commandes_count }}</strong></td>
            </tr>
            @endforeach
        </table>
    </div>

    <!-- 6. Top producteurs -->
    <div class="section">
        <div class="section-title">🌾 Top 5 producteurs les plus actifs</div>
        <table>
            <tr>
                <th>#</th>
                <th>Nom complet</th>
                <th>Email</th>
                <th>Localisation</th>
                <th>Produits publiés</th>
            </tr>
            @foreach($topProducteurs as $i => $prod)
            <tr>
                <td>{{ $i + 1 }}</td>
                <td>{{ $prod->prenom }} {{ $prod->nom }}</td>
                <td>{{ $prod->email }}</td>
                <td>{{ $prod->localisation ?? '—' }}</td>
                <td><strong>{{ $prod->produits_count }}</strong></td>
            </tr>
            @endforeach
        </table>
    </div>

    <!-- Footer -->
    <div class="footer">
        AgriConnect Togo — ESGIS Groupe 3 — Licence 3 IRT — 2025/2026 |
        Rapport généré automatiquement le {{ now()->format('d/m/Y à H:i') }}
    </div>

</body>
</html>