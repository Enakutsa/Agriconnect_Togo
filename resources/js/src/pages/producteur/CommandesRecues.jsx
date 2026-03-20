import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Package, ShoppingBag, CheckCircle,
    Truck, Clock, XCircle, LogOut, Menu, X, Search,
    Users, Store, AlertCircle
} from 'lucide-react';
import commandeService from '../../services/commande.service';
import authService     from '../../services/auth.service';
import { useAuth }        from '../../hooks/useAuth';
import NotificationBell   from '../../components/NotificationBell';
import '../../assets/styles/pages/commandes-recues.css';

const STATUTS = {
    en_attente: { text: 'En attente',  color: '#d97706', bg: '#fffbeb', icon: <Clock size={12}/> },
    validee:    { text: 'Validée',     color: '#16a34a', bg: '#f0fdf4', icon: <CheckCircle size={12}/> },
    livree:     { text: 'Livrée',      color: '#2563eb', bg: '#eff6ff', icon: <Truck size={12}/> },
    annulee:    { text: 'Annulée',     color: '#dc2626', bg: '#fef2f2', icon: <XCircle size={12}/> },
};

const getImageSrc = (c) => {
    if (c.produit?.image_url) return c.produit.image_url;
    if (c.produit?.image)     return `http://localhost:8000/storage/${c.produit.image}`;
    return null;
};

const ImageProduit = ({ src, alt }) => {
    const [err, setErr] = useState(false);
    if (!src || err) {
        return (
            <div className="cr-img-placeholder">
                <Package size={24} color="#9ca3af" />
            </div>
        );
    }
    return <img src={src} alt={alt} className="cr-commande-photo" onError={() => setErr(true)} />;
};

