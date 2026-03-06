import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Clock, CheckCircle, LogOut, Menu, X } from 'lucide-react';
import produitService from '../../services/produit.service';
import commandeService from '../../services/commande.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/consommateur.css';

// Images par défaut selon le nom du produit
const getDefaultImage = (nom) => {
    if (!nom) return null;
    const n = nom.toLowerCase();
    if (n.includes('maïs') || n.includes('mais'))
        return 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400';
    if (n.includes('tomate'))
        return 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400';
    if (n.includes('igname'))
        return 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=400';
    if (n.includes('manioc'))
        return 'https://images.unsplash.com/photo-1637360689267-1d9579ca3a3c?w=400';
    if (n.includes('banane'))
        return 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400';
    if (n.includes('mangue'))
        return 'https://images.unsplash.com/photo-1601493700631-2851bdcae81b?w=400';
    if (n.includes('ananas'))
        return 'https://images.unsplash.com/photo-1550828520-4cb496926fc9?w=400';
    if (n.includes('avocat'))
        return 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400';
    if (n.includes('piment'))
        return 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=400';
    if (n.includes('oignon'))
        return 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400';
    if (n.includes('gombo'))
        return 'https://images.unsplash.com/photo-1601493700631-2851bdcae81b?w=400';
    if (n.includes('haricot') || n.includes('niébé'))
        return 'https://images.unsplash.com/photo-1571680322279-a226e6a4cc2a?w=400';
    if (n.includes('sorgho') || n.includes('mil'))
        return 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400';
    if (n.includes('riz'))
        return 'https://images.unsplash.com/photo-1536304993881-ff86e0c9b02b?w=400';
    if (n.includes('arachide') || n.includes('cacahuète'))
        return 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?w=400';
    if (n.includes('patate'))
        return 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400';
    if (n.includes('chou'))
        return 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400';
    if (n.includes('aubergine'))
        return 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?w=400';
    if (n.includes('poivron'))
        return 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400';
    if (n.includes('concombre'))
        return 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400';
    // Par défaut : légumes génériques
    return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
};

export default function ConsommateurDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits, setProduits] = useState([]);
    const [commandes, setCommandes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadingProduits, setLoadingProduits] = useState(true);
    const [loadingCommandes, setLoadingCommandes] = useState(true);
    const [searching, setSearching] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        produitService.index()
            .then(res => setProduits(res.data))
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));

        commandeService.mesCommandes()
            .then(res => setCommandes(res.data))
            .catch(() => setCommandes([]))
            .finally(() => setLoadingCommandes(false));
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            setLoadingProduits(true);
            produitService.index()
                .then(res => setProduits(res.data))
                .catch(() => setProduits([]))
                .finally(() => setLoadingProduits(false));
            return;
        }
        setSearching(true);
        setLoadingProduits(true);
        try {
            const res = await produitService.rechercher(searchQuery);
            setProduits(res.data);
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

    const getStatut = (statut) => {
        const map = {
            'en_attente': { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
            'validee':    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
            'livree':     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
            'annulee':    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
        };
        return map[statut] || { text: statut, color: '#6b7280', bg: '#f3f4f6' };
    };

    const getImageSrc = (p) => {
        if (p.image) return `http://localhost:8000/storage/${p.image}`;
        return getDefaultImage(p.nom);
    };

    return (
        <div className="conso-layout">

            {/* HEADER */}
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
                        <Link to="/consommateur" className="conso-nav-link active">Accueil</Link>
                        <Link to="/produits" className="conso-nav-link">Produits</Link>
                        <Link to="/mes-commandes" className="conso-nav-link">Mes commandes</Link>
                        <Link to="/profil" className="conso-nav-link">Profil</Link>
                    </nav>

                    <div className="conso-header-actions">
                        <span className="conso-user-name">👤 {user?.prenom} {user?.nom}</span>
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

            {/* MAIN */}
            <main className="conso-main">

                {/* TITRE */}
                <div className="conso-page-title">
                    <h1>Tableau de bord</h1>
                    <p>Bonjour <strong>{user?.prenom}</strong> ! Trouvez les meilleurs produits aux meilleurs prix.</p>
                </div>

                {/* STATS */}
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
                            <p className="conso-stat-value">{loadingCommandes ? '...' : commandes.filter(c => c.statut === 'en_attente').length}</p>
                        </div>
                        <div className="conso-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Clock size={24} />
                        </div>
                    </div>
                    <div className="conso-stat-card">
                        <div>
                            <p className="conso-stat-label">Livrées</p>
                            <p className="conso-stat-value">{loadingCommandes ? '...' : commandes.filter(c => c.statut === 'livree').length}</p>
                        </div>
                        <div className="conso-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <CheckCircle size={24} />
                        </div>
                    </div>
                </div>

                {/* GRILLE */}
                <div className="conso-grid">

                    {/* COLONNE GAUCHE — PRODUITS */}
                    <div className="conso-col-main">
                        <div className="conso-card">
                            <div className="conso-card-header">
                                <h2>Produits disponibles</h2>
                                <Link to="/produits" className="conso-voir-tout">Voir tout →</Link>
                            </div>
                            <div className="conso-card-body">

                                {/* RECHERCHE */}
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

                                {/* PRODUITS */}
                                {loadingProduits ? (
                                    <div className="conso-products-grid">
                                        {[1,2,3,4].map(i => <div key={i} className="conso-skeleton" />)}
                                    </div>
                                ) : produits.length === 0 ? (
                                    <div className="conso-empty">
                                        <p>😔 Aucun produit trouvé</p>
                                        {searchQuery && (
                                            <button
                                                className="conso-reset-btn"
                                                onClick={() => {
                                                    setSearchQuery('');
                                                    setLoadingProduits(true);
                                                    produitService.index()
                                                        .then(r => setProduits(r.data))
                                                        .catch(() => setProduits([]))
                                                        .finally(() => setLoadingProduits(false));
                                                }}
                                            >
                                                Voir tous les produits
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="conso-products-grid">
                                        {produits.slice(0, 6).map((p) => (
                                            <div key={p.id} className="conso-product-card">
                                                <div className="conso-product-img-wrap">
                                                    <img
                                                        src={getImageSrc(p)}
                                                        alt={p.nom}
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = getDefaultImage(p.nom);
                                                        }}
                                                    />
                                                </div>
                                                <div className="conso-product-body">
                                                    <div className="conso-product-top">
                                                        <span className="conso-product-name">{p.nom}</span>
                                                        {p.categorie && (
                                                            <span className="conso-product-cat">{p.categorie}</span>
                                                        )}
                                                    </div>
                                                    <p className="conso-product-marche">📍 {p.marche}</p>
                                                    <p className="conso-product-producteur">
                                                        👨‍🌾 {p.producteur?.prenom} {p.producteur?.nom}
                                                    </p>
                                                    <div className="conso-product-footer">
                                                        <span className="conso-product-price">{p.prix} FCFA</span>
                                                        <span className="conso-product-qty">{p.quantite} kg dispo</span>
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

                    {/* COLONNE DROITE — COMMANDES */}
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
                                            const s = getStatut(c.statut);
                                            return (
                                                <div key={c.id} className="conso-commande-item">
                                                    <div className="conso-commande-top">
                                                        <p className="conso-commande-nom">{c.produit?.nom}</p>
                                                        <span className="conso-badge" style={{color: s.color, background: s.bg}}>
                                                            {s.text}
                                                        </span>
                                                    </div>
                                                    <p className="conso-commande-qty">{c.quantite} kg</p>
                                                    <p className="conso-commande-prix">{Number(c.montant_total)?.toLocaleString()} FCFA</p>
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