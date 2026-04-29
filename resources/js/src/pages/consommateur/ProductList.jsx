import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, MapPin, LogOut, Menu, X, Package } from 'lucide-react';
import produitService from '../../services/produit.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/productlist.css';

const CATEGORIES = ['all', 'céréales', 'légumes', 'fruits', 'tubercules', 'légumineuses'];
const MARCHES = [
    'all',
    'Marché de Lomé - Maritime',
    'Marché d\'Atakpamé - Plateaux',
    'Marché de Kara - Kara',
    'Marché de Sokodé - Centrale',
    'Marché de Dapaong - Savanes',
    'Marché d\'Aného - Maritime',
    'Marché de Tsévié - Maritime',
    'Marché de Kpalimé - Plateaux',
    'Marché de Bassar - Kara',
    'Marché de Notsé - Plateaux',
    'Marché de Vogan - Maritime',
    'Marché de Mango - Savanes',
];

const getImageSrc = (p) => {
    if (p?.image_url) return p.image_url;
    if (p?.image)     return `http://localhost:8000/storage/${p.image}`;
    return null;
};

const ImageProduit = ({ src, alt }) => {
    const [erreur, setErreur] = useState(false);
    if (!src || erreur) {
        return (
            <div className="pl-img-placeholder">
                <Package size={40} color="#9ca3af" />
            </div>
        );
    }
    return <img src={src} alt={alt} onError={() => setErreur(true)} />;
};

// ✅ Badge statut basé sur p.statut
const StatutBadge = ({ statut }) => {
    const map = {
        disponible: { label: 'Disponible', cls: 'dispo'    },
        epuise:     { label: 'Épuisé',     cls: 'epuise'   },
        suspendu:   { label: 'Suspendu',   cls: 'suspendu' },
    };
    const s = map[statut] || { label: statut, cls: 'suspendu' };
    return <span className={`pl-card-status ${s.cls}`}>{s.label}</span>;
};

export default function ProductList() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [products,         setProducts]         = useState([]);
    const [filtered,         setFiltered]         = useState([]);
    const [loading,          setLoading]          = useState(true);
    const [searchQuery,      setSearchQuery]      = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedMarket,   setSelectedMarket]   = useState('all');
    const [menuOpen,         setMenuOpen]         = useState(false);

    useEffect(() => {
        produitService.index()
            .then(res => {
                const data = Array.isArray(res.data) ? res.data : [];
                setProducts(data);
                setFiltered(data);
            })
            .catch(() => { setProducts([]); setFiltered([]); })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        let result = [...products];
        if (searchQuery.trim()) {
            result = result.filter(p =>
                p.nom?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.marche?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.categorie?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        if (selectedCategory !== 'all') {
            result = result.filter(p =>
                p.categorie?.toLowerCase() === selectedCategory.toLowerCase()
            );
        }
        if (selectedMarket !== 'all') {
            result = result.filter(p => p.marche === selectedMarket);
        }
        setFiltered(result);
    }, [searchQuery, selectedCategory, selectedMarket, products]);

    const handleReset = () => {
        setSearchQuery('');
        setSelectedCategory('all');
        setSelectedMarket('all');
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    return (
        <div className="pl-layout">

            <header className="pl-header">
                <div className="pl-header-inner">
                    <Link to="/" className="pl-logo">
                        <div className="pl-logo-box">AC</div>
                        <div>
                            <p className="pl-logo-title">AgriConnect</p>
                            <p className="pl-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="pl-nav">
                        <Link to="/consommateur"  className="pl-nav-link">Tableau de bord</Link>
                        <Link to="/produits"      className="pl-nav-link active">Produits</Link>
                        <Link to="/mes-commandes" className="pl-nav-link">Mes commandes</Link>
                        <Link to="/profil"        className="pl-nav-link">Profil</Link>
                    </nav>

                    <div className="pl-header-actions">
                        <span className="pl-user-name">👤 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="pl-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="pl-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <div className="pl-mobile-menu">
                        <Link to="/consommateur">Tableau de bord</Link>
                        <Link to="/produits">Produits</Link>
                        <Link to="/mes-commandes">Mes commandes</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="pl-main">

                <div className="pl-page-title">
                    <h1>Tous les produits</h1>
                    <p>Explorez et comparez les produits disponibles sur les marchés du Togo</p>
                </div>

                <div className="pl-filters-card">
                    <div className="pl-search-wrap">
                        <Search size={18} className="pl-search-icon" />
                        <input
                            type="text"
                            placeholder="Rechercher un produit, marché..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="pl-search-input"
                        />
                    </div>

                    <div className="pl-select-wrap">
                        <Filter size={16} className="pl-select-icon" />
                        <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="pl-select">
                            <option value="all">Toutes catégories</option>
                            {CATEGORIES.filter(c => c !== 'all').map(c => (
                                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                            ))}
                        </select>
                    </div>

                    <div className="pl-select-wrap">
                        <MapPin size={16} className="pl-select-icon" />
                        <select value={selectedMarket} onChange={e => setSelectedMarket(e.target.value)} className="pl-select">
                            <option value="all">Tous les marchés</option>
                            {MARCHES.filter(m => m !== 'all').map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>

                    {(searchQuery || selectedCategory !== 'all' || selectedMarket !== 'all') && (
                        <button onClick={handleReset} className="pl-reset-btn">✕ Réinitialiser</button>
                    )}
                </div>

                <div className="pl-results-bar">
                    <span>
                        {loading
                            ? 'Chargement...'
                            : `${filtered.length} produit${filtered.length > 1 ? 's' : ''} trouvé${filtered.length > 1 ? 's' : ''}`
                        }
                    </span>
                </div>

                {loading ? (
                    <div className="pl-grid">
                        {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="pl-skeleton" />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="pl-empty">
                        <Package size={56} color="#d1d5db" />
                        <p>😔 Aucun produit trouvé</p>
                        <button onClick={handleReset} className="pl-reset-btn">Réinitialiser les filtres</button>
                    </div>
                ) : (
                    <div className="pl-grid">
                        {filtered.map((p) => (
                            <div key={p.id} className="pl-card">
                                <div className="pl-card-img-wrap">
                                    <ImageProduit src={getImageSrc(p)} alt={p.nom} />
                                    {/* ✅ Badge basé sur p.statut réel */}
                                    <StatutBadge statut={p.statut} />
                                </div>
                                <div className="pl-card-body">
                                    <div className="pl-card-top">
                                        <h3 className="pl-card-name">{p.nom}</h3>
                                        {p.categorie && (
                                            <span className="pl-card-badge">{p.categorie}</span>
                                        )}
                                    </div>
                                    <p className="pl-card-marche">📍 {p.marche}</p>
                                    <p className="pl-card-producteur">
                                        👨‍🌾 {p.producteur?.prenom} {p.producteur?.nom}
                                    </p>
                                    <p className="pl-card-price">
                                        {Number(p.prix).toLocaleString()} FCFA / {p.unite || 'kg'}
                                    </p>
                                    <p className="pl-card-stock">{p.quantite} {p.unite || 'kg'} disponible</p>
                                    <Link to={`/produits/${p.id}`} className="pl-card-btn">
                                        Voir détails
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}