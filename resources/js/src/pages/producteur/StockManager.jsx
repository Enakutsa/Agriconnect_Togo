import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Package, LogOut, RefreshCw, Menu, X, BarChart2, Calendar } from 'lucide-react';
import produitService from '../../services/produit.service';
import authService    from '../../services/auth.service';
import { useAuth }    from '../../hooks/useAuth';
import NotificationBell from '../../components/NotificationBell';
import '../../assets/styles/pages/stock.css';

const MOTIFS_ENTREE = ['Nouvelle récolte','Achat de stock','Retour de commande',"Correction d'inventaire",'Don reçu','Autre'];
const MOTIFS_SORTIE = ['Vente directe','Perte / Détérioration','Don','Consommation personnelle',"Correction d'inventaire",'Autre'];

// ✅ Calculer stats par période
const calcStats = (mouvements, periode) => {
    const now = new Date();
    const filtered = mouvements.filter(m => {
        const d = new Date(m.created_at || m.date);
        if (periode === 'semaine') {
            const debut = new Date(now); debut.setDate(now.getDate() - 7);
            return d >= debut;
        } else if (periode === 'mois') {
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        } else { // année
            return d.getFullYear() === now.getFullYear();
        }
    });
    return {
        totalEntree: filtered.filter(m => m.type === 'entree').reduce((s, m) => s + parseFloat(m.quantite), 0),
        totalSortie: filtered.filter(m => m.type === 'sortie').reduce((s, m) => s + parseFloat(m.quantite), 0),
        coutTotal:   filtered.reduce((s, m) => s + (parseFloat(m.cout_total) || 0), 0),
        count:       filtered.length,
    };
};

