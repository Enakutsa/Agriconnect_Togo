import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, TrendingUp, ShoppingBag, Plus, Eye, Edit, Trash2, LogOut, Menu, X } from 'lucide-react';
import produitService from '../../services/produit.service';
import commandeService from '../../services/commande.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/producteur.css';

// ✅ image uploadée uniquement, pas de fallback Unsplash
const getImageSrc = (p) => {
    if (p?.image_url) return p.image_url;
    if (p?.image)     return `http://localhost:8000/storage/${p.image}`;
    return null;
};

const ImageProduit = ({ src, alt, className }) => {
    const [erreur, setErreur] = useState(false);
    if (!src || erreur) {
        return (
            <div className={`${className} prod-img-placeholder`}>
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

export default function ProducteurDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits,          setProduits]          = useState([]);
    const [commandes,         setCommandes]         = useState([]);
    const [loadingProduits,   setLoadingProduits]   = useState(true);
    const [loadingCommandes,  setLoadingCommandes]  = useState(true);
    const [supprimantId,      setSupprimantId]      = useState(null);
    const [validantId,        setValidantId]        = useState(null);
    const [livrantId,         setLivrantId]         = useState(null);
    const [menuOpen,          setMenuOpen]          = useState(false);

    useEffect(() => {
        produitService.mesProduits()
            .then(res => {
                // ✅ garde contre objet/null
                const data = Array.isArray(res.data) ? res.data : [];
                setProduits(data);
            })
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));

        commandeService.commandesRecues()
            .then(res => {
                // ✅ garde contre objet/null
                const data = Array.isArray(res.data) ? res.data : [];
                setCommandes(data);
            })
            .catch(() => setCommandes([]))
            .finally(() => setLoadingCommandes(false));
    }, []);

    const handleSupprimer = async (id) => {
        if (!confirm('Supprimer ce produit ?')) return;
        setSupprimantId(id);
        try {
            await produitService.destroy(id);
            setProduits(prev => prev.filter(p => p.id !== id));
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de la suppression.');
        } finally {
            setSupprimantId(null);
        }
    };

    const handleValider = async (id) => {
        setValidantId(id);
        try {
            await commandeService.valider(id);
            setCommandes(prev =>
                prev.map(c => c.id === id ? { ...c, statut: 'validee' } : c)
            );
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de la validation.');
        } finally {
            setValidantId(null);
        }
    };

    const handleLivrer = async (id) => {
        setLivrantId(id);
        try {
            await commandeService.livrer(id);
            setCommandes(prev =>
                prev.map(c => c.id === id ? { ...c, statut: 'livree' } : c)
            );
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de la livraison.');
        } finally {
            setLivrantId(null);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    // ✅ montant (pas montant_total)
    const revenuTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => {
            const m = Number(c.montant ?? 0);
            return sum + (isNaN(m) ? 0 : m);
        }, 0);

    return (
        <div className="prod-layout">

            {/* HEADER */}
            <header className="prod-header">
                <div className="prod-header-inner">
                    <Link to="/" className="prod-logo">
                        <div className="prod-logo-box">AC</div>
                        <div>
                            <p className="prod-logo-title">AgriConnect</p>
                            <p className="prod-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="prod-nav">
                        <Link to="/producteur"         className="prod-nav-link active">Tableau de bord</Link>
                        <Link to="/producteur/publier" className="prod-nav-link">Publier un produit</Link>
                        <Link to="/profil"             className="prod-nav-link">Profil</Link>
                    </nav>

                    <div className="prod-header-actions">
                        <span className="prod-user-name">👨‍🌾 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="prod-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="prod-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <div className="prod-mobile-menu">
                        <Link to="/producteur">Tableau de bord</Link>
                        <Link to="/producteur/publier">Publier un produit</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="prod-main">

                {/* TITRE */}
                <div className="prod-page-title">
                    <h1>Tableau de bord Producteur</h1>
                    <p>Bienvenue <strong>{user?.prenom}</strong> ! Gérez vos produits et commandes.</p>
                </div>

                {/* STATS */}
                <div className="prod-stats-grid">
                    <div className="prod-stat-card">
                        <div>
                            <p className="prod-stat-label">Produits publiés</p>
                            <p className="prod-stat-value">{loadingProduits ? '...' : produits.length}</p>
                        </div>
                        <div className="prod-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <Package size={24} />
                        </div>
                    </div>
                    <div className="prod-stat-card">
                        <div>
                            <p className="prod-stat-label">Commandes reçues</p>
                            <p className="prod-stat-value">{loadingCommandes ? '...' : commandes.length}</p>
                        </div>
                        <div className="prod-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <ShoppingBag size={24} />
                        </div>
                    </div>
                    <div className="prod-stat-card">
                        <div>
                            <p className="prod-stat-label">Revenu total</p>
                            <p className="prod-stat-value" style={{fontSize:'1.2rem'}}>
                                {loadingCommandes ? '...' : `${revenuTotal.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="prod-stat-icon" style={{background:'#faf5ff', color:'#9333ea'}}>
                            <TrendingUp size={24} />
                        </div>
                    </div>
                </div>

                {/* GRILLE */}
                <div className="prod-grid">

                    {/* COLONNE PRINCIPALE */}
                    <div className="prod-col-main">

                        {/* MES PRODUITS */}
                        <div className="prod-card">
                            <div className="prod-card-header">
                                <h2>Mes produits</h2>
                                <Link to="/producteur/publier" className="prod-btn-publier">
                                    <Plus size={16} /> Publier un produit
                                </Link>
                            </div>
                            <div className="prod-card-body">
                                {loadingProduits ? (
                                    <div className="prod-skeletons">
                                        {[1,2,3].map(i => <div key={i} className="prod-skeleton" style={{height:'60px'}} />)}
                                    </div>
                                ) : produits.length === 0 ? (
                                    <div className="prod-empty">
                                        <Package size={48} color="#d1d5db" />
                                        <p>Aucun produit publié pour le moment</p>
                                        <Link to="/producteur/publier" className="prod-btn-publier">
                                            <Plus size={16} /> Publier mon premier produit
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="prod-table-wrap">
                                        <table className="prod-table">
                                            <thead>
                                                <tr>
                                                    <th>Produit</th>
                                                    <th>Prix</th>
                                                    <th>Quantité</th>
                                                    <th>Statut</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {produits.map((p) => (
                                                    <tr key={p.id}>
                                                        <td>
                                                            <div className="prod-table-produit">
                                                                {/* ✅ image uploadée uniquement */}
                                                                <ImageProduit
                                                                    src={getImageSrc(p)}
                                                                    alt={p.nom}
                                                                    className="prod-table-img"
                                                                />
                                                                <div>
                                                                    <p className="prod-table-nom">{p.nom}</p>
                                                                    <p className="prod-table-marche">📍 {p.marche}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="prod-table-prix">
                                                            {Number(p.prix).toLocaleString()} FCFA
                                                        </td>
                                                        <td>{p.quantite} kg</td>
                                                        <td>
                                                            <span className={`prod-dispo ${p.quantite > 0 ? 'green' : 'red'}`}>
                                                                {p.quantite > 0 ? 'Disponible' : 'Épuisé'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div className="prod-table-actions">
                                                                <Link to={`/produits/${p.id}`} className="prod-action-btn" title="Voir">
                                                                    <Eye size={15} />
                                                                </Link>
                                                                <Link to={`/producteur/produit/${p.id}/modifier`} className="prod-action-btn" title="Modifier">
                                                                    <Edit size={15} />
                                                                </Link>
                                                                <button
                                                                    onClick={() => handleSupprimer(p.id)}
                                                                    disabled={supprimantId === p.id}
                                                                    className="prod-action-btn red"
                                                                    title="Supprimer"
                                                                >
                                                                    <Trash2 size={15} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* COMMANDES REÇUES */}
                        <div className="prod-card">
                            <div className="prod-card-header">
                                <h2>Commandes reçues</h2>
                                <span className="prod-commandes-count">
                                    {commandes.filter(c => c.statut === 'en_attente').length} en attente
                                </span>
                            </div>
                            <div className="prod-card-body">
                                {loadingCommandes ? (
                                    <div className="prod-skeletons">
                                        {[1,2,3].map(i => <div key={i} className="prod-skeleton" style={{height:'100px'}} />)}
                                    </div>
                                ) : commandes.length === 0 ? (
                                    <div className="prod-empty">
                                        <ShoppingBag size={48} color="#d1d5db" />
                                        <p>Aucune commande reçue pour le moment</p>
                                    </div>
                                ) : (
                                    <div className="prod-commandes-list">
                                        {commandes.map((c) => {
                                            const s = STATUTS[c.statut] || STATUTS.en_attente;
                                            const montant = Number(c.montant ?? 0);
                                            return (
                                                <div key={c.id} className="prod-commande-item">
                                                    <div className="prod-commande-img">
                                                        {/* ✅ image uploadée uniquement */}
                                                        <ImageProduit
                                                            src={getImageSrc(c.produit)}
                                                            alt={c.produit?.nom}
                                                            className="prod-commande-photo"
                                                        />
                                                    </div>
                                                    <div className="prod-commande-info">
                                                        <div className="prod-commande-top">
                                                            <div>
                                                                <p className="prod-commande-produit">{c.produit?.nom}</p>
                                                                <p className="prod-commande-acheteur">
                                                                    🛒 {c.acheteur?.prenom} {c.acheteur?.nom}
                                                                </p>
                                                            </div>
                                                            <span className="prod-badge" style={{color: s.color, background: s.bg}}>
                                                                {s.text}
                                                            </span>
                                                        </div>
                                                        <div className="prod-commande-meta">
                                                            <span>{c.quantite} kg</span>
                                                            {/* ✅ c.montant pas c.montant_total */}
                                                            <span className="prod-commande-prix">
                                                                {isNaN(montant) ? '—' : montant.toLocaleString()} FCFA
                                                            </span>
                                                            <span>{new Date(c.created_at).toLocaleDateString('fr-FR')}</span>
                                                        </div>
                                                        <div className="prod-commande-actions">
                                                            {c.statut === 'en_attente' && (
                                                                <button
                                                                    onClick={() => handleValider(c.id)}
                                                                    disabled={validantId === c.id}
                                                                    className="prod-btn-valider"
                                                                >
                                                                    {validantId === c.id ? 'Validation...' : '✓ Valider'}
                                                                </button>
                                                            )}
                                                            {c.statut === 'validee' && (
                                                                <button
                                                                    onClick={() => handleLivrer(c.id)}
                                                                    disabled={livrantId === c.id}
                                                                    className="prod-btn-livrer"
                                                                >
                                                                    {livrantId === c.id ? 'Livraison...' : '🚚 Marquer livré'}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* COLONNE DROITE */}
                    <div className="prod-col-side">

                        {/* ACTIONS RAPIDES */}
                        <div className="prod-card">
                            <div className="prod-card-header">
                                <h2>Actions rapides</h2>
                            </div>
                            <div className="prod-card-body">
                                <div className="prod-actions-list">
                                    <Link to="/producteur/publier" className="prod-quick-action">
                                        <Plus size={18} color="#16a34a" />
                                        <span>Publier un nouveau produit</span>
                                    </Link>
                                    <Link to="/produits" className="prod-quick-action">
                                        <Eye size={18} color="#2563eb" />
                                        <span>Voir les prix du marché</span>
                                    </Link>
                                    <Link to="/profil" className="prod-quick-action">
                                        <Edit size={18} color="#9333ea" />
                                        <span>Modifier mon profil</span>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* RÉSUMÉ COMMANDES */}
                        <div className="prod-card">
                            <div className="prod-card-header">
                                <h2>Résumé commandes</h2>
                            </div>
                            <div className="prod-card-body">
                                <div className="prod-resume-list">
                                    {Object.entries(STATUTS).map(([key, val]) => (
                                        <div key={key} className="prod-resume-item">
                                            <span className="prod-resume-label">{val.text}</span>
                                            <span
                                                className="prod-resume-count"
                                                style={{color: val.color, background: val.bg}}
                                            >
                                                {commandes.filter(c => c.statut === key).length}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* STOCK FAIBLE */}
                        {produits.filter(p => p.quantite < 10 && p.quantite > 0).length > 0 && (
                            <div className="prod-card prod-card-warning">
                                <div className="prod-card-body">
                                    <h3 className="prod-warning-title">⚠️ Stock faible</h3>
                                    <div className="prod-warning-list">
                                        {produits
                                            .filter(p => p.quantite < 10 && p.quantite > 0)
                                            .map(p => (
                                                <div key={p.id} className="prod-warning-item">
                                                    <span>{p.nom}</span>
                                                    <span className="prod-warning-qty">{p.quantite} kg</span>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ajouter prod-img-placeholder dans producteur.css */}
                        <style>{`
                            .prod-img-placeholder {
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                background: #f3f4f6;
                                border-radius: 6px;
                                flex-shrink: 0;
                            }
                        `}</style>
                    </div>
                </div>
            </main>
        </div>
    );
}  