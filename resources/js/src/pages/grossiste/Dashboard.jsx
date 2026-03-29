import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Package, TrendingUp, ShoppingCart,
    LogOut, Menu, X, Clock, CheckCircle
} from 'lucide-react';
import produitService  from '../../services/produit.service';
import commandeService from '../../services/commande.service';
import authService     from '../../services/auth.service';
import { useAuth }        from '../../hooks/useAuth';
import NotificationBell   from '../../components/NotificationBell';
import '../../assets/styles/pages/grossiste.css';

const getImageSrc = (p) => {
    if (p?.image_url) return p.image_url;
    if (p?.image)     return `http://localhost:8000/storage/${p.image}`;
    return null;
};

const ImageProduit = ({ src, alt, className }) => {
    const [erreur, setErreur] = useState(false);
    if (!src || erreur) {
        return (
            <div className={`${className} gros-img-placeholder`}>
                <Package size={20} color="#9ca3af" />
            </div>
        );
    }
    return <img src={src} alt={alt} className={className} onError={() => setErreur(true)} />;
};

const STATUTS = {
    en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
    validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
    livree:     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
    annulee:    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
};

export default function GrossisteDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits,         setProduits]         = useState([]);
    const [commandes,        setCommandes]        = useState([]);
    const [loadingProduits,  setLoadingProduits]  = useState(true);
    const [loadingCommandes, setLoadingCommandes] = useState(true);
    const [menuOpen,         setMenuOpen]         = useState(false);

    useEffect(() => {
        produitService.index()
            .then(res => {
                const data = Array.isArray(res.data) ? res.data : [];
                setProduits(data.filter(p => p.statut === 'disponible' && p.quantite >= 50));
            })
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));

        commandeService.mesCommandes()
            .then(res => setCommandes(Array.isArray(res.data) ? res.data : []))
            .catch(() => setCommandes([]))
            .finally(() => setLoadingCommandes(false));
    }, []);

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const montantTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => {
            const m = Number(c.montant ?? 0);
            return sum + (isNaN(m) ? 0 : m);
        }, 0);

    const volumeTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => sum + (Number(c.quantite) || 0), 0);

    return (
        <div className="gros-layout">

            {/* HEADER */}
            <header className="gros-header">
                <div className="gros-header-inner">
                    <Link to="/" className="gros-logo">
                        <div className="gros-logo-box">AC</div>
                        <div>
                            <p className="gros-logo-title">AgriConnect</p>
                            <p className="gros-logo-sub">Togo</p>
                        </div>
                    </Link>

                    {/* ✅ Nav avec Stats & Planifier */}
                    <nav className="gros-nav">
                        <Link to="/grossiste"           className="gros-nav-link active">Tableau de bord</Link>
                        <Link to="/produits"            className="gros-nav-link">Catalogue</Link>
                        <Link to="/grossiste/commandes" className="gros-nav-link">Mes commandes</Link>
                        <Link to="/grossiste/stats"     className="gros-nav-link">Stats & Planifier</Link>
                        <Link to="/messages"            className="gros-nav-link">💬 Messages</Link>
                        <Link to="/profil"              className="gros-nav-link">Profil</Link>
                    </nav>

                    <div className="gros-header-actions">
                        <span className="gros-user-name">🏢 {user?.prenom} {user?.nom}</span>
                        <NotificationBell />
                        <button onClick={handleLogout} className="gros-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="gros-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* ✅ Mobile menu avec Stats & Planifier */}
                {menuOpen && (
                    <div className="gros-mobile-menu">
                        <Link to="/grossiste">Tableau de bord</Link>
                        <Link to="/produits">Catalogue</Link>
                        <Link to="/grossiste/commandes">Mes commandes</Link>
                        <Link to="/grossiste/stats">Stats & Planifier</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="gros-main">

                <div className="gros-page-title">
                    <h1>Tableau de bord Grossiste</h1>
                    <p>Bienvenue <strong>{user?.prenom}</strong> ! Gérez vos approvisionnements en grande quantité.</p>
                </div>

                {/* STATS */}
                <div className="gros-stats-grid">
                    <div className="gros-stat-card">
                        <div>
                            <p className="gros-stat-label">Total commandes</p>
                            <p className="gros-stat-value">{loadingCommandes ? '...' : commandes.length}</p>
                        </div>
                        <div className="gros-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <Package size={24} />
                        </div>
                    </div>
                    <div className="gros-stat-card">
                        <div>
                            <p className="gros-stat-label">Volume total acheté</p>
                            <p className="gros-stat-value" style={{fontSize:'1.4rem'}}>
                                {loadingCommandes ? '...' : `${volumeTotal.toLocaleString()} kg`}
                            </p>
                        </div>
                        <div className="gros-stat-icon" style={{background:'#faf5ff', color:'#9333ea'}}>
                            <ShoppingCart size={24} />
                        </div>
                    </div>
                    <div className="gros-stat-card">
                        <div>
                            <p className="gros-stat-label">Dépenses totales</p>
                            <p className="gros-stat-value" style={{fontSize:'1.2rem'}}>
                                {loadingCommandes ? '...' : `${montantTotal.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="gros-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <TrendingUp size={24} />
                        </div>
                    </div>
                    <div className="gros-stat-card">
                        <div>
                            <p className="gros-stat-label">En attente</p>
                            <p className="gros-stat-value">
                                {loadingCommandes ? '...' : commandes.filter(c => c.statut === 'en_attente').length}
                            </p>
                        </div>
                        <div className="gros-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Clock size={24} />
                        </div>
                    </div>
                </div>

                {/* GRILLE */}
                <div className="gros-grid">

                    {/* COLONNE PRINCIPALE */}
                    <div className="gros-col-main">

                        {/* PRODUITS EN GROS */}
                        <div className="gros-card">
                            <div className="gros-card-header">
                                <h2>Produits disponibles en grande quantité</h2>
                                <Link to="/produits" className="gros-voir-tout">Voir tout →</Link>
                            </div>
                            <div className="gros-card-body">
                                {loadingProduits ? (
                                    <div className="gros-skeletons">
                                        {[1,2,3].map(i => <div key={i} className="gros-skeleton" style={{height:'60px'}} />)}
                                    </div>
                                ) : produits.length === 0 ? (
                                    <div className="gros-empty">
                                        <Package size={48} color="#d1d5db" />
                                        <p>Aucun produit en grande quantité disponible</p>
                                        <Link to="/produits" className="gros-btn-explorer">
                                            Voir tous les produits
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="gros-table-wrap">
                                        <table className="gros-table">
                                            <thead>
                                                <tr>
                                                    <th>Produit</th>
                                                    <th>Producteur</th>
                                                    <th>Prix</th>
                                                    <th>Stock</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {produits.slice(0, 8).map(p => (
                                                    <tr key={p.id}>
                                                        <td>
                                                            <div className="gros-table-produit">
                                                                <ImageProduit
                                                                    src={getImageSrc(p)}
                                                                    alt={p.nom}
                                                                    className="gros-table-img"
                                                                />
                                                                <div>
                                                                    <p className="gros-table-nom">{p.nom}</p>
                                                                    <p className="gros-table-marche">📍 {p.marche}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="gros-table-producteur">
                                                            {p.producteur?.prenom} {p.producteur?.nom}
                                                        </td>
                                                        <td className="gros-table-prix">
                                                            {Number(p.prix).toLocaleString()} FCFA/{p.unite || 'kg'}
                                                        </td>
                                                        <td>
                                                            <span className="gros-stock-badge">
                                                                {p.quantite} {p.unite || 'kg'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <Link to={`/produits/${p.id}`} className="gros-btn-commander">
                                                                Commander
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* COMMANDES RÉCENTES */}
                        <div className="gros-card">
                            <div className="gros-card-header">
                                <h2>Mes commandes récentes</h2>
                                <Link to="/grossiste/commandes" className="gros-voir-tout">Voir tout →</Link>
                            </div>
                            <div className="gros-card-body">
                                {loadingCommandes ? (
                                    <div className="gros-skeletons">
                                        {[1,2,3].map(i => <div key={i} className="gros-skeleton" style={{height:'70px'}} />)}
                                    </div>
                                ) : commandes.length === 0 ? (
                                    <div className="gros-empty">
                                        <ShoppingCart size={48} color="#d1d5db" />
                                        <p>Aucune commande pour le moment</p>
                                        <Link to="/produits" className="gros-btn-explorer">
                                            Explorer le catalogue
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="gros-table-wrap">
                                        <table className="gros-table">
                                            <thead>
                                                <tr>
                                                    <th>Produit</th>
                                                    <th>Quantité</th>
                                                    <th>Montant</th>
                                                    <th>Date</th>
                                                    <th>Statut</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {commandes.slice(0, 6).map(c => {
                                                    const s       = STATUTS[c.statut] || STATUTS.en_attente;
                                                    const montant = Number(c.montant ?? 0);
                                                    return (
                                                        <tr key={c.id}>
                                                            <td className="gros-table-nom">{c.produit?.nom}</td>
                                                            <td>{c.quantite} kg</td>
                                                            <td className="gros-table-prix">
                                                                {isNaN(montant) ? '—' : montant.toLocaleString()} FCFA
                                                            </td>
                                                            <td className="gros-table-date">
                                                                {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                                            </td>
                                                            <td>
                                                                <span className="gros-badge"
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
                                )}
                            </div>
                        </div>
                    </div>

                    {/* COLONNE DROITE */}
                    <div className="gros-col-side">

                        {/* RÉSUMÉ COMMANDES */}
                        <div className="gros-card">
                            <div className="gros-card-header">
                                <h2>Résumé commandes</h2>
                            </div>
                            <div className="gros-card-body">
                                <div className="gros-resume-list">
                                    {Object.entries(STATUTS).map(([key, val]) => (
                                        <div key={key} className="gros-resume-item">
                                            <span className="gros-resume-label">{val.text}</span>
                                            <span className="gros-resume-count"
                                                style={{color: val.color, background: val.bg}}>
                                                {commandes.filter(c => c.statut === key).length}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* ✅ ACTIONS RAPIDES avec Stats & Planifier */}
                        <div className="gros-card">
                            <div className="gros-card-header">
                                <h2>Actions rapides</h2>
                            </div>
                            <div className="gros-card-body">
                                <div className="gros-actions-list">
                                    <Link to="/produits" className="gros-quick-action">
                                        <Package size={18} color="#16a34a" />
                                        <span>Parcourir le catalogue</span>
                                    </Link>
                                    <Link to="/grossiste/commandes" className="gros-quick-action">
                                        <ShoppingCart size={18} color="#2563eb" />
                                        <span>Voir mes commandes</span>
                                    </Link>
                                    {/* ✅ NEW */}
                                    <Link to="/grossiste/stats" className="gros-quick-action">
                                        <TrendingUp size={18} color="#d97706" />
                                        <span>Stats & Planifier un achat</span>
                                    </Link>
                                    <Link to="/profil" className="gros-quick-action">
                                        <CheckCircle size={18} color="#9333ea" />
                                        <span>Modifier mon profil</span>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* GRANDS STOCKS */}
                        <div className="gros-card">
                            <div className="gros-card-header">
                                <h2>Grands stocks disponibles</h2>
                            </div>
                            <div className="gros-card-body">
                                {loadingProduits ? (
                                    <div className="gros-skeletons">
                                        {[1,2,3].map(i => <div key={i} className="gros-skeleton" style={{height:'60px'}} />)}
                                    </div>
                                ) : produits.length === 0 ? (
                                    <p style={{color:'#9ca3af', fontSize:'13px', textAlign:'center', padding:'16px 0'}}>
                                        Aucune opportunité disponible
                                    </p>
                                ) : (
                                    <div className="gros-opportunites">
                                        {produits.slice(0, 4).map(p => (
                                            <div key={p.id} className="gros-opportunite-item">
                                                <div className="gros-opportunite-info">
                                                    <p className="gros-opportunite-nom">{p.nom}</p>
                                                    <p className="gros-opportunite-detail">
                                                        {p.quantite} kg — {Number(p.prix).toLocaleString()} FCFA/{p.unite || 'kg'}
                                                    </p>
                                                    <p className="gros-opportunite-marche">📍 {p.marche}</p>
                                                </div>
                                                <Link to={`/produits/${p.id}`} className="gros-btn-voir">
                                                    Voir
                                                </Link>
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