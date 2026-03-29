import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, User, Phone, ShoppingCart, Calendar } from 'lucide-react';
import produitService from '../../services/produit.service';
import commandeService from '../../services/commande.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/productdetails.css';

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
    if (n.includes('riz'))
        return 'https://images.unsplash.com/photo-1536304993881-ff86e0c9b02b?w=400';
    if (n.includes('arachide'))
        return 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?w=400';
    if (n.includes('patate'))
        return 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400';
    if (n.includes('chou'))
        return 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400';
    if (n.includes('aubergine'))
        return 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?w=400';
    if (n.includes('gombo'))
        return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400';
    if (n.includes('sorgho') || n.includes('mil'))
        return 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400';
    if (n.includes('pastèque'))
        return 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400';
    if (n.includes('orange') || n.includes('citron'))
        return 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400';
    return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
};

const getImageSrc = (p) => {
    if (p?.image) return `http://localhost:8000/storage/${p.image}`;
    return getDefaultImage(p?.nom);
};

export default function ProductDetails() {
    const { id } = useParams();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produit, setProduit] = useState(null);
    const [autresProduits, setAutresProduits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantite, setQuantite] = useState(1);
    const [ordering, setOrdering] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState('');
    const [orderError, setOrderError] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        setLoading(true);
        produitService.show(id)
            .then(res => {
                setProduit(res.data);
                // Charger autres produits du même producteur
                return produitService.index();
            })
            .then(res => {
                const tous = res.data;
                const autres = tous.filter(
                    p => p.producteur_id === produit?.producteur_id && p.id !== parseInt(id)
                ).slice(0, 3);
                setAutresProduits(autres);
            })
            .catch(() => setProduit(null))
            .finally(() => setLoading(false));
    }, [id]);

    // Recharger autres produits quand produit est chargé
    useEffect(() => {
        if (!produit) return;
        produitService.index()
            .then(res => {
                const autres = res.data.filter(
                    p => p.producteur_id === produit.producteur_id && p.id !== produit.id
                ).slice(0, 3);
                setAutresProduits(autres);
            })
            .catch(() => setAutresProduits([]));
    }, [produit]);

    const handleCommander = async () => {
        setOrderError('');
        setOrderSuccess('');

        if (quantite < 1 || quantite > produit.quantite) {
            setOrderError(`Quantité invalide. Maximum disponible : ${produit.quantite} ${produit.unite || 'kg'}`);
            return;
        }

        setOrdering(true);
        try {
            const res = await commandeService.store({
                produit_id: produit.id,
                quantite: quantite,
            });
            // ✅ Redirection automatique vers la page de paiement
            const commandeId = res.data?.commande?.id;
            if (commandeId) {
                navigate(`/paiement/${commandeId}`);
            } else {
                setOrderSuccess('✅ Commande passée avec succès !');
            }
        } catch (err) {
            setOrderError(err.response?.data?.message || 'Erreur lors de la commande.');
        } finally {
            setOrdering(false);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const totalPrix = produit ? (produit.prix * quantite).toLocaleString() : 0;

    if (loading) {
        return (
            <div className="pd-layout">
                <div className="pd-loading">
                    <div className="pd-spinner" />
                    <p>Chargement du produit...</p>
                </div>
            </div>
        );
    }

    if (!produit) {
        return (
            <div className="pd-layout">
                <div className="pd-not-found">
                    <p>😔 Produit introuvable</p>
                    <Link to="/produits" className="pd-back-btn">← Retour aux produits</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="pd-layout">

            {/* HEADER */}
            <header className="pd-header">
                <div className="pd-header-inner">
                    <Link to="/" className="pd-logo">
                        <div className="pd-logo-box">AC</div>
                        <div>
                            <p className="pd-logo-title">AgriConnect</p>
                            <p className="pd-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="pd-nav">
                        <Link to="/consommateur" className="pd-nav-link">Tableau de bord</Link>
                        <Link to="/produits" className="pd-nav-link active">Produits</Link>
                        <Link to="/mes-commandes" className="pd-nav-link">Mes commandes</Link>
                        <Link to="/profil" className="pd-nav-link">Profil</Link>
                    </nav>

                    <div className="pd-header-actions">
                        <span className="pd-user-name">👤 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="pd-logout-btn">
                            Déconnexion
                        </button>
                    </div>

                    <button className="pd-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </div>

                {menuOpen && (
                    <div className="pd-mobile-menu">
                        <Link to="/consommateur">Tableau de bord</Link>
                        <Link to="/produits">Produits</Link>
                        <Link to="/mes-commandes">Mes commandes</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            {/* CONTENU */}
            <main className="pd-main">

                {/* FIL D'ARIANE */}
                <div className="pd-breadcrumb">
                    <Link to="/produits" className="pd-back-link">
                        <ArrowLeft size={16} /> Retour aux produits
                    </Link>
                </div>

                <div className="pd-grid">

                    {/* COLONNE GAUCHE */}
                    <div className="pd-col-main">

                        {/* IMAGE + INFOS */}
                        <div className="pd-card">
                            <div className="pd-img-wrap">
                                <img
                                    src={getImageSrc(produit)}
                                    alt={produit.nom}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = getDefaultImage(produit.nom);
                                    }}
                                />
                                <span className="pd-status-badge">Disponible</span>
                            </div>
                            <div className="pd-card-body">
                                <div className="pd-title-row">
                                    <div>
                                        <h1 className="pd-title">{produit.nom}</h1>
                                        {produit.categorie && (
                                            <span className="pd-categorie">{produit.categorie}</span>
                                        )}
                                    </div>
                                </div>

                                <div className="pd-info-grid">
                                    <div className="pd-info-item">
                                        <MapPin size={18} color="#16a34a" />
                                        <div>
                                            <p className="pd-info-label">Marché</p>
                                            <p className="pd-info-value">{produit.marche}</p>
                                        </div>
                                    </div>
                                    <div className="pd-info-item">
                                        <Package size={18} color="#16a34a" />
                                        <div>
                                            <p className="pd-info-label">Quantité disponible</p>
                                            <p className="pd-info-value">{produit.quantite} {produit.unite || 'kg'}</p>
                                        </div>
                                    </div>
                                    <div className="pd-info-item">
                                        <User size={18} color="#16a34a" />
                                        <div>
                                            <p className="pd-info-label">Producteur</p>
                                            <p className="pd-info-value">
                                                {produit.producteur?.prenom} {produit.producteur?.nom}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="pd-info-item">
                                        <Calendar size={18} color="#16a34a" />
                                        <div>
                                            <p className="pd-info-label">Publié le</p>
                                            <p className="pd-info-value">
                                                {new Date(produit.created_at).toLocaleDateString('fr-FR')}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {produit.description && (
                                    <div className="pd-description">
                                        <h2>Description</h2>
                                        <p>{produit.description}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* INFOS COMPLÉMENTAIRES */}
                        <div className="pd-card">
                            <div className="pd-card-body">
                                <h2 className="pd-section-title">Informations complémentaires</h2>
                                <div className="pd-table">
                                    <div className="pd-table-row">
                                        <span>Catégorie</span>
                                        <span>{produit.categorie || '—'}</span>
                                    </div>
                                    <div className="pd-table-row">
                                        <span>Unité de mesure</span>
                                        <span>{produit.unite || 'kg'}</span>
                                    </div>
                                    <div className="pd-table-row">
                                        <span>Marché</span>
                                        <span>{produit.marche}</span>
                                    </div>
                                    <div className="pd-table-row">
                                        <span>Statut</span>
                                        <span className="pd-status-green">Disponible</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* AUTRES PRODUITS DU PRODUCTEUR */}
                        {autresProduits.length > 0 && (
                            <div className="pd-card">
                                <div className="pd-card-body">
                                    <h2 className="pd-section-title">Autres produits de ce producteur</h2>
                                    <div className="pd-related-grid">
                                        {autresProduits.map((p) => (
                                            <Link key={p.id} to={`/produits/${p.id}`} className="pd-related-card">
                                                <img
                                                    src={getImageSrc(p)}
                                                    alt={p.nom}
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = getDefaultImage(p.nom);
                                                    }}
                                                />
                                                <div className="pd-related-body">
                                                    <p className="pd-related-name">{p.nom}</p>
                                                    <p className="pd-related-price">{p.prix} FCFA</p>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* COLONNE DROITE — COMMANDE */}
                    <div className="pd-col-side">

                        {/* COMMANDER */}
                        <div className="pd-card pd-sticky">
                            <div className="pd-card-body">
                                <div className="pd-prix-wrap">
                                    <p className="pd-prix-label">Prix unitaire</p>
                                    <p className="pd-prix">{produit.prix}</p>
                                    <p className="pd-prix-unite">FCFA / {produit.unite || 'kg'}</p>
                                </div>

                                {orderSuccess && (
                                    <div className="pd-alert-success">{orderSuccess}</div>
                                )}

                                {orderError && (
                                    <div className="pd-alert-error">⚠️ {orderError}</div>
                                )}

                                <div className="pd-form-group">
                                    <label className="pd-label">
                                        Quantité souhaitée ({produit.unite || 'kg'})
                                    </label>
                                    <input
                                        type="number"
                                        min="0.5"
                                        max={produit.quantite}
                                        step="0.5"
                                        value={quantite}
                                        onChange={(e) => setQuantite(Number(e.target.value))}
                                        className="pd-input"
                                    />
                                    <p className="pd-input-hint">Maximum : {produit.quantite} {produit.unite || 'kg'} disponible. Décimales acceptées (ex: 5.5)</p>
                                </div>

                                <div className="pd-total-box">
                                    <p className="pd-total-label">Prix total</p>
                                    <p className="pd-total">{totalPrix} FCFA</p>
                                </div>

                                <button
                                    onClick={handleCommander}
                                    disabled={ordering || produit.quantite === 0}
                                    className="pd-btn-commander"
                                >
                                    <ShoppingCart size={18} />
                                    {ordering ? 'Commande en cours...' : 'Commander maintenant'}
                                </button>

                                <Link to="/mes-commandes" className="pd-btn-commandes">
                                    Voir mes commandes
                                </Link>

                                {/* ✅ Contacter le producteur */}
                                {produit?.producteur?.id && (
                                    <Link
                                        to={`/messages?userId=${produit.producteur.id}`}
                                        className="pd-btn-contacter"
                                    >
                                        💬 Contacter le producteur
                                    </Link>
                                )}
                            </div>
                        </div>

                        {/* INFOS PRODUCTEUR */}
                        <div className="pd-card">
                            <div className="pd-card-body">
                                <h3 className="pd-section-title">Informations producteur</h3>
                                <div className="pd-producteur-infos">
                                    <div className="pd-prod-item">
                                        <User size={16} color="#9ca3af" />
                                        <div>
                                            <p className="pd-prod-label">Nom</p>
                                            <p className="pd-prod-value">
                                                {produit.producteur?.prenom} {produit.producteur?.nom}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="pd-prod-item">
                                        <MapPin size={16} color="#9ca3af" />
                                        <div>
                                            <p className="pd-prod-label">Localisation</p>
                                            <p className="pd-prod-value">{produit.producteur?.localisation || produit.marche}</p>
                                        </div>
                                    </div>
                                    <div className="pd-prod-item">
                                        <Phone size={16} color="#9ca3af" />
                                        <div>
                                            <p className="pd-prod-label">Téléphone</p>
                                            <p className="pd-prod-value">{produit.producteur?.telephone || '—'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* GARANTIES */}
                        <div className="pd-card">
                            <div className="pd-card-body">
                                <h3 className="pd-section-title">Nos garanties</h3>
                                <div className="pd-garanties">
                                    <div className="pd-garantie-item">
                                        <span className="pd-check">✓</span>
                                        <span>Produits vérifiés et contrôlés</span>
                                    </div>
                                    <div className="pd-garantie-item">
                                        <span className="pd-check">✓</span>
                                        <span>Transactions sécurisées</span>
                                    </div>
                                    <div className="pd-garantie-item">
                                        <span className="pd-check">✓</span>
                                        <span>Support client disponible</span>
                                    </div>
                                    <div className="pd-garantie-item">
                                        <span className="pd-check">✓</span>
                                        <span>Prix transparents et actualisés</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}