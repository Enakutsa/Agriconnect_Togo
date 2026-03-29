import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Package, TrendingUp, ShoppingBag, Plus, Eye,
    Edit, Trash2, LogOut, Menu, X, Users, Store, BarChart2
} from 'lucide-react';
import produitService  from '../../services/produit.service';
import commandeService from '../../services/commande.service';
import authService     from '../../services/auth.service';
import { useAuth }        from '../../hooks/useAuth';
import NotificationBell   from '../../components/NotificationBell';
import '../../assets/styles/pages/producteur.css';

const getImageSrc = (p) => {
    if (p?.image_url) return p.image_url;
    if (p?.image)     return `http://localhost:8000/storage/${p.image}`;
    return null;
};

const ImageProduit = ({ src, alt, className }) => {
    const [err, setErr] = useState(false);
    if (!src || err) {
        return (
            <div className={`${className} prod-img-placeholder`}>
                <Package size={20} color="#9ca3af" />
            </div>
        );
    }
    return <img src={src} alt={alt} className={className} onError={() => setErr(true)} />;
};

const STATUTS_COMMANDE = {
    en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
    validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
    livree:     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
    annulee:    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
};

const StatutProduit = ({ statut }) => {
    const map = {
        disponible: { label: 'Disponible', cls: 'green' },
        epuise:     { label: 'Épuisé',     cls: 'red'   },
        suspendu:   { label: 'Suspendu',   cls: 'grey'  },
    };
    const s = map[statut] || { label: statut ?? '—', cls: 'grey' };
    return <span className={`prod-dispo ${s.cls}`}>{s.label}</span>;
};

