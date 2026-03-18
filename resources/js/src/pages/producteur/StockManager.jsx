import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Package, LogOut, RefreshCw, Menu, X } from 'lucide-react';
import produitService from '../../services/produit.service';
import authService    from '../../services/auth.service';
import { useAuth }    from '../../hooks/useAuth';
import '../../assets/styles/pages/stock.css';

const MOTIFS_ENTREE = [
    'Nouvelle récolte',
    'Achat de stock',
    'Retour de commande',
    "Correction d'inventaire",
    'Don reçu',
    'Autre',
];

const MOTIFS_SORTIE = [
    'Vente directe',
    'Perte / Détérioration',
    'Don',
    'Consommation personnelle',
    "Correction d'inventaire",
    'Autre',
];

export default function StockManager() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits,        setProduits]        = useState([]);
    const [loading,         setLoading]         = useState(true);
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

    useEffect(() => {
        produitService.mesProduits()
            .then(res => setProduits(Array.isArray(res.data) ? res.data : []))
            .catch(() => setProduits([]))
            .finally(() => setLoading(false));
    }, []);

    const handleSelectProduit = (p) => {
        setSelectedProduit(p);
        setSuccess(null);
        setError('');
        setQuantite('');
        setMotif('');
        setCoutUnitaire('');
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
            setHistorique(prev => [{
                type,
                quantite:    parseFloat(quantite),
                motif,
                cout_total:  res.data.cout_total,
                stock_avant: res.data.stock_avant,
                stock_apres: res.data.stock_apres,
                unite:       res.data.unite,
                date:        new Date().toLocaleString('fr-FR'),
                produit_nom: selectedProduit.nom,
            }, ...prev].slice(0, 20));

            setQuantite('');
            setMotif('');
            setCoutUnitaire('');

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
                        <Link to="/producteur/publier" className="sk-nav-link">Publier un produit</Link>
                        <Link to="/producteur/ventes"  className="sk-nav-link">Mes ventes</Link>
                        <Link to="/producteur/stock"   className="sk-nav-link active">Gestion stock</Link>
                        <Link to="/profil"             className="sk-nav-link">Profil</Link>
                    </nav>

                    <div className="sk-header-actions">
                        <span className="sk-user-name">👨‍🌾 {user?.prenom} {user?.nom}</span>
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
                        <Link to="/producteur/publier">Publier un produit</Link>
                        <Link to="/producteur/ventes">Mes ventes</Link>
                        <Link to="/producteur/stock">Gestion stock</Link>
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
                                    <div className="sk-loading">
                                        <div className="sk-spinner" />
                                        <p>Chargement des produits...</p>
                                    </div>
                                ) : produits.length === 0 ? (
                                    <div className="sk-empty">
                                        <Package size={36} color="#d1d5db" />
                                        <p>Aucun produit publié</p>
                                        <p className="small">Publiez d'abord un produit pour gérer son stock</p>
                                    </div>
                                ) : (
                                    <div className="sk-produit-list">
                                        {produits.map(p => (
                                            <button
                                                key={p.id}
                                                onClick={() => handleSelectProduit(p)}
                                                className={`sk-produit-btn ${selectedProduit?.id === p.id ? 'selected' : ''}`}
                                            >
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
                                        {type === 'entree'
                                            ? <TrendingUp size={16} color="#16a34a" />
                                            : <TrendingDown size={16} color="#dc2626" />
                                        }
                                        &nbsp;2. Mouvement — {selectedProduit.nom}
                                    </h2>
                                </div>
                                <div className="sk-card-body">

                                    {error   && <div className="sk-alert error">⚠️ {error}</div>}
                                    {success && (
                                        <div className="sk-alert success">
                                            ✅ {success.message}<br />
                                            Stock : <strong>{success.stock_avant} → {success.stock_apres} {success.unite}</strong>
                                            {success.cout_total && (
                                                <> — Coût : <strong>{success.cout_total.toLocaleString()} FCFA</strong></>
                                            )}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubmit} className="sk-form">

                                        {/* Type */}
                                        <div className="sk-type-grid">
                                            <button
                                                type="button"
                                                onClick={() => { setType('entree'); setMotif(''); }}
                                                className={`sk-type-btn ${type === 'entree' ? 'entree' : ''}`}
                                            >
                                                <TrendingUp size={18} /> Entrée
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => { setType('sortie'); setMotif(''); }}
                                                className={`sk-type-btn ${type === 'sortie' ? 'sortie' : ''}`}
                                            >
                                                <TrendingDown size={18} /> Sortie
                                            </button>
                                        </div>

                                        {/* Quantité */}
                                        <div className="sk-form-group">
                                            <label className="sk-label">Quantité ({unite}) *</label>
                                            <input
                                                type="number"
                                                min="0.5"
                                                step="0.5"
                                                placeholder="Ex: 50"
                                                value={quantite}
                                                onChange={e => setQuantite(e.target.value)}
                                                required
                                                className="sk-input"
                                            />
                                            {type === 'sortie' && (
                                                <p className="sk-hint">
                                                    Stock disponible : <strong>{selectedProduit.quantite} {unite}</strong>
                                                </p>
                                            )}
                                        </div>

                                        {/* Motif */}
                                        <div className="sk-form-group">
                                            <label className="sk-label">Motif *</label>
                                            <select
                                                value={motif}
                                                onChange={e => setMotif(e.target.value)}
                                                required
                                                className="sk-select"
                                            >
                                                <option value="">-- Sélectionnez un motif --</option>
                                                {(type === 'entree' ? MOTIFS_ENTREE : MOTIFS_SORTIE).map(m => (
                                                    <option key={m} value={m}>{m}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Coût unitaire */}
                                        <div className="sk-form-group">
                                            <label className="sk-label">
                                                Coût unitaire FCFA/{unite}
                                                <span className="sk-label-optional"> (optionnel)</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                placeholder="Ex: 150"
                                                value={coutUnitaire}
                                                onChange={e => setCoutUnitaire(e.target.value)}
                                                className="sk-input"
                                            />
                                            {coutUnitaire && quantite && (
                                                <p className="sk-hint green">
                                                    💰 Coût total estimé : {(parseFloat(coutUnitaire) * parseFloat(quantite)).toLocaleString()} FCFA
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className={`sk-btn-submit ${type}`}
                                        >
                                            {submitting ? (
                                                <><RefreshCw size={16} /> Enregistrement...</>
                                            ) : type === 'entree' ? (
                                                <><TrendingUp size={16} /> Enregistrer l'entrée</>
                                            ) : (
                                                <><TrendingDown size={16} /> Enregistrer la sortie</>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── COLONNE DROITE — Historique ── */}
                    <div>
                        <div className="sk-card">
                            <div className="sk-card-header">
                                <h2><Package size={16} color="#16a34a" /> &nbsp;Historique des mouvements</h2>
                            </div>
                            <div className="sk-card-body">
                                {historique.length === 0 ? (
                                    <div className="sk-empty">
                                        <Package size={40} color="#d1d5db" />
                                        <p>Aucun mouvement dans cette session</p>
                                        <p className="small">Les mouvements apparaîtront ici après enregistrement</p>
                                    </div>
                                ) : (
                                    <div className="sk-historique-list">
                                        {historique.map((h, i) => (
                                            <div key={i} className={`sk-historique-item ${h.type}`}>
                                                <div className="sk-historique-left">
                                                    <div className={`sk-historique-type ${h.type}`}>
                                                        {h.type === 'entree'
                                                            ? <TrendingUp size={14} />
                                                            : <TrendingDown size={14} />
                                                        }
                                                        {h.type === 'entree' ? 'Entrée' : 'Sortie'} — {h.produit_nom}
                                                    </div>
                                                    <p className="sk-historique-motif">{h.motif}</p>
                                                    <p className="sk-historique-date">{h.date}</p>
                                                </div>
                                                <div className="sk-historique-right">
                                                    <p className={`sk-historique-qty ${h.type}`}>
                                                        {h.type === 'entree' ? '+' : '-'}{h.quantite} {h.unite}
                                                    </p>
                                                    <p className="sk-historique-stock">
                                                        {h.stock_avant} → {h.stock_apres}
                                                    </p>
                                                    {h.cout_total && (
                                                        <p className="sk-historique-cout">
                                                            {h.cout_total.toLocaleString()} FCFA
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}