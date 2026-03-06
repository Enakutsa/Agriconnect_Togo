import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, MapPin, LogOut, Menu, X, User } from 'lucide-react';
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
];

// Image par défaut selon le nom du produit
const getDefaultImage = (nom) => {
    if (!nom) return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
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
    if (n.includes('gombo'))
        return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400';
    if (n.includes('pastèque'))
        return 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400';
    if (n.includes('orange') || n.includes('citron'))
        return 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400';
    return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
};

const getImageSrc = (p) => {
    if (p.image) return `http://localhost:8000/storage/${p.image}`;
    return getDefaultImage(p.nom);
};

export default function ProductList() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedMarket, setSelectedMarket] = useState('all');
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        produitService.index()
            .then(res => {
                setProducts(res.data);
                setFiltered(res.data);
            })
            .catch(() => {
                setProducts([]);
                setFiltered([]);
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        let result = [...products];
        if (searchQuery.trim()) {
            result = result.filter(p =>
                p.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.marche?.toLowerCase().includes(searchQuery.toLowerCase())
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

            {/* HEADER */}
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
                        <Link to="/consommateur" className="pl-nav-link">Tableau de bord</Link>
                        <Link to="/produits" className="pl-nav-link active">Produits</Link>
                        <Link to="/mes-commandes" className="pl-nav-link">Mes commandes</Link>
                    </nav>

                    <div className="pl-header-actions">
                        <Link to="/profil" className="pl-icon-btn" title="Profil">
                            <User size={20} />
                        </Link>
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

            {/* CONTENU */}
            <main className="pl-main">

                {/* TITRE */}
                <div className="pl-page-title">
                    <h1>Tous les produits</h1>
                    <p>Explorez et comparez les produits disponibles</p>
                </div>

                {/* FILTRES */}
                <div className="pl-filters-card">
                    <div className="pl-search-wrap">
                        <Search size={18} className="pl-search-icon" />
                        <input
                            type="text"
                            placeholder="Rechercher un produit..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="pl-search-input"
                        />
                    </div>

                    <div className="pl-select-wrap">
                        <Filter size={16} className="pl-select-icon" />
                        <select
                            value={selectedCategory}
                            onChange={e => setSelectedCategory(e.target.value)}
                            className="pl-select"
                        >
                            <option value="all">Toutes catégories</option>
                            {CATEGORIES.filter(c => c !== 'all').map(c => (
                                <option key={c} value={c}>
                                    {c.charAt(0).toUpperCase() + c.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="pl-select-wrap">
                        <MapPin size={16} className="pl-select-icon" />
                        <select
                            value={selectedMarket}
                            onChange={e => setSelectedMarket(e.target.value)}
                            className="pl-select"
                        >
                            <option value="all">Tous marchés</option>
                            {MARCHES.filter(m => m !== 'all').map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* RÉSULTATS */}
                <div className="pl-results-bar">
                    <span>
                        {loading
                            ? 'Chargement...'
                            : `${filtered.length} produit${filtered.length > 1 ? 's' : ''} trouvé${filtered.length > 1 ? 's' : ''}`
                        }
                    </span>
                    {(searchQuery || selectedCategory !== 'all' || selectedMarket !== 'all') && (
                        <button onClick={handleReset} className="pl-reset-btn">
                            Réinitialiser les filtres
                        </button>
                    )}
                </div>

                {/* GRILLE */}
                {loading ? (
                    <div className="pl-grid">
                        {[1,2,3,4,5,6,7,8].map(i => (
                            <div key={i} className="pl-skeleton" />
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="pl-empty">
                        <p>😔 Aucun produit trouvé</p>
                        <button onClick={handleReset} className="pl-reset-btn">
                            Réinitialiser les filtres
                        </button>
                    </div>
                ) : (
                    <div className="pl-grid">
                        {filtered.map((p) => (
                            <div key={p.id} className="pl-card">
                                <div className="pl-card-img-wrap">
                                    <img
                                        src={getImageSrc(p)}
                                        alt={p.nom}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            // Si l'image du serveur échoue → image par défaut selon le nom
                                            e.target.src = getDefaultImage(p.nom);
                                        }}
                                    />
                                    <span className="pl-card-status">Disponible</span>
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
                                    <p className="pl-card-price">{p.prix} FCFA / kg</p>
                                    <p className="pl-card-stock">{p.quantite} kg disponible</p>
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