const CommandeItem = ({ c, validantId, livrantId, onValider, onLivrer }) => {
    const s       = STATUTS_COMMANDE[c.statut] || STATUTS_COMMANDE.en_attente;
    const montant = Number(c.montant ?? 0);
    const role    = c.acheteur?.role ?? '';

    return (
        <div className="prod-commande-item">
            <ImageProduit
                src={getImageSrc(c.produit)}
                alt={c.produit?.nom}
                className="prod-commande-photo"
            />
            <div className="prod-commande-info">
                <div className="prod-commande-top">
                    <div>
                        <p className="prod-commande-produit">{c.produit?.nom}</p>
                        <div className="prod-acheteur-row">
                            <span className="prod-acheteur-nom">
                                {c.acheteur?.prenom} {c.acheteur?.nom}
                            </span>
                            <span className={`prod-role-badge ${role}`}>
                                {role === 'grossiste' ? '🏢 Grossiste' : '🛒 Consommateur'}
                            </span>
                        </div>
                    </div>
                    <span className="prod-badge" style={{ color: s.color, background: s.bg }}>
                        {s.text}
                    </span>
                </div>
                <div className="prod-commande-meta">
                    <span>{c.quantite} {c.produit?.unite || 'kg'}</span>
                    <span className="prod-commande-prix">
                        {isNaN(montant) ? '—' : montant.toLocaleString()} FCFA
                    </span>
                    <span>{new Date(c.created_at).toLocaleDateString('fr-FR')}</span>
                </div>
                <div className="prod-commande-actions">
                    {c.statut === 'en_attente' && (
                        <button
                            onClick={() => onValider(c.id)}
                            disabled={validantId === c.id}
                            className="prod-btn-valider"
                        >
                            {validantId === c.id ? 'Validation...' : '✓ Valider'}
                        </button>
                    )}
                    {c.statut === 'validee' && (
                        <button
                            onClick={() => onLivrer(c.id)}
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
};

export default function ProducteurDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [produits,         setProduits]         = useState([]);
    const [commandes,        setCommandes]        = useState([]);
    const [loadingProduits,  setLoadingProduits]  = useState(true);
    const [loadingCommandes, setLoadingCommandes] = useState(true);
    const [supprimantId,     setSupprimantId]     = useState(null);
    const [validantId,       setValidantId]       = useState(null);
    const [livrantId,        setLivrantId]        = useState(null);
    const [menuOpen,         setMenuOpen]         = useState(false);
    const [tabCommandes,     setTabCommandes]     = useState('all');

    useEffect(() => {
        produitService.mesProduits()
            .then(r => setProduits(Array.isArray(r.data) ? r.data : []))
            .catch(() => setProduits([]))
            .finally(() => setLoadingProduits(false));

        commandeService.commandesRecues()
            .then(r => setCommandes(Array.isArray(r.data) ? r.data : []))
            .catch(() => setCommandes([]))
            .finally(() => setLoadingCommandes(false));
    }, []);

    const handleSupprimer = async (id) => {
        if (!confirm('Supprimer ce produit ?')) return;
        setSupprimantId(id);
        try {
            await produitService.destroy(id);
            setProduits(p => p.filter(x => x.id !== id));
        } catch (e) {
            alert(e.response?.data?.message || 'Erreur suppression.');
        } finally { setSupprimantId(null); }
    };

    const handleValider = async (id) => {
        setValidantId(id);
        try {
            await commandeService.valider(id);
            setCommandes(c => c.map(x => x.id === id ? { ...x, statut: 'validee' } : x));
        } catch (e) {
            alert(e.response?.data?.message || 'Erreur validation.');
        } finally { setValidantId(null); }
    };

    const handleLivrer = async (id) => {
        setLivrantId(id);
        try {
            await commandeService.livrer(id);
            setCommandes(c => c.map(x => x.id === id ? { ...x, statut: 'livree' } : x));
        } catch (e) {
            alert(e.response?.data?.message || 'Erreur livraison.');
        } finally { setLivrantId(null); }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const conso = commandes.filter(c =>
        (c.acheteur?.role ?? '').toLowerCase() === 'consommateur'
    );
    const gros = commandes.filter(c =>
        (c.acheteur?.role ?? '').toLowerCase() === 'grossiste'
    );

    const commandesAffichees =
        tabCommandes === 'consommateur' ? conso :
        tabCommandes === 'grossiste'    ? gros  :
        commandes;

    const revenuTotal = commandes
        .filter(c => c.statut !== 'annulee')
        .reduce((sum, c) => {
            const m = Number(c.montant ?? 0);
            return sum + (isNaN(m) ? 0 : m);
        }, 0);

    const TABS = [
        { key: 'all',          label: 'Toutes',        count: commandes.length, icon: null },
        { key: 'consommateur', label: 'Consommateurs', count: conso.length,     icon: <Users size={14}/> },
        { key: 'grossiste',    label: 'Grossistes',    count: gros.length,      icon: <Store size={14}/> },
    ];

    return (
        <div className="prod-layout">

            {/* ── HEADER ── */}
            <header className="prod-header">
                <div className="prod-header-inner">
                    <Link to="/" className="prod-logo">
                        <div className="prod-logo-box">AC</div>
                        <div>
                            <p className="prod-logo-title">AgriConnect</p>
                            <p className="prod-logo-sub">Togo</p>
                        </div>
                    </Link>

                    {/* ✅ Nav avec lien Historique ventes */}
                    <nav className="prod-nav">
                        <Link to="/producteur"         className="prod-nav-link active">Tableau de bord</Link>
                        <Link to="/producteur/publier" className="prod-nav-link">Publier un produit</Link>
                        <Link to="/producteur/commandes" className="prod-nav-link">Commandes</Link>
                        <Link to="/producteur/ventes"  className="prod-nav-link">Historique ventes</Link>
                        <Link to="/messages"           className="prod-nav-link">💬 Messages</Link>
                        <Link to="/profil"             className="prod-nav-link">Profil</Link>
                    </nav>

                    <div className="prod-header-actions">
                        <span className="prod-user-name">👨‍🌾 {user?.prenom} {user?.nom}</span>
                        <NotificationBell />
                        <button onClick={handleLogout} className="prod-logout-btn">
                            <LogOut size={15}/> Déconnexion
                        </button>
                    </div>
                    <button className="prod-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24}/> : <Menu size={24}/>}
                    </button>
                </div>

                {/* ✅ Mobile menu avec lien Historique ventes */}
                {menuOpen && (
                    <div className="prod-mobile-menu">
                        <Link to="/producteur">Tableau de bord</Link>
                        <Link to="/producteur/publier">Publier un produit</Link>
                        <Link to="/producteur/ventes">Historique ventes</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="prod-main">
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
                        <div className="prod-stat-icon" style={{background:'#eff6ff',color:'#2563eb'}}>
                            <Package size={24}/>
                        </div>
                    </div>
                    <div className="prod-stat-card">
                        <div>
                            <p className="prod-stat-label">Commandes reçues</p>
                            <p className="prod-stat-value">{loadingCommandes ? '...' : commandes.length}</p>
                        </div>
                        <div className="prod-stat-icon" style={{background:'#f0fdf4',color:'#16a34a'}}>
                            <ShoppingBag size={24}/>
                        </div>
                    </div>
                    <div className="prod-stat-card">
                        <div>
                            <p className="prod-stat-label">Revenu total</p>
                            <p className="prod-stat-value" style={{fontSize:'1.2rem'}}>
                                {loadingCommandes ? '...' : `${revenuTotal.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="prod-stat-icon" style={{background:'#faf5ff',color:'#9333ea'}}>
                            <TrendingUp size={24}/>
                        </div>
                    </div>
                </div>

                <div className="prod-grid">
                    {/* ── COL PRINCIPALE ── */}
                    <div className="prod-col-main">

                        {/* MES PRODUITS */}
                        <div className="prod-card">
                            <div className="prod-card-header">
                                <h2>Mes produits</h2>
                                <Link to="/producteur/publier" className="prod-btn-publier">
                                    <Plus size={16}/> Publier un produit
                                </Link>
                            </div>
                            <div className="prod-card-body">
                                {loadingProduits ? (
                                    <div className="prod-skeletons">
                                        {[1,2,3].map(i => <div key={i} className="prod-skeleton" style={{height:'60px'}}/>)}
                                    </div>
                                ) : produits.length === 0 ? (
                                    <div className="prod-empty">
                                        <Package size={48} color="#d1d5db"/>
                                        <p>Aucun produit publié pour le moment</p>
                                        <Link to="/producteur/publier" className="prod-btn-publier">
                                            <Plus size={16}/> Publier mon premier produit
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
                                                {produits.map(p => (
                                                    <tr key={p.id}>
                                                        <td>
                                                            <div className="prod-table-produit">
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
                                                        <td>{p.quantite} {p.unite || 'kg'}</td>
                                                        <td><StatutProduit statut={p.statut}/></td>
                                                        <td>
                                                            <div className="prod-table-actions">
                                                                <Link to={`/produits/${p.id}`}
                                                                    className="prod-action-btn" title="Voir">
                                                                    <Eye size={15}/>
                                                                </Link>
                                                                <Link to={`/producteur/produit/${p.id}/modifier`}
                                                                    className="prod-action-btn" title="Modifier">
                                                                    <Edit size={15}/>
                                                                </Link>
                                                                <button
                                                                    onClick={() => handleSupprimer(p.id)}
                                                                    disabled={supprimantId === p.id}
                                                                    className="prod-action-btn red"
                                                                    title="Supprimer"
                                                                >
                                                                    <Trash2 size={15}/>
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

                        {/* APERÇU COMMANDES — lien vers page dédiée */}
                        <div className="prod-card">
                            <div className="prod-card-header">
                                <h2>Commandes reçues</h2>
                                <Link to="/producteur/commandes" className="prod-btn-publier">
                                    <ShoppingBag size={15}/> Voir tout
                                </Link>
                            </div>
                            <div className="prod-card-body">
                                {loadingCommandes ? (
                                    <div className="prod-skeletons">
                                        {[1,2].map(i => <div key={i} className="prod-skeleton" style={{height:'60px'}}/>)}
                                    </div>
                                ) : commandes.filter(c => c.statut === 'en_attente').length === 0 ? (
                                    <div className="prod-empty" style={{padding:'24px 0'}}>
                                        <ShoppingBag size={40} color="#d1d5db"/>
                                        <p>Aucune commande en attente</p>
                                        <Link to="/producteur/commandes" className="prod-btn-publier" style={{marginTop:'8px'}}>
                                            Voir toutes les commandes
                                        </Link>
                                    </div>
                                ) : (
                                    <div>
                                        {/* Afficher seulement les 3 dernières en attente */}
                                        {commandes
                                            .filter(c => c.statut === 'en_attente')
                                            .slice(0, 3)
                                            .map(c => (
                                                <div key={c.id} style={{
                                                    display:'flex', alignItems:'center',
                                                    justifyContent:'space-between',
                                                    padding:'12px 0',
                                                    borderBottom:'1px solid #f3f4f6'
                                                }}>
                                                    <div>
                                                        <p style={{fontSize:'14px', fontWeight:'600', color:'#111827', margin:0}}>
                                                            {c.produit?.nom}
                                                        </p>
                                                        <p style={{fontSize:'12px', color:'#6b7280', margin:0}}>
                                                            {c.acheteur?.prenom} {c.acheteur?.nom} — {c.quantite} {c.produit?.unite || 'kg'}
                                                        </p>
                                                    </div>
                                                    <span style={{
                                                        fontSize:'12px', fontWeight:'600',
                                                        color:'#d97706', background:'#fffbeb',
                                                        padding:'3px 10px', borderRadius:'999px'
                                                    }}>
                                                        En attente
                                                    </span>
                                                </div>
                                            ))
                                        }
                                        <Link to="/producteur/commandes" style={{
                                            display:'block', textAlign:'center',
                                            marginTop:'12px', fontSize:'13px',
                                            color:'#16a34a', textDecoration:'none', fontWeight:'600'
                                        }}>
                                            Voir toutes les commandes ({commandes.length}) →
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ── COL DROITE ── */}
                    <div className="prod-col-side">

                        {/* ACTIONS RAPIDES */}
                        <div className="prod-card">
                            <div className="prod-card-header"><h2>Actions rapides</h2></div>
                            <div className="prod-card-body">
                                <div className="prod-actions-list">
                                    <Link to="/producteur/publier" className="prod-quick-action">
                                        <Plus size={18} color="#16a34a"/>
                                        <span>Publier un nouveau produit</span>
                                    </Link>
                                    <Link to="/producteur/commandes" className="prod-quick-action">
                                        <ShoppingBag size={18} color="#2563eb"/>
                                        <span>Gérer les commandes reçues</span>
                                    </Link>
                                    {/* ✅ NEW */}
                                    <Link to="/producteur/ventes" className="prod-quick-action">
                                        <TrendingUp size={18} color="#d97706"/>
                                        <span>Voir l'historique des ventes</span>
                                    </Link>
                                    <Link to="/producteur/stock" className="prod-quick-action">
                                        <BarChart2 size={18} color="#16a34a"/>
                                        <span>Gérer mes stocks</span>
                                    </Link>
                                    <Link to="/produits" className="prod-quick-action">
                                        <Eye size={18} color="#2563eb"/>
                                        <span>Voir les prix du marché</span>
                                    </Link>
                                    <Link to="/profil" className="prod-quick-action">
                                        <Edit size={18} color="#9333ea"/>
                                        <span>Modifier mon profil</span>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* RÉSUMÉ COMMANDES */}
                        <div className="prod-card">
                            <div className="prod-card-header"><h2>Résumé commandes</h2></div>
                            <div className="prod-card-body">
                                <div className="prod-resume-list">
                                    {Object.entries(STATUTS_COMMANDE).map(([key, val]) => (
                                        <div key={key} className="prod-resume-item">
                                            <span className="prod-resume-label">{val.text}</span>
                                            <span className="prod-resume-count"
                                                style={{color: val.color, background: val.bg}}>
                                                {commandes.filter(c => c.statut === key).length}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="prod-repartition">
                                    <p className="prod-repartition-titre">Par type d'acheteur</p>
                                    <div className="prod-repartition-row">
                                        <span className="prod-role-badge consommateur">
                                            <Users size={11}/> Consommateurs
                                        </span>
                                        <strong>{conso.length}</strong>
                                    </div>
                                    <div className="prod-repartition-row">
                                        <span className="prod-role-badge grossiste">
                                            <Store size={11}/> Grossistes
                                        </span>
                                        <strong>{gros.length}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RÉSUMÉ PRODUITS */}
                        <div className="prod-card">
                            <div className="prod-card-header"><h2>Résumé produits</h2></div>
                            <div className="prod-card-body">
                                <div className="prod-resume-list">
                                    {[
                                        { key:'disponible', label:'Disponibles', color:'#16a34a', bg:'#f0fdf4' },
                                        { key:'epuise',     label:'Épuisés',     color:'#dc2626', bg:'#fef2f2' },
                                        { key:'suspendu',   label:'Suspendus',   color:'#6b7280', bg:'#f3f4f6' },
                                    ].map(s => (
                                        <div key={s.key} className="prod-resume-item">
                                            <span className="prod-resume-label">{s.label}</span>
                                            <span className="prod-resume-count"
                                                style={{color: s.color, background: s.bg}}>
                                                {produits.filter(p => p.statut === s.key).length}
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
                                                    <span className="prod-warning-qty">{p.quantite} {p.unite || 'kg'}</span>
                                                </div>
                                            ))
                                        }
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