export default function StockManager() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits,        setProduits]        = useState([]);
    const [loading,         setLoading]         = useState(true);
    const [loadingHist,     setLoadingHist]     = useState(false);
    const [menuOpen,        setMenuOpen]        = useState(false);
    const [selectedProduit, setSelectedProduit] = useState(null);
    const [type,            setType]            = useState('entree');
    const [quantite,        setQuantite]        = useState('');
    const [motif,           setMotif]           = useState('');
    const [coutUnitaire,    setCoutUnitaire]    = useState('');
    const [submitting,      setSubmitting]      = useState(false);
    const [success,         setSuccess]         = useState(null);
    const [error,           setError]           = useState('');
    const [historique,      setHistorique]      = useState([]);
    const [statsData,       setStatsData]       = useState(null);
    const [activePeriode,   setActivePeriode]   = useState('mois');
    const [activeView,      setActiveView]      = useState('historique'); // 'historique' | 'stats'

    useEffect(() => {
        produitService.mesProduits()
            .then(res => setProduits(Array.isArray(res.data) ? res.data : []))
            .catch(() => setProduits([]))
            .finally(() => setLoading(false));
    }, []);

    // ✅ Charger historique depuis API quand on clique un produit
    const chargerHistorique = async (produit) => {
        setLoadingHist(true);
        try {
            const res  = await produitService.historiqueStock(produit.id);
            const data = res.data;
            setHistorique(data.mouvements || []);
            setStatsData({
                total_entree: data.total_entree,
                total_sortie: data.total_sortie,
                cout_total:   data.cout_total,
                stock_actuel: data.stock_actuel,
                unite:        data.unite,
                mouvements:   data.mouvements || [],
            });
        } catch {
            setHistorique([]);
            setStatsData(null);
        } finally {
            setLoadingHist(false);
        }
    };

    const handleSelectProduit = async (p) => {
        setSelectedProduit(p);
        setSuccess(null);
        setError('');
        setQuantite('');
        setMotif('');
        setCoutUnitaire('');
        await chargerHistorique(p);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(null);
        if (!selectedProduit) { setError('Veuillez sélectionner un produit.'); return; }
        if (!motif)           { setError('Veuillez indiquer un motif.'); return; }

        setSubmitting(true);
        try {
            const res = await produitService.mouvementStock(selectedProduit.id, {
                type,
                quantite:      parseFloat(quantite),
                motif,
                cout_unitaire: coutUnitaire ? parseFloat(coutUnitaire) : null,
            });
            setSuccess(res.data);
            setProduits(prev => prev.map(p => p.id === selectedProduit.id ? res.data.produit : p));
            setSelectedProduit(res.data.produit);
            setQuantite('');
            setMotif('');
            setCoutUnitaire('');
            // ✅ Recharger l'historique complet
            await chargerHistorique(res.data.produit);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors du mouvement de stock.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const unite = selectedProduit?.unite || 'kg';
    const stats = statsData ? calcStats(statsData.mouvements, activePeriode) : null;

    const getStockClass = (q) => {
        if (q <= 0)  return 'out';
        if (q <= 10) return 'low';
        return 'ok';
    };

    return (
        <div className="sk-layout">
            {/* HEADER */}
            <header className="sk-header">
                <div className="sk-header-inner">
                    <Link to="/" className="sk-logo">
                        <div className="sk-logo-box">AC</div>
                        <div>
                            <p className="sk-logo-title">AgriConnect</p>
                            <p className="sk-logo-sub">Togo</p>
                        </div>
                    </Link>
                    <nav className="sk-nav">
                        <Link to="/producteur"         className="sk-nav-link">Tableau de bord</Link>
                        <Link to="/producteur/publier" className="sk-nav-link">Publier</Link>
                        <Link to="/producteur/commandes" className="sk-nav-link">Commandes</Link>
                        <Link to="/producteur/ventes"  className="sk-nav-link">Ventes</Link>
                        <Link to="/producteur/stock"   className="sk-nav-link active">Stock</Link>
                        <Link to="/profil"             className="sk-nav-link">Profil</Link>
                    </nav>
                    <div className="sk-header-actions">
                        <span className="sk-user-name">👨‍🌾 {user?.prenom} {user?.nom}</span>
                        <NotificationBell />
                        <button onClick={handleLogout} className="sk-logout-btn">
                            <LogOut size={14} /> Déconnexion
                        </button>
                    </div>
                    <button className="sk-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
                {menuOpen && (
                    <div className="sk-mobile-menu">
                        <Link to="/producteur">Tableau de bord</Link>
                        <Link to="/producteur/publier">Publier</Link>
                        <Link to="/producteur/commandes">Commandes</Link>
                        <Link to="/producteur/ventes">Ventes</Link>
                        <Link to="/producteur/stock">Stock</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="sk-main">
                <div className="sk-breadcrumb">
                    <Link to="/producteur" className="sk-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>
                <div className="sk-page-title">
                    <h1>Gestion des stocks</h1>
                    <p>Enregistrez vos entrées et sorties de stock pour suivre vos coûts et disponibilités</p>
                </div>

                <div className="sk-grid">
                    {/* ── COLONNE GAUCHE ── */}
                    <div>
                        {/* Sélection produit */}
                        <div className="sk-card">
                            <div className="sk-card-header">
                                <h2><Package size={16} color="#16a34a" /> &nbsp;1. Choisir un produit</h2>
                            </div>
                            <div className="sk-card-body">
                                {loading ? (
                                    <div className="sk-loading"><div className="sk-spinner" /><p>Chargement...</p></div>
                                ) : produits.length === 0 ? (
                                    <div className="sk-empty">
                                        <Package size={36} color="#d1d5db" />
                                        <p>Aucun produit publié</p>
                                    </div>
                                ) : (
                                    <div className="sk-produit-list">
                                        {produits.map(p => (
                                            <button key={p.id} onClick={() => handleSelectProduit(p)}
                                                className={`sk-produit-btn ${selectedProduit?.id === p.id ? 'selected' : ''}`}>
                                                <div>
                                                    <p className="sk-produit-nom">{p.nom}</p>
                                                    <p className="sk-produit-marche">📍 {p.marche}</p>
                                                </div>
                                                <div className="sk-produit-stock">
                                                    <p className={`sk-produit-stock-qty ${getStockClass(p.quantite)}`}>
                                                        {p.quantite} {p.unite || 'kg'}
                                                    </p>
                                                    <p className="sk-produit-stock-label">en stock</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Formulaire mouvement */}
                        {selectedProduit && (
                            <div className="sk-card">
                                <div className="sk-card-header">
                                    <h2>
                                        {type === 'entree' ? <TrendingUp size={16} color="#16a34a" /> : <TrendingDown size={16} color="#dc2626" />}
                                        &nbsp;2. Mouvement — {selectedProduit.nom}
                                    </h2>
                                </div>
                                <div className="sk-card-body">
                                    {error   && <div className="sk-alert error">⚠️ {error}</div>}
                                    {success && (
                                        <div className="sk-alert success">
                                            ✅ {success.message}<br />
                                            Stock : <strong>{success.stock_avant} → {success.stock_apres} {success.unite}</strong>
                                            {success.cout_total && <> — Coût : <strong>{parseFloat(success.cout_total).toLocaleString()} FCFA</strong></>}
                                        </div>
                                    )}
                                    <form onSubmit={handleSubmit} className="sk-form">
                                        <div className="sk-type-grid">
                                            <button type="button" onClick={() => { setType('entree'); setMotif(''); }}
                                                className={`sk-type-btn ${type === 'entree' ? 'entree' : ''}`}>
                                                <TrendingUp size={18} /> Entrée
                                            </button>
                                            <button type="button" onClick={() => { setType('sortie'); setMotif(''); }}
                                                className={`sk-type-btn ${type === 'sortie' ? 'sortie' : ''}`}>
                                                <TrendingDown size={18} /> Sortie
                                            </button>
                                        </div>
                                        <div className="sk-form-group">
                                            <label className="sk-label">Quantité ({unite}) *</label>
                                            <input type="number" min="0.5" step="0.5" placeholder="Ex: 50"
                                                value={quantite} onChange={e => setQuantite(e.target.value)}
                                                required className="sk-input" />
                                            {type === 'sortie' && (
                                                <p className="sk-hint">Stock disponible : <strong>{selectedProduit.quantite} {unite}</strong></p>
                                            )}
                                        </div>
                                        <div className="sk-form-group">
                                            <label className="sk-label">Motif *</label>
                                            <select value={motif} onChange={e => setMotif(e.target.value)} required className="sk-select">
                                                <option value="">-- Sélectionnez un motif --</option>
                                                {(type === 'entree' ? MOTIFS_ENTREE : MOTIFS_SORTIE).map(m => (
                                                    <option key={m} value={m}>{m}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="sk-form-group">
                                            <label className="sk-label">
                                                Coût unitaire FCFA/{unite}
                                                <span className="sk-label-optional"> (optionnel)</span>
                                            </label>
                                            <input type="number" min="0" step="1" placeholder="Ex: 150"
                                                value={coutUnitaire} onChange={e => setCoutUnitaire(e.target.value)}
                                                className="sk-input" />
                                            {coutUnitaire && quantite && (
                                                <p className="sk-hint green">
                                                    💰 Coût total : {(parseFloat(coutUnitaire) * parseFloat(quantite)).toLocaleString()} FCFA
                                                </p>
                                            )}
                                        </div>
                                        <button type="submit" disabled={submitting} className={`sk-btn-submit ${type}`}>
                                            {submitting ? <><RefreshCw size={16} /> Enregistrement...</>
                                                : type === 'entree' ? <><TrendingUp size={16} /> Enregistrer l'entrée</>
                                                : <><TrendingDown size={16} /> Enregistrer la sortie</>}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── COLONNE DROITE ── */}
                    <div>
                        {!selectedProduit ? (
                            <div className="sk-card">
                                <div className="sk-card-body">
                                    <div className="sk-empty">
                                        <Package size={40} color="#d1d5db" />
                                        <p>Sélectionnez un produit</p>
                                        <p className="small">pour voir son historique et ses statistiques</p>
                                    </div>
                                </div>
                            </div>
                        ) : loadingHist ? (
                            <div className="sk-card">
                                <div className="sk-card-body">
                                    <div className="sk-loading"><div className="sk-spinner" /><p>Chargement...</p></div>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* TABS Historique / Stats */}
                                <div className="sk-card" style={{marginBottom:'16px'}}>
                                    <div style={{display:'flex', borderBottom:'1px solid #f3f4f6'}}>
                                        <button onClick={() => setActiveView('historique')} style={{
                                            flex:1, padding:'12px', border:'none', background: activeView==='historique' ? '#f0fdf4' : '#fff',
                                            color: activeView==='historique' ? '#16a34a' : '#6b7280',
                                            fontWeight: activeView==='historique' ? '700' : '500',
                                            cursor:'pointer', fontSize:'13px', borderBottom: activeView==='historique' ? '2px solid #16a34a' : '2px solid transparent'
                                        }}>
                                            <Package size={14} style={{marginRight:'6px'}} />
                                            Historique
                                        </button>
                                        <button onClick={() => setActiveView('stats')} style={{
                                            flex:1, padding:'12px', border:'none', background: activeView==='stats' ? '#f0fdf4' : '#fff',
                                            color: activeView==='stats' ? '#16a34a' : '#6b7280',
                                            fontWeight: activeView==='stats' ? '700' : '500',
                                            cursor:'pointer', fontSize:'13px', borderBottom: activeView==='stats' ? '2px solid #16a34a' : '2px solid transparent'
                                        }}>
                                            <BarChart2 size={14} style={{marginRight:'6px'}} />
                                            Statistiques
                                        </button>
                                    </div>

                                    {/* ── VUE HISTORIQUE ── */}
                                    {activeView === 'historique' && (
                                        <div className="sk-card-body">
                                            <p style={{fontSize:'13px', fontWeight:'600', color:'#374151', marginBottom:'12px'}}>
                                                📦 {selectedProduit.nom} — Stock actuel : <strong style={{color:'#16a34a'}}>{statsData?.stock_actuel} {statsData?.unite}</strong>
                                            </p>
                                            {historique.length === 0 ? (
                                                <div className="sk-empty">
                                                    <Package size={36} color="#d1d5db" />
                                                    <p>Aucun mouvement enregistré</p>
                                                </div>
                                            ) : (
                                                <div className="sk-historique-list">
                                                    {historique.map((h, i) => (
                                                        <div key={i} className={`sk-historique-item ${h.type}`}>
                                                            <div className="sk-historique-left">
                                                                <div className={`sk-historique-type ${h.type}`}>
                                                                    {h.type === 'entree' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                                                    {h.type === 'entree' ? 'Entrée' : 'Sortie'}
                                                                </div>
                                                                <p className="sk-historique-motif">{h.motif}</p>
                                                                <p className="sk-historique-date">
                                                                    {h.created_at
                                                                        ? new Date(h.created_at).toLocaleString('fr-FR')
                                                                        : h.date}
                                                                </p>
                                                            </div>
                                                            <div className="sk-historique-right">
                                                                <p className={`sk-historique-qty ${h.type}`}>
                                                                    {h.type === 'entree' ? '+' : '-'}{parseFloat(h.quantite)} {h.unite || statsData?.unite}
                                                                </p>
                                                                <p className="sk-historique-stock">
                                                                    {parseFloat(h.stock_avant)} → {parseFloat(h.stock_apres)}
                                                                </p>
                                                                {h.cout_total && (
                                                                    <p className="sk-historique-cout">
                                                                        {parseFloat(h.cout_total).toLocaleString()} FCFA
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* ── VUE STATISTIQUES ── */}
                                    {activeView === 'stats' && statsData && (
                                        <div className="sk-card-body">
                                            {/* Sélecteur période */}
                                            <div style={{display:'flex', gap:'8px', marginBottom:'16px'}}>
                                                {[
                                                    { key:'semaine', label:'Cette semaine' },
                                                    { key:'mois',    label:'Ce mois' },
                                                    { key:'annee',   label:'Cette année' },
                                                ].map(p => (
                                                    <button key={p.key} onClick={() => setActivePeriode(p.key)} style={{
                                                        padding:'6px 14px', borderRadius:'8px', border:'1.5px solid',
                                                        borderColor: activePeriode === p.key ? '#16a34a' : '#e5e7eb',
                                                        background: activePeriode === p.key ? '#f0fdf4' : '#fff',
                                                        color: activePeriode === p.key ? '#16a34a' : '#6b7280',
                                                        fontWeight: activePeriode === p.key ? '700' : '500',
                                                        fontSize:'12px', cursor:'pointer'
                                                    }}>
                                                        <Calendar size={12} style={{marginRight:'4px'}} />
                                                        {p.label}
                                                    </button>
                                                ))}
                                            </div>

                                            {/* Stats cards */}
                                            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'16px'}}>
                                                <div style={{background:'#f0fdf4', borderRadius:'10px', padding:'14px', border:'1px solid #bbf7d0'}}>
                                                    <p style={{fontSize:'12px', color:'#6b7280', marginBottom:'4px'}}>Total entré</p>
                                                    <p style={{fontSize:'1.4rem', fontWeight:'800', color:'#16a34a'}}>
                                                        +{stats?.totalEntree.toFixed(2)} {statsData.unite}
                                                    </p>
                                                </div>
                                                <div style={{background:'#fef2f2', borderRadius:'10px', padding:'14px', border:'1px solid #fecaca'}}>
                                                    <p style={{fontSize:'12px', color:'#6b7280', marginBottom:'4px'}}>Total sorti</p>
                                                    <p style={{fontSize:'1.4rem', fontWeight:'800', color:'#dc2626'}}>
                                                        -{stats?.totalSortie.toFixed(2)} {statsData.unite}
                                                    </p>
                                                </div>
                                                <div style={{background:'#fffbeb', borderRadius:'10px', padding:'14px', border:'1px solid #fde68a'}}>
                                                    <p style={{fontSize:'12px', color:'#6b7280', marginBottom:'4px'}}>Coût total</p>
                                                    <p style={{fontSize:'1.1rem', fontWeight:'800', color:'#d97706'}}>
                                                        {stats?.coutTotal.toLocaleString()} FCFA
                                                    </p>
                                                </div>
                                                <div style={{background:'#eff6ff', borderRadius:'10px', padding:'14px', border:'1px solid #bfdbfe'}}>
                                                    <p style={{fontSize:'12px', color:'#6b7280', marginBottom:'4px'}}>Mouvements</p>
                                                    <p style={{fontSize:'1.4rem', fontWeight:'800', color:'#2563eb'}}>
                                                        {stats?.count}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Totaux globaux */}
                                            <div style={{background:'#f9fafb', borderRadius:'10px', padding:'14px', border:'1px solid #e5e7eb'}}>
                                                <p style={{fontSize:'13px', fontWeight:'700', color:'#374151', marginBottom:'8px'}}>📊 Totaux globaux (depuis le début)</p>
                                                <div style={{display:'flex', justifyContent:'space-between', marginBottom:'4px'}}>
                                                    <span style={{fontSize:'13px', color:'#6b7280'}}>Total entré</span>
                                                    <span style={{fontSize:'13px', fontWeight:'700', color:'#16a34a'}}>+{parseFloat(statsData.total_entree).toFixed(2)} {statsData.unite}</span>
                                                </div>
                                                <div style={{display:'flex', justifyContent:'space-between', marginBottom:'4px'}}>
                                                    <span style={{fontSize:'13px', color:'#6b7280'}}>Total sorti</span>
                                                    <span style={{fontSize:'13px', fontWeight:'700', color:'#dc2626'}}>-{parseFloat(statsData.total_sortie).toFixed(2)} {statsData.unite}</span>
                                                </div>
                                                <div style={{display:'flex', justifyContent:'space-between', marginBottom:'4px'}}>
                                                    <span style={{fontSize:'13px', color:'#6b7280'}}>Coût total investi</span>
                                                    <span style={{fontSize:'13px', fontWeight:'700', color:'#d97706'}}>{parseFloat(statsData.cout_total || 0).toLocaleString()} FCFA</span>
                                                </div>
                                                <div style={{display:'flex', justifyContent:'space-between', paddingTop:'8px', borderTop:'1px solid #e5e7eb'}}>
                                                    <span style={{fontSize:'13px', fontWeight:'700', color:'#374151'}}>Stock actuel</span>
                                                    <span style={{fontSize:'13px', fontWeight:'800', color:'#16a34a'}}>{statsData.stock_actuel} {statsData.unite}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}