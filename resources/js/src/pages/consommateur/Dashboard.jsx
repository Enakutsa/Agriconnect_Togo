import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Clock, CheckCircle, LogOut, Menu, X, Package } from 'lucide-react';
import produitService from '../../services/produit.service';
import commandeService from '../../services/commande.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import NotificationBell   from '../../components/NotificationBell';
import '../../assets/styles/pages/consommateur.css';

const getImageSrc = (p) => {
    if (p?.image_url) return p.image_url;
    if (p?.image)     return `http://localhost:8000/storage/${p.image}`;
    return null;
};

const ImageProduit = ({ src, alt }) => {
    const [erreur, setErreur] = useState(false);
    if (!src || erreur) {
        return (
            <div className="conso-product-img-placeholder">
                <Package size={32} color="#9ca3af" />
            </div>
        );
    }
    return <img src={src} alt={alt} onError={() => setErreur(true)} />;
};

// ✅ Badge statut produit
const StatutBadge = ({ statut }) => {
    const map = {
        disponible: { label: 'Disponible', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
        epuise:     { label: 'Épuisé',     color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
        suspendu:   { label: 'Suspendu',   color: '#6b7280', bg: '#f3f4f6', border: '#e5e7eb' },
    };
    const s = map[statut] || map.suspendu;
    return (
        <span style={{
            fontSize: '10px', fontWeight: 600,
            padding: '2px 7px', borderRadius: '999px',
            color: s.color, background: s.bg,
            border: `1px solid ${s.border}`,
        }}>
            {s.label}
        </span>
    );
};

export default function ConsommateurDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits,         setProduits]         = useState([]);
    const [commandes,        setCommandes]        = useState([]);
    const [searchQuery,      setSearchQuery]      = useState('');
    const [loadingProduits,  setLoadingProduits]  = useState(true);
    const [loadingCommandes, setLoadingCommandes] = useState(true);
    const [searching,        setSearching]        = useState(false);
    const [menuOpen,         setMenuOpen]         = useState(false);

    useEffect(() => {
        produitService.index()
            .then(res => setProduits(Array.isArray(res.data) ? res.data : []))
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));

        commandeService.mesCommandes()
            .then(res => setCommandes(Array.isArray(res.data) ? res.data : []))
            .catch(() => setCommandes([]))
            .finally(() => setLoadingCommandes(false));
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            setLoadingProduits(true);
            produitService.index()
                .then(res => setProduits(Array.isArray(res.data) ? res.data : []))
                .catch(() => setProduits([]))
                .finally(() => setLoadingProduits(false));
            return;
        }
        setSearching(true);
        setLoadingProduits(true);
        try {
            const res = await produitService.rechercher(searchQuery);
            const data = res.data?.produits ?? res.data;
            setProduits(Array.isArray(data) ? data : []);
        } catch {
            setProduits([]);
        } finally {
            setLoadingProduits(false);
            setSearching(false);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const getStatutCommande = (statut) => {
        const map = {
            en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
            validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
            livree:     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
            annulee:    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
        };
        return map[statut] || { text: statut, color: '#6b7280', bg: '#f3f4f6' };
    };

    const getMontant = (c) => {
        const m = Number(c.montant ?? 0);
        return isNaN(m) ? 0 : m;
    };

    return (
        <div className="conso-layout">

            <header className="conso-header">
                <div className="conso-header-inner">
                    <Link to="/" className="conso-logo">
                        <div className="conso-logo-box">AC</div>
                        <div>
                            <p className="conso-logo-title">AgriConnect</p>
                            <p className="conso-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="conso-nav">
                        <Link to="/consommateur"  className="conso-nav-link active">Accueil</Link>
                        <Link to="/produits"      className="conso-nav-link">Produits</Link>
                        <Link to="/mes-commandes" className="conso-nav-link">Mes commandes</Link>
                        <Link to="/messages"      className="conso-nav-link">💬 Messages</Link>
                        <Link to="/profil"        className="conso-nav-link">Profil</Link>
                    </nav>

                    <div className="conso-header-actions">
                        <span className="conso-user-name">👤 {user?.prenom} {user?.nom}</span>
                        <NotificationBell />
                        <button onClick={handleLogout} className="conso-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="conso-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <div className="conso-mobile-menu">
                        <Link to="/consommateur">Accueil</Link>
                        <Link to="/produits">Produits</Link>
                        <Link to="/mes-commandes">Mes commandes</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="conso-main">

                <div className="conso-page-title">
                    <h1>Tableau de bord</h1>
                    <p>Bonjour <strong>{user?.prenom}</strong> ! Trouvez les meilleurs produits aux meilleurs prix.</p>
                </div>

                <div className="conso-stats-grid">
                    <div className="conso-stat-card">
                        <div>
                            <p className="conso-stat-label">Total commandes</p>
                            <p className="conso-stat-value">{loadingCommandes ? '...' : commandes.length}</p>
                        </div>
                        <div className="conso-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <ShoppingBag size={24} />
                        </div>
                    </div>
                    <div className="conso-stat-card">
                        <div>
                            <p className="conso-stat-label">En attente</p>
                            <p className="conso-stat-value">
                                {loadingCommandes ? '...' : commandes.filter(c => c.statut === 'en_attente').length}
                            </p>
                        </div>
                        <div className="conso-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Clock size={24} />
                        </div>
                    </div>
                    <div className="conso-stat-card">
                        <div>
                            <p className="conso-stat-label">Livrées</p>
                            <p className="conso-stat-value">
                                {loadingCommandes ? '...' : commandes.filter(c => c.statut === 'livree').length}
                            </p>
                        </div>
                        <div className="conso-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <CheckCircle size={24} />
                        </div>
                    </div>
                </div>

                <div className="conso-grid">

                    <div className="conso-col-main">
                        <div className="conso-card">
                            <div className="conso-card-header">
                                <h2>Produits disponibles</h2>
                                <Link to="/produits" className="conso-voir-tout">Voir tout →</Link>
                            </div>
                            <div className="conso-card-body">

                                <form onSubmit={handleSearch} className="conso-search-form">
                                    <div className="conso-search-input-wrap">
                                        <Search size={18} className="conso-search-icon" />
                                        <input
                                            type="text"
                                            placeholder="Rechercher maïs, tomate, igname..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="conso-search-input"
                                        />
                                    </div>
                                    <button type="submit" className="conso-search-btn" disabled={searching}>
                                        {searching ? 'Recherche...' : 'Rechercher'}
                                    </button>
                                </form>

                                {loadingProduits ? (
                                    <div className="conso-products-grid">
                                        {[1,2,3,4].map(i => <div key={i} className="conso-skeleton" />)}
                                    </div>
                                ) : produits.length === 0 ? (
                                    <div className="conso-empty">
                                        <Package size={48} color="#d1d5db" />
                                        <p>😔 Aucun produit trouvé</p>
                                        {searchQuery && (
                                            <button className="conso-reset-btn" onClick={() => {
                                                setSearchQuery('');
                                                setLoadingProduits(true);
                                                produitService.index()
                                                    .then(r => setProduits(Array.isArray(r.data) ? r.data : []))
                                                    .catch(() => setProduits([]))
                                                    .finally(() => setLoadingProduits(false));
                                            }}>
                                                Voir tous les produits
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="conso-products-grid">
                                        {produits.slice(0, 6).map((p) => (
                                            <div key={p.id} className="conso-product-card">
                                                <div className="conso-product-img-wrap">
                                                    <ImageProduit src={getImageSrc(p)} alt={p.nom} />
                                                </div>
                                                <div className="conso-product-body">
                                                    <div className="conso-product-top">
                                                        <span className="conso-product-name">{p.nom}</span>
                                                        {/* ✅ Badge statut réel */}
                                                        <StatutBadge statut={p.statut} />
                                                    </div>
                                                    {p.categorie && (
                                                        <span className="conso-product-cat">{p.categorie}</span>
                                                    )}
                                                    <p className="conso-product-marche">📍 {p.marche}</p>
                                                    <p className="conso-product-producteur">
                                                        👨‍🌾 {p.producteur?.prenom} {p.producteur?.nom}
                                                    </p>
                                                    <div className="conso-product-footer">
                                                        <span className="conso-product-price">
                                                            {Number(p.prix).toLocaleString()} FCFA
                                                        </span>
                                                        <span className="conso-product-qty">{p.quantite} {p.unite || 'kg'} dispo</span>
                                                    </div>
                                                    <Link to={`/produits/${p.id}`} className="conso-btn-details">
                                                        Voir détails & Commander
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="conso-col-side">
                        <div className="conso-card">
                            <div className="conso-card-header">
                                <h2>Mes dernières commandes</h2>
                                <Link to="/mes-commandes" className="conso-voir-tout">Voir tout →</Link>
                            </div>
                            <div className="conso-card-body">
                                {loadingCommandes ? (
                                    <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
                                        {[1,2,3].map(i => <div key={i} className="conso-skeleton" style={{height:'70px'}} />)}
                                    </div>
                                ) : commandes.length === 0 ? (
                                    <div className="conso-empty">
                                        <p>Aucune commande pour le moment</p>
                                        <Link to="/produits" className="conso-btn-details" style={{display:'inline-block', marginTop:'12px'}}>
                                            Parcourir les produits
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="conso-commandes-list">
                                        {commandes.slice(0, 5).map((c) => {
                                            const s = getStatutCommande(c.statut);
                                            return (
                                                <div key={c.id} className="conso-commande-item">
                                                    <div className="conso-commande-top">
                                                        <p className="conso-commande-nom">{c.produit?.nom}</p>
                                                        <span className="conso-badge" style={{color: s.color, background: s.bg}}>
                                                            {s.text}
                                                        </span>
                                                    </div>
                                                    <p className="conso-commande-qty">{c.quantite} {c.produit?.unite || 'kg'}</p>
                                                    <p className="conso-commande-prix">
                                                        {getMontant(c).toLocaleString()} FCFA
                                                    </p>
                                                    <p className="conso-commande-date">
                                                        {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                                    </p>
                                                </div>
                                            );
                                        })}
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