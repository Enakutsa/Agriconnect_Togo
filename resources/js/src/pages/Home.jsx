import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, TrendingUp, Users, Shield, ArrowRight, CheckCircle, Menu, X } from 'lucide-react';
import produitService from '../services/produit.service';
import '../assets/styles/pages/home.css';

export default function Home() {
    const navigate = useNavigate();
    const [produits, setProduits] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const [loadingProduits, setLoadingProduits] = useState(true);

    useEffect(() => {
        produitService.index()
            .then(res => setProduits(res.data.slice(0, 3)))
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) navigate('/login');
    };

    return (
        <div>

            {/* HEADER */}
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
                            <Link to="/login" className="btn-connexion">Connexion</Link>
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
                        <Link to="/register" className="btn-inscrire" style={{textAlign:'center', marginTop:'8px'}}>S'inscrire</Link>
                    </div>
                </div>
            </header>

            {/* HERO */}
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
                                <a href="#produits" className="hero-btn-outline">Explorer les produits</a>
                            </div>
                            <form onSubmit={handleSearch} className="hero-search">
                                <input
                                    type="text"
                                    placeholder="Rechercher un produit (maïs, tomate, igname...)"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <button type="submit"><Search size={18} /></button>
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

            {/* STATS */}
            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        {[
                            { label:'Producteurs inscrits', value:'0+', emoji:'👨‍🌾' },
                            { label:'Produits disponibles', value:'0+', emoji:'🌽' },
                            { label:'Marchés couverts', value:'8+', emoji:'🏪' },
                            { label:'Transactions réussies', value:'0+', emoji:'✅' },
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

            {/* AVANTAGES */}
            <section id="avantages" className="avantages-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Pourquoi choisir AgriConnect Togo ?</h2>
                        <p className="section-subtitle">Une solution complète pour moderniser le commerce agricole au Togo</p>
                    </div>
                    <div className="features-grid">
                        {[
                            { icon:<TrendingUp size={28} color="#16a34a" />, bg:'#f0fdf4', title:'Prix transparents en temps réel', desc:'Consultez les prix actualisés de tous les marchés et comparez les offres instantanément.' },
                            { icon:<Users size={28} color="#2563eb" />, bg:'#eff6ff', title:'Contact direct producteurs-acheteurs', desc:'Éliminez les intermédiaires et négociez directement avec les producteurs togolais.' },
                            { icon:<Shield size={28} color="#9333ea" />, bg:'#faf5ff', title:'Plateforme sécurisée et fiable', desc:'Transactions sécurisées, données vérifiées et système de notation.' },
                        ].map((f, i) => (
                            <div key={i} className="feature-card">
                                <div className="feature-icon" style={{background:f.bg}}>{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PRODUITS */}
            <section id="produits" className="produits-section">
                <div className="container">
                    <div className="section-top">
                        <div>
                            <h2>Produits disponibles</h2>
                            <p>Découvrez les dernières offres des producteurs</p>
                        </div>
                        <Link to="/login" className="voir-tout">
                            Voir tout <ArrowRight size={16} />
                        </Link>
                    </div>

                    {loadingProduits ? (
                        <div className="products-grid">
                            {[1,2,3].map(i => <div key={i} className="skeleton" />)}
                        </div>
                    ) : produits.length > 0 ? (
                        <div className="products-grid">
                            {produits.map((p) => (
                                <div key={p.id} className="product-card">
                                    <img
                                        src={`http://localhost:8000/storage/${p.image}` || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400'}
                                        alt={p.nom}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
                                        }}
                                    />
                                    <div className="product-body">
                                        <div className="product-top">
                                            <span className="product-name">{p.nom}</span>
                                            <span className="product-price">{p.prix} FCFA</span>
                                        </div>
                                        <p className="product-info">📍 {p.marche}</p>
                                        <p className="product-info">👨‍🌾 {p.producteur?.nom} {p.producteur?.prenom}</p>
                                        <div className="product-footer">
                                            <span className="product-qty">{p.quantite} kg disponible</span>
                                            <Link to="/login" className="btn-voir-details">Voir détails</Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{textAlign:'center', padding:'64px', background:'#f9fafb', borderRadius:'16px'}}>
                            <p style={{color:'#9ca3af', fontSize:'16px'}}>Aucun produit disponible pour le moment</p>
                        </div>
                    )}
                </div>
            </section>

            {/* POUR QUI */}
            <section id="roles" className="roles-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">AgriConnect est fait pour vous</h2>
                        <p className="section-subtitle">Choisissez votre profil et commencez</p>
                    </div>
                    <div className="roles-grid">
                        {[
                            {
                                role:'Producteurs', emoji:'👨‍🌾', btnClass:'green',
                                benefits:['Publiez vos produits gratuitement','Fixez vos prix librement','Touchez plus de clients','Suivez vos ventes en temps réel'],
                                cta:'Je suis producteur'
                            },
                            {
                                role:'Consommateurs', emoji:'🛒', btnClass:'blue',
                                benefits:['Comparez les prix facilement','Achetez au meilleur prix','Contactez directement les producteurs','Économisez temps et argent'],
                                cta:'Je suis consommateur'
                            },
                            {
                                role:'Grossistes', emoji:'🏭', btnClass:'purple',
                                benefits:['Planifiez vos achats en gros','Accédez à de nombreux producteurs','Négociez directement','Optimisez votre approvisionnement'],
                                cta:'Je suis grossiste'
                            },
                        ].map((t, i) => (
                            <div key={i} className="role-card">
                                <span className="role-emoji">{t.emoji}</span>
                                <h3 className="role-title">{t.role}</h3>
                                <ul className="role-benefits">
                                    {t.benefits.map((b, j) => (
                                        <li key={j}>
                                            <CheckCircle size={18} color="#16a34a" style={{flexShrink:0, marginTop:'2px'}} />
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

            {/* CTA */}
            <section className="cta-section">
                <h2 className="cta-title">Prêt à rejoindre AgriConnect Togo ?</h2>
                <p className="cta-subtitle">Inscrivez-vous gratuitement et commencez à bénéficier de notre plateforme dès aujourd'hui</p>
                <Link to="/register" className="btn-cta">Créer mon compte gratuitement</Link>
            </section>

            {/* FOOTER */}
            <footer id="contact" className="home-footer">
                <div className="container">
                    <div className="footer-grid">
                        <div>
                            <div className="footer-logo">
                                <div className="footer-logo-box">AC</div>
                                <span className="footer-logo-name">AgriConnect Togo</span>
                            </div>
                            <p className="footer-desc">Plateforme numérique pour le secteur agricole togolais — ESGIS Groupe 3</p>
                        </div>
                        <div>
                            <p className="footer-col-title">Liens rapides</p>
                            <ul className="footer-links">
                                <li><Link to="/login">Connexion</Link></li>
                                <li><Link to="/register">S'inscrire</Link></li>
                                <li><a href="#avantages">Avantages</a></li>
                                <li><a href="#roles">Pour qui ?</a></li>
                            </ul>
                        </div>
                        <div>
                            <p className="footer-col-title">Marchés couverts</p>
                            <ul className="footer-links">
                                <li>Lomé</li>
                                <li>Kpalimé</li>
                                <li>Atakpamé</li>
                                <li>Sokodé</li>
                            </ul>
                        </div>
                        <div>
                            <p className="footer-col-title">Contact</p>
                            <ul className="footer-links">
                                <li>📧 contact@agriconnect.tg</li>
                                <li>📞 +228 90 00 00 00</li>
                                <li>📍 Lomé, Togo</li>
                            </ul>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>© 2026 AgriConnect Togo - ESGIS Groupe 3. Tous droits réservés.</p>
                    </div>
                </div>
            </footer>

        </div>
    );
}