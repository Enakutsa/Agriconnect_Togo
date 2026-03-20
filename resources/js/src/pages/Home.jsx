import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, TrendingUp, Users, Shield, ArrowRight, CheckCircle, Menu, X, Package } from 'lucide-react';
import produitService from '../services/produit.service';
import '../assets/styles/pages/home.css';

const getDefaultImage = (nom) => {
    if (!nom) return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
    const n = nom.toLowerCase();
    if (n.includes('maïs') || n.includes('mais'))         return 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400';
    if (n.includes('tomate'))                              return 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400';
    if (n.includes('igname'))                              return 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=400';
    if (n.includes('manioc'))                              return 'https://images.unsplash.com/photo-1637360689267-1d9579ca3a3c?w=400';
    if (n.includes('banane'))                              return 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400';
    if (n.includes('mangue'))                              return 'https://images.unsplash.com/photo-1601493700631-2851bdcae81b?w=400';
    if (n.includes('ananas'))                              return 'https://images.unsplash.com/photo-1550828520-4cb496926fc9?w=400';
    if (n.includes('avocat'))                              return 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400';
    if (n.includes('piment'))                              return 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=400';
    if (n.includes('oignon'))                              return 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400';
    if (n.includes('haricot') || n.includes('niébé'))     return 'https://images.unsplash.com/photo-1571680322279-a226e6a4cc2a?w=400';
    if (n.includes('sorgho')  || n.includes('mil'))       return 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400';
    if (n.includes('riz'))                                 return 'https://images.unsplash.com/photo-1536304993881-ff86e0c9b02b?w=400';
    if (n.includes('arachide') || n.includes('cacahuète')) return 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?w=400';
    if (n.includes('patate'))                              return 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400';
    if (n.includes('chou'))                                return 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400';
    if (n.includes('aubergine'))                           return 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?w=400';
    if (n.includes('gombo'))                               return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400';
    if (n.includes('pastèque'))                            return 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400';
    if (n.includes('orange') || n.includes('citron'))     return 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400';
    if (n.includes('concombre'))                           return 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400';
    if (n.includes('poivron'))                             return 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400';
    return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
};

const getImageSrc = (p) => {
    if (p?.image_url) return p.image_url;
    if (p?.image)     return `http://localhost:8000/storage/${p.image}`;
    return getDefaultImage(p?.nom);
};

// ✅ Composant qui sauvegarde l'URL cible avant de rediriger vers login
function VoirDetailsBtn({ produitId }) {
    const navigate = useNavigate();
    const handleClick = () => {
        localStorage.setItem('redirect_after_login', `/produits/${produitId}`);
        navigate('/login');
    };
    return (
        <button onClick={handleClick} className="btn-voir-details">
            Voir détails
        </button>
    );
}

