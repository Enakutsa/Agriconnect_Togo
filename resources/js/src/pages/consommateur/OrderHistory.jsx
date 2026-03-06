import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Calendar, DollarSign, LogOut, Menu, X } from 'lucide-react';
import commandeService from '../../services/commande.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/orderhistory.css';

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

// ✅ image_url depuis backend en priorité, sinon storage, sinon default
const getImageSrc = (commande) => {
    if (commande.produit?.image_url) return commande.produit.image_url;
    if (commande.produit?.image)     return `http://localhost:8000/storage/${commande.produit.image}`;
    return getDefaultImage(commande.produit?.nom);
};

// ✅ le champ s'appelle "montant" dans la BDD (pas montant_total)
const getMontant = (c) => {
    const m = Number(c.montant ?? 0);
    return isNaN(m) ? 0 : m;
};

const STATUTS = {
    en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
    validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
    livree:     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
    annulee:    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
};

export default function OrderHistory() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');
    const [annulantId, setAnnulantId] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        commandeService.mesCommandes()
            .then(res => setCommandes(res.data))
            .catch(() => setCommandes([]))
            .finally(() => setLoading(false));
    }, []);

    const handleAnnuler = async (id) => {
        if (!confirm('Voulez-vous vraiment annuler cette commande ?')) return;
        setAnnulantId(id);
        try {
            await commandeService.annuler(id);
            setCommandes(prev =>
                prev.map(c => c.id === id ? { ...c, statut: 'annulee' } : c)
            );
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de l\'annulation.');
        } finally {
            setAnnulantId(null);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const filtered = {
        all:        commandes,
        en_attente: commandes.filter(c => c.statut === 'en_attente'),
        validee:    commandes.filter(c => c.statut === 'validee'),
        livree:     commandes.filter(c => c.statut === 'livree'),
        annulee:    commandes.filter(c => c.statut === 'annulee'),
    };

    // ✅ utilise getMontant() avec le bon champ "montant"
    const montantTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => sum + getMontant(c), 0);

    const displayed = filtered[activeTab] || commandes;

    return (
        <div className="oh-layout">

            {/* HEADER */}
            <header className="oh-header">
                <div className="oh-header-inner">
                    <Link to="/" className="oh-logo">
                        <div className="oh-logo-box">AC</div>
                        <div>
                            <p className="oh-logo-title">AgriConnect</p>
                            <p className="oh-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="oh-nav">
                        <Link to="/consommateur" className="oh-nav-link">Tableau de bord</Link>
                        <Link to="/produits" className="oh-nav-link">Produits</Link>
                        <Link to="/mes-commandes" className="oh-nav-link active">Mes commandes</Link>
                        <Link to="/profil" className="oh-nav-link">Profil</Link>
                    </nav>

                    <div className="oh-header-actions">
                        <span className="oh-user-name">👤 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="oh-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="oh-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <div className="oh-mobile-menu">
                        <Link to="/consommateur">Tableau de bord</Link>
                        <Link to="/produits">Produits</Link>
                        <Link to="/mes-commandes">Mes commandes</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="oh-main">

                {/* BREADCRUMB */}
                <div className="oh-breadcrumb">
                    <Link to="/consommateur" className="oh-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

                {/* TITRE */}
                <div className="oh-page-title">
                    <h1>Mes commandes</h1>
                    <p>Consultez l'historique de vos achats et suivez vos commandes</p>
                </div>

                {/* STATS */}
                <div className="oh-stats-grid">
                    <div className="oh-stat-card">
                        <div>
                            <p className="oh-stat-label">Total commandes</p>
                            <p className="oh-stat-value">{loading ? '...' : commandes.length}</p>
                        </div>
                        <div className="oh-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <Package size={24} />
                        </div>
                    </div>
                    <div className="oh-stat-card">
                        <div>
                            <p className="oh-stat-label">En attente</p>
                            <p className="oh-stat-value">{loading ? '...' : filtered.en_attente.length}</p>
                        </div>
                        <div className="oh-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Calendar size={24} />
                        </div>
                    </div>
                    <div className="oh-stat-card">
                        <div>
                            <p className="oh-stat-label">Montant total dépensé</p>
                            <p className="oh-stat-value">
                                {loading ? '...' : `${montantTotal.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="oh-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <DollarSign size={24} />
                        </div>
                    </div>
                </div>

                {/* CARD PRINCIPALE */}
                <div className="oh-card">

                    {/* TABS */}
                    <div className="oh-tabs">
                        {[
                            { key: 'all',        label: `Toutes (${commandes.length})` },
                            { key: 'en_attente', label: `En attente (${filtered.en_attente.length})` },
                            { key: 'validee',    label: `Validées (${filtered.validee.length})` },
                            { key: 'livree',     label: `Livrées (${filtered.livree.length})` },
                            { key: 'annulee',    label: `Annulées (${filtered.annulee.length})` },
                        ].map(tab => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`oh-tab ${activeTab === tab.key ? 'active' : ''}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* CONTENU */}
                    <div className="oh-card-body">
                        {loading ? (
                            <div className="oh-skeletons">
                                {[1,2,3].map(i => <div key={i} className="oh-skeleton" />)}
                            </div>
                        ) : displayed.length === 0 ? (
                            <div className="oh-empty">
                                <Package size={56} color="#d1d5db" />
                                <p>Aucune commande dans cette catégorie</p>
                                <Link to="/produits" className="oh-btn-explorer">
                                    Explorer les produits
                                </Link>
                            </div>
                        ) : (
                            <div className="oh-commandes-list">
                                {displayed.map((c) => {
                                    const s = STATUTS[c.statut] || STATUTS.en_attente;
                                    return (
                                        <div key={c.id} className="oh-commande-card">
                                            {/* ✅ image_url prioritaire */}
                                            <img
                                                src={getImageSrc(c)}
                                                alt={c.produit?.nom || 'Produit'}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = getDefaultImage(c.produit?.nom);
                                                }}
                                            />
                                            <div className="oh-commande-info">
                                                <div className="oh-commande-top">
                                                    <div>
                                                        <h3 className="oh-commande-nom">{c.produit?.nom}</h3>
                                                        <p className="oh-commande-id">Commande #{c.id}</p>
                                                    </div>
                                                    <span className="oh-badge" style={{color: s.color, background: s.bg}}>
                                                        {s.text}
                                                    </span>
                                                </div>

                                                <div className="oh-commande-meta">
                                                    <span>
                                                        <Package size={14} />
                                                        {c.quantite} kg
                                                    </span>
                                                    <span>
                                                        <Calendar size={14} />
                                                        {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                                    </span>
                                                    {c.produit?.marche && (
                                                        <span>📍 {c.produit.marche}</span>
                                                    )}
                                                    {c.produit?.producteur && (
                                                        <span>
                                                            👨‍🌾 {c.produit.producteur.prenom} {c.produit.producteur.nom}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="oh-commande-footer">
                                                    <div>
                                                        <p className="oh-commande-prix-label">Montant total</p>
                                                        {/* ✅ getMontant() utilise c.montant */}
                                                        <p className="oh-commande-prix">
                                                            {getMontant(c).toLocaleString()} FCFA
                                                        </p>
                                                    </div>
                                                    <div className="oh-commande-actions">
                                                        <Link to={`/produits/${c.produit_id}`} className="oh-btn-voir">
                                                            Voir le produit
                                                        </Link>
                                                        {c.statut === 'en_attente' && (
                                                            <button
                                                                onClick={() => handleAnnuler(c.id)}
                                                                disabled={annulantId === c.id}
                                                                className="oh-btn-annuler"
                                                            >
                                                                {annulantId === c.id ? 'Annulation...' : 'Annuler'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}