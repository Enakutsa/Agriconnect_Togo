import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Calendar, DollarSign, LogOut, Menu, X, Trash2, CreditCard } from 'lucide-react';
import commandeService from '../../services/commande.service';
import paiementService from '../../services/paiement.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/orderhistory.css';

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
            <div className="oh-img-placeholder">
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

export default function OrderHistory() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [commandes,    setCommandes]    = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [activeTab,    setActiveTab]    = useState('all');
    const [annulantId,   setAnnulantId]   = useState(null);
    const [supprimantId, setSupprimantId] = useState(null);
    const [payantId,     setPayantId]     = useState(null);
    const [menuOpen,     setMenuOpen]     = useState(false);

    // ✅ Charger le script FedaPay au montage
    useEffect(() => {
        const script = document.createElement('script');
        script.src   = 'https://cdn.fedapay.com/checkout.js?v=1.1.7';
        script.async = true;
        document.body.appendChild(script);
        return () => {
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, []);

    useEffect(() => {
        commandeService.mesCommandes()
            .then(res => setCommandes(Array.isArray(res.data) ? res.data : []))
            .catch(() => setCommandes([]))
            .finally(() => setLoading(false));
    }, []);

    // ✅ Payer une commande via FedaPay
    const handlePayer = async (commande) => {
        setPayantId(commande.id);
        try {
            const res = await paiementService.initier(commande.id);
            const { token, public_key } = res.data;

            // ✅ Ouvrir le widget FedaPay
            window.FedaPay.init({
                public_key,
                transaction: { token },
                onComplete: async (transaction) => {
                    if (transaction.reason === 'CHECKOUT COMPLETE') {
                        // Vérifier le statut côté backend
                        try {
                            const verif = await paiementService.verifier(commande.id);
                            if (verif.data.statut === 'validee') {
                                // Mettre à jour localement
                                setCommandes(prev =>
                                    prev.map(c =>
                                        c.id === commande.id
                                            ? { ...c, statut: 'validee' }
                                            : c
                                    )
                                );
                                alert('✅ Paiement effectué avec succès !');
                            } else {
                                alert('⏳ Paiement en cours de traitement...');
                            }
                        } catch {
                            alert('⏳ Paiement reçu, vérification en cours...');
                        }
                    } else {
                        alert('❌ Paiement annulé ou échoué.');
                    }
                    setPayantId(null);
                },
            }).open();

        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de l\'initiation du paiement.');
            setPayantId(null);
        }
    };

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
                        <Link to="/consommateur"  className="oh-nav-link">Tableau de bord</Link>
                        <Link to="/produits"      className="oh-nav-link">Produits</Link>
                        <Link to="/mes-commandes" className="oh-nav-link active">Mes commandes</Link>
                        <Link to="/profil"        className="oh-nav-link">Profil</Link>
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

                <div className="oh-breadcrumb">
                    <Link to="/consommateur" className="oh-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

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
                            <p className="oh-stat-value" style={{fontSize:'1.2rem'}}>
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
                                            <ImageCommande src={getImageSrc(c)} alt={c.produit?.nom} />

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
                                                    <span><Package size={14} />{c.quantite} kg</span>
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
                                                        <p className="oh-commande-prix">
                                                            {getMontant(c).toLocaleString()} FCFA
                                                        </p>
                                                    </div>

                                                    <div className="oh-commande-actions">
                                                        <Link to={`/produits/${c.produit_id}`} className="oh-btn-voir">
                                                            Voir le produit
                                                        </Link>

                                                        {/* ✅ Bouton Payer — commande en_attente */}
                                                        {c.statut === 'en_attente' && (
                                                            <button
                                                                onClick={() => handlePayer(c)}
                                                                disabled={payantId === c.id}
                                                                className="oh-btn-payer"
                                                            >
                                                                <CreditCard size={14} />
                                                                {payantId === c.id ? 'Chargement...' : 'Payer'}
                                                            </button>
                                                        )}

                                                        {/* ✅ Annuler si en_attente */}
                                                        {c.statut === 'en_attente' && (
                                                            <button
                                                                onClick={() => handleAnnuler(c.id)}
                                                                disabled={annulantId === c.id}
                                                                className="oh-btn-annuler"
                                                            >
                                                                {annulantId === c.id ? 'Annulation...' : 'Annuler'}
                                                            </button>
                                                        )}

                                                        {/* ✅ Supprimer si annulee ou livree */}
                                                        {(c.statut === 'annulee' || c.statut === 'livree') && (
                                                            <button
                                                                onClick={() => handleSupprimer(c.id)}
                                                                disabled={supprimantId === c.id}
                                                                className="oh-btn-supprimer"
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