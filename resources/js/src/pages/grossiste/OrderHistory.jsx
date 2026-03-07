import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Calendar, DollarSign, LogOut, Menu, X, Trash2 } from 'lucide-react';
import commandeService from '../../services/commande.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/grossiste-orders.css';

const getImageSrc = (c) => {
    if (c.produit?.image_url) return c.produit.image_url;
    if (c.produit?.image)     return `http://localhost:8000/storage/${c.produit.image}`;
    return null;
};

const getMontant = (c) => {
    const m = Number(c.montant ?? 0);
    return isNaN(m) ? 0 : m;
};

const ImageCommande = ({ src, alt }) => {
    const [erreur, setErreur] = useState(false);
    if (!src || erreur) {
        return (
            <div className="go-img-placeholder">
                <Package size={36} color="#9ca3af" />
            </div>
        );
    }
    return <img src={src} alt={alt || 'Produit'} onError={() => setErreur(true)} />;
};

const STATUTS = {
    en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
    validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
    livree:     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
    annulee:    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
};

export default function GrossisteOrderHistory() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [commandes,    setCommandes]    = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [activeTab,    setActiveTab]    = useState('all');
    const [annulantId,   setAnnulantId]   = useState(null);
    const [supprimantId, setSupprimantId] = useState(null);
    const [menuOpen,     setMenuOpen]     = useState(false);

    useEffect(() => {
        commandeService.mesCommandes()
            .then(res => setCommandes(Array.isArray(res.data) ? res.data : []))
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

    const handleSupprimer = async (id) => {
        if (!confirm('Supprimer définitivement cette commande de votre historique ?')) return;
        setSupprimantId(id);
        try {
            await commandeService.supprimer(id);
            setCommandes(prev => prev.filter(c => c.id !== id));
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de la suppression.');
        } finally {
            setSupprimantId(null);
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

    const montantTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => sum + getMontant(c), 0);

    const volumeTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => sum + (Number(c.quantite) || 0), 0);

    const displayed = filtered[activeTab] || commandes;

    return (
        <div className="go-layout">

            {/* HEADER */}
            <header className="go-header">
                <div className="go-header-inner">
                    <Link to="/" className="go-logo">
                        <div className="go-logo-box">AC</div>
                        <div>
                            <p className="go-logo-title">AgriConnect</p>
                            <p className="go-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="go-nav">
                        <Link to="/grossiste"           className="go-nav-link">Tableau de bord</Link>
                        <Link to="/produits"            className="go-nav-link">Catalogue</Link>
                        <Link to="/grossiste/commandes" className="go-nav-link active">Mes commandes</Link>
                        <Link to="/profil"              className="go-nav-link">Profil</Link>
                    </nav>

                    <div className="go-header-actions">
                        <span className="go-user-name">🏢 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="go-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="go-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <div className="go-mobile-menu">
                        <Link to="/grossiste">Tableau de bord</Link>
                        <Link to="/produits">Catalogue</Link>
                        <Link to="/grossiste/commandes">Mes commandes</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="go-main">

                <div className="go-breadcrumb">
                    <Link to="/grossiste" className="go-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

                <div className="go-page-title">
                    <h1>Mes commandes</h1>
                    <p>Historique de vos achats en gros et suivi des livraisons</p>
                </div>

                {/* STATS */}
                <div className="go-stats-grid">
                    <div className="go-stat-card">
                        <div>
                            <p className="go-stat-label">Total commandes</p>
                            <p className="go-stat-value">{loading ? '...' : commandes.length}</p>
                        </div>
                        <div className="go-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <Package size={24} />
                        </div>
                    </div>
                    <div className="go-stat-card">
                        <div>
                            <p className="go-stat-label">En attente</p>
                            <p className="go-stat-value">{loading ? '...' : filtered.en_attente.length}</p>
                        </div>
                        <div className="go-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Calendar size={24} />
                        </div>
                    </div>
                    <div className="go-stat-card">
                        <div>
                            <p className="go-stat-label">Volume total</p>
                            <p className="go-stat-value" style={{fontSize:'1.4rem'}}>
                                {loading ? '...' : `${volumeTotal.toLocaleString()} kg`}
                            </p>
                        </div>
                        <div className="go-stat-icon" style={{background:'#faf5ff', color:'#9333ea'}}>
                            <DollarSign size={24} />
                        </div>
                    </div>
                    <div className="go-stat-card">
                        <div>
                            <p className="go-stat-label">Montant total</p>
                            <p className="go-stat-value" style={{fontSize:'1.1rem'}}>
                                {loading ? '...' : `${montantTotal.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="go-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <DollarSign size={24} />
                        </div>
                    </div>
                </div>

                {/* CARD */}
                <div className="go-card">

                    {/* TABS */}
                    <div className="go-tabs">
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
                                className={`go-tab ${activeTab === tab.key ? 'active' : ''}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="go-card-body">
                        {loading ? (
                            <div className="go-skeletons">
                                {[1,2,3].map(i => <div key={i} className="go-skeleton" />)}
                            </div>
                        ) : displayed.length === 0 ? (
                            <div className="go-empty">
                                <Package size={56} color="#d1d5db" />
                                <p>Aucune commande dans cette catégorie</p>
                                <Link to="/produits" className="go-btn-explorer">
                                    Explorer le catalogue
                                </Link>
                            </div>
                        ) : (
                            <div className="go-commandes-list">
                                {displayed.map((c) => {
                                    const s = STATUTS[c.statut] || STATUTS.en_attente;
                                    return (
                                        <div key={c.id} className="go-commande-card">

                                            <ImageCommande src={getImageSrc(c)} alt={c.produit?.nom} />

                                            <div className="go-commande-info">
                                                <div className="go-commande-top">
                                                    <div>
                                                        <h3 className="go-commande-nom">{c.produit?.nom}</h3>
                                                        <p className="go-commande-id">Commande #{c.id}</p>
                                                    </div>
                                                    <span className="go-badge" style={{color: s.color, background: s.bg}}>
                                                        {s.text}
                                                    </span>
                                                </div>

                                                <div className="go-commande-meta">
                                                    <span><Package size={14} /> {c.quantite} kg</span>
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

                                                <div className="go-commande-footer">
                                                    <div>
                                                        <p className="go-commande-prix-label">Montant total</p>
                                                        <p className="go-commande-prix">
                                                            {getMontant(c).toLocaleString()} FCFA
                                                        </p>
                                                    </div>

                                                    <div className="go-commande-actions">
                                                        <Link to={`/produits/${c.produit_id}`} className="go-btn-voir">
                                                            Voir le produit
                                                        </Link>

                                                        {/* ✅ Annuler si en_attente */}
                                                        {c.statut === 'en_attente' && (
                                                            <button
                                                                onClick={() => handleAnnuler(c.id)}
                                                                disabled={annulantId === c.id}
                                                                className="go-btn-annuler"
                                                            >
                                                                {annulantId === c.id ? 'Annulation...' : 'Annuler'}
                                                            </button>
                                                        )}

                                                        {/* ✅ Supprimer si annulee ou livree */}
                                                        {(c.statut === 'annulee' || c.statut === 'livree') && (
                                                            <button
                                                                onClick={() => handleSupprimer(c.id)}
                                                                disabled={supprimantId === c.id}
                                                                className="go-btn-supprimer"
                                                                title="Supprimer de l'historique"
                                                            >
                                                                {supprimantId === c.id
                                                                    ? 'Suppression...'
                                                                    : <><Trash2 size={14} /> Supprimer</>
                                                                }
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