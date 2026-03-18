import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Package, TrendingUp, ShoppingBag,
    LogOut, Menu, X, Calendar
} from 'lucide-react';
import produitService    from '../../services/produit.service';
import commandeService   from '../../services/commande.service';
import authService       from '../../services/auth.service';
import { useAuth }       from '../../hooks/useAuth';
import '../../assets/styles/pages/sales-history.css';

const getImageSrc = (p) => {
    if (p?.image_url) return p.image_url;
    if (p?.image)     return `http://localhost:8000/storage/${p.image}`;
    return null;
};

const ImageProduit = ({ src, alt }) => {
    const [err, setErr] = useState(false);
    if (!src || err) {
        return (
            <div className="sh-img-placeholder">
                <Package size={18} color="#9ca3af" />
            </div>
        );
    }
    return <img src={src} alt={alt} onError={() => setErr(true)} />;
};

const STATUTS = {
    en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
    validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
    livree:     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
    annulee:    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
};

export default function SalesHistory() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits,        setProduits]        = useState([]);
    const [commandes,       setCommandes]       = useState([]);
    const [loadingProduits, setLoadingProduits] = useState(true);
    const [loadingVentes,   setLoadingVentes]   = useState(true);
    const [activeTab,       setActiveTab]       = useState('commandes');
    const [menuOpen,        setMenuOpen]        = useState(false);

    useEffect(() => {
        // Charger mes produits
        produitService.mesProduits()
            .then(r => setProduits(Array.isArray(r.data) ? r.data : []))
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));

        // Charger commandes reçues
        commandeService.commandesRecues()
            .then(r => setCommandes(Array.isArray(r.data) ? r.data : []))
            .catch(() => setCommandes([]))
            .finally(() => setLoadingVentes(false));
    }, []);

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    // ✅ Stats calculées
    const commandesLivrees  = commandes.filter(c => c.statut === 'livree');
    const commandesValidees = commandes.filter(c => c.statut === 'validee');
    const commandesAttente  = commandes.filter(c => c.statut === 'en_attente');

    const revenuRealise = commandesLivrees.reduce((sum, c) => {
        const m = Number(c.montant ?? 0);
        return sum + (isNaN(m) ? 0 : m);
    }, 0);

    const revenuEnCours = commandesValidees.reduce((sum, c) => {
        const m = Number(c.montant ?? 0);
        return sum + (isNaN(m) ? 0 : m);
    }, 0);

    const volumeVendu = commandesLivrees.reduce((sum, c) => {
        return sum + (Number(c.quantite) || 0);
    }, 0);

    // ✅ Ventes par produit
    const ventesByProduit = produits.map(p => {
        const commandesProduit = commandes.filter(
            c => c.produit_id === p.id || c.produit?.id === p.id
        );
        const livrees = commandesProduit.filter(c => c.statut === 'livree');
        const revenu  = livrees.reduce((s, c) => s + (Number(c.montant) || 0), 0);
        const volume  = livrees.reduce((s, c) => s + (Number(c.quantite) || 0), 0);
        return { ...p, nbCommandes: commandesProduit.length, revenu, volume };
    }).sort((a, b) => b.revenu - a.revenu);

    return (
        <div className="sh-layout">

            {/* HEADER */}
            <header className="sh-header">
                <div className="sh-header-inner">
                    <Link to="/" className="sh-logo">
                        <div className="sh-logo-box">AC</div>
                        <div>
                            <p className="sh-logo-title">AgriConnect</p>
                            <p className="sh-logo-sub">Togo</p>
                        </div>
                    </Link>
                    <nav className="sh-nav">
                        <Link to="/producteur"         className="sh-nav-link">Tableau de bord</Link>
                        <Link to="/producteur/publier" className="sh-nav-link">Publier un produit</Link>
                        <Link to="/producteur/ventes"  className="sh-nav-link active">Historique ventes</Link>
                        <Link to="/profil"             className="sh-nav-link">Profil</Link>
                    </nav>
                    <div className="sh-header-actions">
                        <span className="sh-user-name">👨‍🌾 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="sh-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>
                    <button className="sh-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
                {menuOpen && (
                    <div className="sh-mobile-menu">
                        <Link to="/producteur">Tableau de bord</Link>
                        <Link to="/producteur/publier">Publier un produit</Link>
                        <Link to="/producteur/ventes">Historique ventes</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="sh-main">

                <div className="sh-breadcrumb">
                    <Link to="/producteur" className="sh-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

                <div className="sh-page-title">
                    <h1>Historique des ventes</h1>
                    <p>Suivez vos performances de vente et vos transactions</p>
                </div>

                {/* STATS */}
                <div className="sh-stats-grid">
                    <div className="sh-stat-card">
                        <div>
                            <p className="sh-stat-label">Revenu réalisé</p>
                            <p className="sh-stat-value" style={{fontSize:'1.2rem'}}>
                                {loadingVentes ? '...' : `${revenuRealise.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="sh-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <TrendingUp size={24} />
                        </div>
                    </div>
                    <div className="sh-stat-card">
                        <div>
                            <p className="sh-stat-label">En cours (validées)</p>
                            <p className="sh-stat-value" style={{fontSize:'1.2rem'}}>
                                {loadingVentes ? '...' : `${revenuEnCours.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="sh-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <ShoppingBag size={24} />
                        </div>
                    </div>
                    <div className="sh-stat-card">
                        <div>
                            <p className="sh-stat-label">Volume vendu</p>
                            <p className="sh-stat-value">
                                {loadingVentes ? '...' : `${volumeVendu.toLocaleString()} kg`}
                            </p>
                        </div>
                        <div className="sh-stat-icon" style={{background:'#faf5ff', color:'#9333ea'}}>
                            <Package size={24} />
                        </div>
                    </div>
                    <div className="sh-stat-card">
                        <div>
                            <p className="sh-stat-label">Commandes en attente</p>
                            <p className="sh-stat-value">{loadingVentes ? '...' : commandesAttente.length}</p>
                        </div>
                        <div className="sh-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Calendar size={24} />
                        </div>
                    </div>
                </div>

                {/* TABS */}
                <div className="sh-card">
                    <div className="sh-tabs">
                        {[
                            { key: 'commandes', label: `Toutes les commandes (${commandes.length})` },
                            { key: 'produits',  label: `Ventes par produit (${produits.length})`    },
                        ].map(t => (
                            <button
                                key={t.key}
                                onClick={() => setActiveTab(t.key)}
                                className={`sh-tab ${activeTab === t.key ? 'active' : ''}`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="sh-card-body">

                        {/* ✅ TAB : COMMANDES */}
                        {activeTab === 'commandes' && (
                            loadingVentes ? (
                                <div className="sh-skeletons">
                                    {[1,2,3].map(i => <div key={i} className="sh-skeleton" />)}
                                </div>
                            ) : commandes.length === 0 ? (
                                <div className="sh-empty">
                                    <ShoppingBag size={48} color="#d1d5db" />
                                    <p>Aucune commande reçue pour le moment</p>
                                </div>
                            ) : (
                                <div className="sh-table-wrap">
                                    <table className="sh-table">
                                        <thead>
                                            <tr>
                                                <th>Produit</th>
                                                <th>Acheteur</th>
                                                <th>Rôle</th>
                                                <th>Quantité</th>
                                                <th>Montant</th>
                                                <th>Date</th>
                                                <th>Statut</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {commandes.map(c => {
                                                const s = STATUTS[c.statut] || STATUTS.en_attente;
                                                const montant = Number(c.montant ?? 0);
                                                return (
                                                    <tr key={c.id}>
                                                        <td>
                                                            <div className="sh-table-produit">
                                                                <ImageProduit
                                                                    src={getImageSrc(c.produit)}
                                                                    alt={c.produit?.nom}
                                                                />
                                                                <span>{c.produit?.nom}</span>
                                                            </div>
                                                        </td>
                                                        <td>{c.acheteur?.prenom} {c.acheteur?.nom}</td>
                                                        <td>
                                                            <span className={`sh-role-badge ${c.acheteur?.role}`}>
                                                                {c.acheteur?.role === 'grossiste' ? '🏢 Grossiste' : '🛒 Conso.'}
                                                            </span>
                                                        </td>
                                                        <td>{c.quantite} {c.produit?.unite || 'kg'}</td>
                                                        <td className="sh-montant">
                                                            {isNaN(montant) ? '—' : montant.toLocaleString()} FCFA
                                                        </td>
                                                        <td className="sh-date">
                                                            {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                                        </td>
                                                        <td>
                                                            <span className="sh-badge"
                                                                style={{color: s.color, background: s.bg}}>
                                                                {s.text}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        )}

                        {/* ✅ TAB : VENTES PAR PRODUIT */}
                        {activeTab === 'produits' && (
                            loadingProduits ? (
                                <div className="sh-skeletons">
                                    {[1,2,3].map(i => <div key={i} className="sh-skeleton" />)}
                                </div>
                            ) : ventesByProduit.length === 0 ? (
                                <div className="sh-empty">
                                    <Package size={48} color="#d1d5db" />
                                    <p>Aucun produit publié pour le moment</p>
                                </div>
                            ) : (
                                <div className="sh-table-wrap">
                                    <table className="sh-table">
                                        <thead>
                                            <tr>
                                                <th>Produit</th>
                                                <th>Stock restant</th>
                                                <th>Commandes</th>
                                                <th>Volume vendu</th>
                                                <th>Revenu généré</th>
                                                <th>Statut</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {ventesByProduit.map(p => (
                                                <tr key={p.id}>
                                                    <td>
                                                        <div className="sh-table-produit">
                                                            <ImageProduit
                                                                src={getImageSrc(p)}
                                                                alt={p.nom}
                                                            />
                                                            <div>
                                                                <p className="sh-prod-nom">{p.nom}</p>
                                                                <p className="sh-prod-marche">📍 {p.marche}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>{p.quantite} {p.unite || 'kg'}</td>
                                                    <td>
                                                        <span className="sh-count-badge">
                                                            {p.nbCommandes}
                                                        </span>
                                                    </td>
                                                    <td>{p.volume} kg</td>
                                                    <td className="sh-montant">
                                                        {p.revenu.toLocaleString()} FCFA
                                                    </td>
                                                    <td>
                                                        <span className={`sh-statut-prod ${p.statut}`}>
                                                            {p.statut === 'disponible' ? 'Disponible'
                                                           : p.statut === 'epuise'    ? 'Épuisé'
                                                           : 'Suspendu'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}