export default function Home() {
    const [tousLesProduits, setTousLesProduits] = useState([]);
    const [produitAffiches, setProduitAffiches] = useState([]);
    const [searchQuery,     setSearchQuery]     = useState('');
    const [searching,       setSearching]       = useState(false);
    const [searchDone,      setSearchDone]      = useState(false);
    const [searchLabel,     setSearchLabel]     = useState('');
    const [menuOpen,        setMenuOpen]        = useState(false);
    const [loadingProduits, setLoadingProduits] = useState(true);
    // ✅ Stats temps réel
    const [nbProducteurs,   setNbProducteurs]   = useState(0);
    const [nbTransactions,  setNbTransactions]  = useState(0);
    const [nbMarches,       setNbMarches]       = useState(0);

    // ✅ Charger produits + stats en temps réel
    useEffect(() => {
        produitService.index()
            .then(res => {
                const data = Array.isArray(res.data) ? res.data : [];
                setTousLesProduits(data);
                setProduitAffiches(data.slice(0, 3));
                // ✅ Calculer marchés uniques depuis les produits
                const marches = new Set(data.map(p => p.marche).filter(Boolean));
                setNbMarches(marches.size);
            })
            .catch(() => {
                setTousLesProduits([]);
                setProduitAffiches([]);
            })
            .finally(() => setLoadingProduits(false));

        // ✅ Charger les stats publiques
        fetch('http://localhost:8000/api/stats-publiques')
            .then(r => r.json())
            .then(data => {
                setNbProducteurs(data.producteurs   || 0);
                setNbTransactions(data.transactions || 0);
            })
            .catch(() => {});
    }, []);

    // ✅ Live search : résultats instantanés à chaque frappe
    const handleChange = (e) => {
        const q = e.target.value;
        setSearchQuery(q);

        if (!q.trim()) {
            setProduitAffiches(tousLesProduits.slice(0, 3));
            setSearchDone(false);
            setSearchLabel('');
            return;
        }

        setSearchDone(true);
        setSearchLabel(q.trim());

        // Filtre local instantané
        const filtered = tousLesProduits.filter(p =>
            p.nom?.toLowerCase().includes(q.toLowerCase())       ||
            p.marche?.toLowerCase().includes(q.toLowerCase())    ||
            p.categorie?.toLowerCase().includes(q.toLowerCase())
        );
        setProduitAffiches(filtered);
    };

    // ✅ Enter : appel API pour résultats précis + vide le champ
    const handleSearch = async (e) => {
        e.preventDefault();
        const q = searchQuery.trim();
        if (!q) return;

        setSearching(true);
        setSearchLabel(q); // ✅ garde le terme pour l'affichage

        try {
            const res  = await produitService.rechercher(q);
            const data = Array.isArray(res.data) ? res.data : [];
            setProduitAffiches(data);
            setSearchDone(true);
        } catch {
            // filtre local déjà appliqué pendant la frappe, on garde
        } finally {
            setSearching(false);
            setSearchQuery(''); // ✅ vide le champ, résultats restent visibles
        }
    };

    // ✅ Reset → revenir aux 3 produits
    const handleReset = () => {
        setSearchQuery('');
        setSearchDone(false);
        setSearchLabel('');
        setProduitAffiches(tousLesProduits.slice(0, 3));
    };

    return (
        <div>

            {/* ── HEADER ── */}
            <header className="home-header">
                <div className="container">
                    <div className="header-inner">
                        <Link to="/" className="header-logo">
                            <div className="logo-box">AC</div>
                            <div className="logo-text">
                                <h1>AgriConnect</h1>
                                <p>Togo</p>
                            </div>
                        </Link>

                        <nav className="header-nav">
                            <a href="#avantages">Avantages</a>
                            <a href="#produits">Produits</a>
                            <a href="#roles">Pour qui ?</a>
                            <a href="#contact">Contact</a>
                        </nav>

                        <div className="header-actions">
                            <Link to="/login"    className="btn-connexion">Connexion</Link>
                            <Link to="/register" className="btn-inscrire">S'inscrire</Link>
                        </div>

                        <button className="menu-mobile-btn" onClick={() => setMenuOpen(!menuOpen)}>
                            {menuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>

                    <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
                        <a href="#avantages">Avantages</a>
                        <a href="#produits">Produits</a>
                        <a href="#roles">Pour qui ?</a>
                        <Link to="/login">Connexion</Link>
                        <Link to="/register" className="btn-inscrire"
                            style={{textAlign:'center', marginTop:'8px'}}>
                            S'inscrire
                        </Link>
                    </div>
                </div>
            </header>

            {/* ── HERO ── */}
            <section className="hero-section">
                <div className="container">
                    <div className="hero-grid">
                        <div>
                            <span className="hero-badge">🌱 Plateforme agricole numérique au Togo</span>
                            <h1 className="hero-title">
                                Plateforme de vente et de suivi des prix des produits agricoles au Togo
                            </h1>
                            <p className="hero-subtitle">
                                Connectez-vous directement avec les producteurs, comparez les prix en temps réel et achetez au meilleur prix.
                            </p>
                            <div className="hero-buttons">
                                <Link to="/register" className="hero-btn-white">Commencer maintenant</Link>
                                <a href="#produits"  className="hero-btn-outline">Explorer les produits</a>
                            </div>

                            {/* ✅ Recherche live + Enter vide champ */}
                            <form onSubmit={handleSearch} className="hero-search">
                                <input
                                    type="text"
                                    placeholder="Rechercher un produit (maïs, tomate, igname...)"
                                    value={searchQuery}
                                    onChange={handleChange}
                                />
                                <button type="submit" disabled={searching}>
                                    {searching
                                        ? <span className="hero-search-spinner" />
                                        : <Search size={18} />
                                    }
                                </button>
                            </form>
                        </div>
                        <div className="hero-image-wrap">
                            <img
                                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800"
                                alt="Agriculture au Togo"
                                className="hero-image"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── STATS ── */}
            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        {[
                            { label: 'Producteurs inscrits',  value: `${nbProducteurs}+`,          emoji: '👨‍🌾' },
                            { label: 'Produits disponibles',  value: `${tousLesProduits.length}+`, emoji: '🌽' },
                            { label: 'Marchés couverts',      value: `${nbMarches || 8}+`,         emoji: '🏪' },
                            { label: 'Transactions réussies', value: `${nbTransactions}+`,          emoji: '✅' },
                        ].map((s, i) => (
                            <div key={i} className="stat-item">
                                <span className="stat-emoji">{s.emoji}</span>
                                <span className="stat-value">{s.value}</span>
                                <span className="stat-label">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── AVANTAGES ── */}
            <section id="avantages" className="avantages-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Pourquoi choisir AgriConnect Togo ?</h2>
                        <p className="section-subtitle">Une solution complète pour moderniser le commerce agricole au Togo</p>
                    </div>
                    <div className="features-grid">
                        {[
                            {
                                icon: <TrendingUp size={28} color="#16a34a" />, bg: '#f0fdf4',
                                title: 'Prix transparents en temps réel',
                                desc:  'Consultez les prix actualisés de tous les marchés et comparez les offres instantanément.'
                            },
                            {
                                icon: <Users size={28} color="#2563eb" />, bg: '#eff6ff',
                                title: 'Contact direct producteurs-acheteurs',
                                desc:  'Éliminez les intermédiaires et négociez directement avec les producteurs togolais.'
                            },
                            {
                                icon: <Shield size={28} color="#9333ea" />, bg: '#faf5ff',
                                title: 'Plateforme sécurisée et fiable',
                                desc:  'Transactions sécurisées, données vérifiées et système de notation.'
                            },
                        ].map((f, i) => (
                            <div key={i} className="feature-card">
                                <div className="feature-icon" style={{background: f.bg}}>{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── PRODUITS ── */}
            <section id="produits" className="produits-section">
                <div className="container">
                    <div className="section-top">
                        <div>
                            <h2>
                                {searchDone
                                    ? `Résultats pour "${searchLabel}" (${produitAffiches.length})`
                                    : 'Produits disponibles'
                                }
                            </h2>
                            <p>
                                {searchDone
                                    ? 'Connectez-vous pour voir les détails et commander'
                                    : 'Découvrez quelques offres des producteurs'
                                }
                            </p>
                        </div>
                        <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                            {searchDone && (
                                <button onClick={handleReset} className="home-reset-btn">
                                    ✕ Réinitialiser
                                </button>
                            )}
                            <Link to="/login" className="voir-tout">
                                Voir tout <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>

                    {loadingProduits || searching ? (
                        <div className="products-grid">
                            {[1,2,3].map(i => <div key={i} className="skeleton" />)}
                        </div>

                    ) : produitAffiches.length === 0 ? (
                        <div className="produits-empty">
                            <Package size={56} color="#d1d5db" />
                            <p>
                                {searchDone
                                    ? `Aucun produit trouvé pour "${searchLabel}"`
                                    : 'Aucun produit disponible pour le moment'
                                }
                            </p>
                            {searchDone && (
                                <button onClick={handleReset} className="home-reset-btn"
                                    style={{marginTop:'12px'}}>
                                    Voir les produits disponibles
                                </button>
                            )}
                        </div>

                    ) : (
                        <div className="products-grid">
                            {produitAffiches.map(p => (
                                <div key={p.id} className="product-card">
                                    <img
                                        src={getImageSrc(p)}
                                        alt={p.nom}
                                        onError={e => {
                                            e.target.onerror = null;
                                            e.target.src = getDefaultImage(p.nom);
                                        }}
                                    />
                                    <div className="product-body">
                                        <div className="product-top">
                                            <span className="product-name">{p.nom}</span>
                                            <span className="product-price">
                                                {Number(p.prix).toLocaleString()} FCFA
                                            </span>
                                        </div>
                                        <p className="product-info">📍 {p.marche}</p>
                                        <p className="product-info">
                                            👨‍🌾 {p.producteur?.prenom} {p.producteur?.nom}
                                        </p>
                                        {p.categorie && (
                                            <p className="product-info">🏷️ {p.categorie}</p>
                                        )}
                                        <div className="product-footer">
                                            <span className="product-qty">{p.quantite} {p.unite || 'kg'} disponible</span>
                                            {/* ✅ Sauvegarde URL avant login */}
                                            <VoirDetailsBtn produitId={p.id} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ✅ Hint connexion discret */}
                    {!searchDone && !loadingProduits && (
                        <div className="home-login-hint">
                            <span>🔒 Connectez-vous pour commander et accéder aux détails complets</span>
                            <Link to="/login">Se connecter →</Link>
                        </div>
                    )}
                </div>
            </section>

            {/* ── POUR QUI ── */}
            <section id="roles" className="roles-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">AgriConnect est fait pour vous</h2>
                        <p className="section-subtitle">Choisissez votre profil et commencez</p>
                    </div>
                    <div className="roles-grid">
                        {[
                            {
                                role: 'Producteurs', emoji: '👨‍🌾', btnClass: 'green',
                                benefits: [
                                    'Publiez vos produits gratuitement',
                                    'Fixez vos prix librement',
                                    'Touchez plus de clients',
                                    'Suivez vos ventes en temps réel',
                                ],
                                cta: 'Je suis producteur'
                            },
                            {
                                role: 'Consommateurs', emoji: '🛒', btnClass: 'blue',
                                benefits: [
                                    'Comparez les prix facilement',
                                    'Achetez au meilleur prix',
                                    'Contactez directement les producteurs',
                                    'Économisez temps et argent',
                                ],
                                cta: 'Je suis consommateur'
                            },
                            {
                                role: 'Grossistes', emoji: '🏭', btnClass: 'purple',
                                benefits: [
                                    'Planifiez vos achats en gros',
                                    'Accédez à de nombreux producteurs',
                                    'Négociez directement',
                                    'Optimisez votre approvisionnement',
                                ],
                                cta: 'Je suis grossiste'
                            },
                        ].map((t, i) => (
                            <div key={i} className="role-card">
                                <span className="role-emoji">{t.emoji}</span>
                                <h3 className="role-title">{t.role}</h3>
                                <ul className="role-benefits">
                                    {t.benefits.map((b, j) => (
                                        <li key={j}>
                                            <CheckCircle size={18} color="#16a34a"
                                                style={{flexShrink:0, marginTop:'2px'}} />
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link to="/register" className={`btn-role ${t.btnClass}`}>{t.cta}</Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="cta-section">
                <h2 className="cta-title">Prêt à rejoindre AgriConnect Togo ?</h2>
                <p className="cta-subtitle">
                    Inscrivez-vous gratuitement et commencez à bénéficier de notre plateforme dès aujourd'hui
                </p>
                <Link to="/register" className="btn-cta">Créer mon compte gratuitement</Link>
            </section>

            {/* ── FOOTER ── */}
            <footer id="contact" className="home-footer">
                <div className="container">
                    <div className="footer-grid">
                        <div>
                            <div className="footer-logo">
                                <div className="footer-logo-box">AC</div>
                                <span className="footer-logo-name">AgriConnect Togo</span>
                            </div>
                            <p className="footer-desc">
                                Plateforme numérique pour le secteur agricole togolais.<br/>
                                Connectons les producteurs aux acheteurs pour une agriculture moderne et prospère.
                            </p>
                            <div className="footer-social">
                                <span>📧 contact@agriconnect.tg</span>
                                <span>📞 +228 90 00 00 00</span>
                                <span>📍 Lomé, Togo</span>
                            </div>
                        </div>
                        <div>
                            <p className="footer-col-title">Navigation</p>
                            <ul className="footer-links">
                                <li><Link to="/login">Connexion</Link></li>
                                <li><Link to="/register">S'inscrire</Link></li>
                                <li><a href="#avantages">Avantages</a></li>
                                <li><a href="#roles">Pour qui ?</a></li>
                                <li><a href="#produits">Produits</a></li>
                            </ul>
                        </div>
                        <div>
                            <p className="footer-col-title">Marchés couverts</p>
                            <ul className="footer-links">
                                <li>📍 Lomé - Maritime</li>
                                <li>📍 Kpalimé - Plateaux</li>
                                <li>📍 Atakpamé - Plateaux</li>
                                <li>📍 Sokodé - Centrale</li>
                                <li>📍 Kara - Kara</li>
                                <li>📍 Dapaong - Savanes</li>
                            </ul>
                        </div>
                        <div>
                            <p className="footer-col-title">Légal</p>
                            <ul className="footer-links">
                                <li><Link to="/politique-confidentialite">🔒 Politique de confidentialité</Link></li>
                                <li><Link to="/conditions-utilisation">📋 Conditions générales</Link></li>
                                <li><a href="#contact">📞 Nous contacter</a></li>
                            </ul>
                            <div className="footer-badge">
                                <span>🎓 ESGIS Groupe 3</span>
                                <span>Licence 3 IRT</span>
                            </div>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>© 2026 AgriConnect Togo — ESGIS Groupe 3. Tous droits réservés.</p>
                        <div className="footer-bottom-links">
                            <Link to="/politique-confidentialite">Confidentialité</Link>
                            <span>•</span>
                            <Link to="/conditions-utilisation">CGU</Link>
                        </div>
                    </div>
                </div>
            </footer>

        </div>
    );
}