export default function CommandesRecues() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [commandes,  setCommandes]  = useState([]);
    const [loadingId,   setLoadingId]   = useState(null);
    const [loading,    setLoading]    = useState(true);
    const [activeTab,  setActiveTab]  = useState('all');
    const [search,     setSearch]     = useState('');
    const [validantId, setValidantId] = useState(null);
    const [livrantId,  setLivrantId]  = useState(null);
    const [menuOpen,   setMenuOpen]   = useState(false);

    useEffect(() => {
        commandeService.commandesRecues()
            .then(r => setCommandes(Array.isArray(r.data) ? r.data : []))
            .catch(() => setCommandes([]))
            .finally(() => setLoading(false));
    }, []);

    const handleValider = async (id) => {
        setValidantId(id);
        try {
            await commandeService.valider(id);
            setCommandes(prev => prev.map(c => c.id === id ? { ...c, statut: 'validee' } : c));
        } catch (e) {
            alert(e.response?.data?.message || 'Erreur validation.');
        } finally { setValidantId(null); }
    };

    const handleLivrer = async (id) => {
        setLivrantId(id);
        try {
            await commandeService.livrer(id);
            setCommandes(prev => prev.map(c => c.id === id ? { ...c, statut: 'livree' } : c));
        } catch (e) {
            alert(e.response?.data?.message || 'Erreur livraison.');
        } finally { setLivrantId(null); }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const filtered = {
        all:          commandes,
        en_attente:   commandes.filter(c => c.statut === 'en_attente'),
        validee:      commandes.filter(c => c.statut === 'validee'),
        livree:       commandes.filter(c => c.statut === 'livree'),
        annulee:      commandes.filter(c => c.statut === 'annulee'),
        consommateur: commandes.filter(c => c.acheteur?.role === 'consommateur'),
        grossiste:    commandes.filter(c => c.acheteur?.role === 'grossiste'),
    };

    const displayed = (filtered[activeTab] || commandes).filter(c => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            c.produit?.nom?.toLowerCase().includes(q) ||
            c.acheteur?.nom?.toLowerCase().includes(q) ||
            c.acheteur?.prenom?.toLowerCase().includes(q) ||
            String(c.id).includes(q)
        );
    });

    const revenuTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => sum + Number(c.montant ?? 0), 0);

    const nbAttente = filtered.en_attente.length;

    const TABS = [
        { key: 'all',          label: 'Toutes',        count: commandes.length,              icon: <ShoppingBag size={13}/> },
        { key: 'en_attente',   label: 'En attente',    count: filtered.en_attente.length,    icon: <Clock size={13}/> },
        { key: 'validee',      label: 'Validées',      count: filtered.validee.length,       icon: <CheckCircle size={13}/> },
        { key: 'livree',       label: 'Livrées',       count: filtered.livree.length,        icon: <Truck size={13}/> },
        { key: 'annulee',      label: 'Annulées',      count: filtered.annulee.length,       icon: <XCircle size={13}/> },
        { key: 'consommateur', label: 'Consommateurs', count: filtered.consommateur.length,  icon: <Users size={13}/> },
        { key: 'grossiste',    label: 'Grossistes',    count: filtered.grossiste.length,     icon: <Store size={13}/> },
    ];

    return (
        <div className="cr-layout">

            {/* HEADER */}
            <header className="cr-header">
                <div className="cr-header-inner">
                    <Link to="/" className="cr-logo">
                        <div className="cr-logo-box">AC</div>
                        <div>
                            <p className="cr-logo-title">AgriConnect</p>
                            <p className="cr-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="cr-nav">
                        <Link to="/producteur"           className="cr-nav-link">Tableau de bord</Link>
                        <Link to="/producteur/publier"   className="cr-nav-link">Publier</Link>
                        <Link to="/producteur/commandes" className="cr-nav-link active">Commandes</Link>
                        <Link to="/producteur/ventes"    className="cr-nav-link">Ventes</Link>
                        <Link to="/producteur/stock"     className="cr-nav-link">Stock</Link>
                        <Link to="/profil"               className="cr-nav-link">Profil</Link>
                    </nav>

                    <div className="cr-header-actions">
                        <span className="cr-user-name">👨‍🌾 {user?.prenom} {user?.nom}</span>
                        <NotificationBell />
                        <button onClick={handleLogout} className="cr-logout-btn">
                            <LogOut size={14} /> Déconnexion
                        </button>
                    </div>

                    <button className="cr-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <div className="cr-mobile-menu">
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

            <main className="cr-main">

                {/* BREADCRUMB */}
                <div className="cr-breadcrumb">
                    <Link to="/producteur" className="cr-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

                {/* PAGE HEADER */}
                <div className="cr-page-header">
                    <div>
                        <h1>Commandes reçues</h1>
                        <p>Gérez toutes les commandes de vos acheteurs en un seul endroit</p>
                    </div>
                    {nbAttente > 0 && (
                        <div className="cr-badge-attente">
                            <AlertCircle size={15} />
                            {nbAttente} commande{nbAttente > 1 ? 's' : ''} en attente
                        </div>
                    )}
                </div>

                {/* STATS */}
                <div className="cr-stats-grid">
                    <div className="cr-stat-card">
                        <div>
                            <p className="cr-stat-label">Total commandes</p>
                            <p className="cr-stat-value">{loading ? '...' : commandes.length}</p>
                        </div>
                        <div className="cr-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <ShoppingBag size={22} />
                        </div>
                    </div>
                    <div className="cr-stat-card">
                        <div>
                            <p className="cr-stat-label">En attente</p>
                            <p className="cr-stat-value">{loading ? '...' : nbAttente}</p>
                        </div>
                        <div className="cr-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Clock size={22} />
                        </div>
                    </div>
                    <div className="cr-stat-card">
                        <div>
                            <p className="cr-stat-label">Livrées</p>
                            <p className="cr-stat-value">{loading ? '...' : filtered.livree.length}</p>
                        </div>
                        <div className="cr-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <Truck size={22} />
                        </div>
                    </div>
                    <div className="cr-stat-card">
                        <div>
                            <p className="cr-stat-label">Revenu total</p>
                            <p className="cr-stat-value" style={{fontSize:'1.1rem'}}>
                                {loading ? '...' : `${revenuTotal.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="cr-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <CheckCircle size={22} />
                        </div>
                    </div>
                </div>

                {/* TOOLBAR */}
                <div className="cr-toolbar">
                    <div className="cr-search-wrap">
                        <Search size={16} className="cr-search-icon" />
                        <input
                            type="text"
                            placeholder="Rechercher par produit, acheteur ou n° commande..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="cr-search-input"
                        />
                    </div>
                    {search && (
                        <span className="cr-count-label">
                            {displayed.length} résultat{displayed.length > 1 ? 's' : ''}
                        </span>
                    )}
                </div>

                {/* LISTE */}
                <div className="cr-tabs-wrap">

                    {/* TABS */}
                    <div className="cr-tabs">
                        {TABS.map(t => (
                            <button
                                key={t.key}
                                onClick={() => setActiveTab(t.key)}
                                className={`cr-tab ${activeTab === t.key ? 'active' : ''}`}
                            >
                                {t.icon}
                                {t.label}
                                <span className="cr-tab-pill">{t.count}</span>
                            </button>
                        ))}
                    </div>

                    {/* COMMANDES */}
                    {loading ? (
                        <div className="cr-skeletons">
                            {[1,2,3].map(i => <div key={i} className="cr-skeleton" />)}
                        </div>
                    ) : displayed.length === 0 ? (
                        <div className="cr-empty">
                            <ShoppingBag size={56} color="#d1d5db" />
                            <p>Aucune commande trouvée</p>
                            <p className="small">
                                {search ? 'Essayez avec d\'autres mots-clés' : 'Aucune commande dans cette catégorie'}
                            </p>
                        </div>
                    ) : (
                        displayed.map(c => {
                            const s      = STATUTS[c.statut] || STATUTS.en_attente;
                            const role   = c.acheteur?.role ?? '';
                            const montant = Number(c.montant ?? 0);
                            const unite  = c.produit?.unite || 'kg';

                            return (
                                <div key={c.id} className={`cr-commande-item ${c.statut}`}>
                                    <ImageProduit src={getImageSrc(c)} alt={c.produit?.nom} />

                                    <div className="cr-commande-info">

                                        {/* TOP */}
                                        <div className="cr-commande-top">
                                            <div>
                                                <p className="cr-commande-produit">{c.produit?.nom}</p>
                                                <p className="cr-commande-id">Commande #{c.id}</p>
                                                <div className="cr-acheteur-row">
                                                    <span className="cr-acheteur-nom">
                                                        👤 {c.acheteur?.prenom} {c.acheteur?.nom}
                                                    </span>
                                                    {c.acheteur?.telephone && (
                                                        <span className="cr-acheteur-tel">
                                                            📞 {c.acheteur.telephone}
                                                        </span>
                                                    )}
                                                    <span className={`cr-role-badge ${role}`}>
                                                        {role === 'grossiste' ? '🏢 Grossiste' : '🛒 Consommateur'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* STATUT */}
                                            <div
                                                className="cr-statut-badge"
                                                style={{color: s.color, background: s.bg, border: `1px solid ${s.color}30`}}
                                            >
                                                {s.icon} {s.text}
                                            </div>
                                        </div>

                                        {/* META */}
                                        <div className="cr-commande-meta">
                                            <span className="cr-meta-item">
                                                📦 {c.quantite} {unite}
                                            </span>
                                            <span className="cr-meta-item prix">
                                                {isNaN(montant) ? '—' : montant.toLocaleString()} FCFA
                                            </span>
                                            <span className="cr-meta-item">
                                                🗓 {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                            </span>
                                            <span className="cr-paiement-badge">
                                                🚚 Paiement à la livraison
                                            </span>
                                        </div>

                                        {/* ACTIONS */}
                                        <div className="cr-commande-actions">
                                            {c.statut === 'en_attente' && (
                                                <button
                                                    onClick={() => handleValider(c.id)}
                                                    disabled={validantId === c.id}
                                                    className="cr-btn-valider"
                                                >
                                                    <CheckCircle size={15} />
                                                    {validantId === c.id ? 'Validation...' : 'Valider la commande'}
                                                </button>
                                            )}
                                            {c.statut === 'validee' && (
                                                <button
                                                    onClick={() => handleLivrer(c.id)}
                                                    disabled={livrantId === c.id}
                                                    className="cr-btn-livrer"
                                                >
                                                    <Truck size={15} />
                                                    {livrantId === c.id ? 'En cours...' : 'Marquer comme livré'}
                                                </button>
                                            )}
                                            <Link to={`/produits/${c.produit_id}`} className="cr-btn-voir">
                                                <Package size={14} /> Voir le produit
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </main>
        </div>
    );
}