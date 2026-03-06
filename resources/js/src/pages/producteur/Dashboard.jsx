import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, TrendingUp, ShoppingBag, Plus, Eye, Edit, Trash2, LogOut, Menu, X } from 'lucide-react';
import produitService from '../../services/produit.service';
import commandeService from '../../services/commande.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/producteur.css';

const getDefaultImage = (nom) => {
    if (!nom) return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
    const n = nom.toLowerCase();
    if (n.includes('maïs') || n.includes('mais'))   return 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400';
    if (n.includes('tomate'))   return 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400';
    if (n.includes('igname'))   return 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=400';
    if (n.includes('manioc'))   return 'https://images.unsplash.com/photo-1637360689267-1d9579ca3a3c?w=400';
    if (n.includes('banane'))   return 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400';
    if (n.includes('mangue'))   return 'https://images.unsplash.com/photo-1601493700631-2851bdcae81b?w=400';
    if (n.includes('ananas'))   return 'https://images.unsplash.com/photo-1550828520-4cb496926fc9?w=400';
    if (n.includes('avocat'))   return 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400';
    if (n.includes('piment'))   return 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=400';
    if (n.includes('oignon'))   return 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400';
    if (n.includes('riz'))      return 'https://images.unsplash.com/photo-1536304993881-ff86e0c9b02b?w=400';
    if (n.includes('arachide')) return 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?w=400';
    if (n.includes('haricot') || n.includes('niébé')) return 'https://images.unsplash.com/photo-1571680322279-a226e6a4cc2a?w=400';
    if (n.includes('gombo'))    return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400';
    if (n.includes('patate'))   return 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400';
    if (n.includes('chou'))     return 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400';
    return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400';
};

const getImageSrc = (p) => {
    if (p?.image) return `http://localhost:8000/storage/${p.image}`;
    return getDefaultImage(p?.nom);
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

    const [produits, setProduits] = useState([]);
    const [commandes, setCommandes] = useState([]);
    const [loadingProduits, setLoadingProduits] = useState(true);
    const [loadingCommandes, setLoadingCommandes] = useState(true);
    const [supprimantId, setSupprimantId] = useState(null);
    const [validantId, setValidantId] = useState(null);
    const [livrantId, setLivrantId] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        // Mes produits
        produitService.mesProduits()
            .then(res => setProduits(res.data))
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));

        // Commandes reçues sur mes produits
        commandeService.commandesRecues()
            .then(res => setCommandes(res.data))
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
            alert(err.response?.data?.message || 'Erreur.');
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
            alert(err.response?.data?.message || 'Erreur.');
        } finally {
            setLivrantId(null);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const revenuTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => sum + Number(c.montant_total || 0), 0);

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
                        <Link to="/producteur" className="prod-nav-link active">Tableau de bord</Link>
                        <Link to="/producteur/publier" className="prod-nav-link">Publier un produit</Link>
                        <Link to="/profil" className="prod-nav-link">Profil</Link>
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
                                                                <img
                                                                    src={getImageSrc(p)}
                                                                    alt={p.nom}
                                                                    onError={(e) => {
                                                                        e.target.onerror = null;
                                                                        e.target.src = getDefaultImage(p.nom);
                                                                    }}
                                                                />
                                                                <div>
                                                                    <p className="prod-table-nom">{p.nom}</p>
                                                                    <p className="prod-table-marche">📍 {p.marche}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="prod-table-prix">{p.prix} FCFA</td>
                                                        <td>{p.quantite} kg</td>
                                                        <td>
                                                            <span className={`prod-dispo ${p.quantite > 0 ? 'green' : 'red'}`}>
                                                                {p.quantite > 0 ? 'Disponible' : 'Épuisé'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div className="prod-table-actions">
                                                                <Link to={`/produits/${p.id}`} className="prod-action-btn">
                                                                    <Eye size={15} />
                                                                </Link>
                                                                <Link to={`/producteur/produit/${p.id}/modifier`} className="prod-action-btn">
                                                                    <Edit size={15} />
                                                                </Link>
                                                                <button
                                                                    onClick={() => handleSupprimer(p.id)}
                                                                    disabled={supprimantId === p.id}
                                                                    className="prod-action-btn red"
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
                                            return (
                                                <div key={c.id} className="prod-commande-item">
                                                    <div className="prod-commande-img">
                                                        <img
                                                            src={getImageSrc(c.produit)}
                                                            alt={c.produit?.nom}
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                                e.target.src = getDefaultImage(c.produit?.nom);
                                                            }}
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
                                                            <span className="prod-commande-prix">{Number(c.montant_total).toLocaleString()} FCFA</span>
                                                            <span>{new Date(c.created_at).toLocaleDateString('fr-FR')}</span>
                                                        </div>
                                                        {/* ACTIONS SELON STATUT */}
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
                                        {produits.filter(p => p.quantite < 10 && p.quantite > 0).map(p => (
                                            <div key={p.id} className="prod-warning-item">
                                                <span>{p.nom}</span>
                                                <span className="prod-warning-qty">{p.quantite} kg</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}