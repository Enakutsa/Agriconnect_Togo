import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Package, TrendingUp, ShoppingCart,
    LogOut, Menu, X, Calendar, CheckCircle, Clock
} from 'lucide-react';
import commandeService    from '../../services/commande.service';
import transactionService from '../../services/transaction.service';
import produitService     from '../../services/produit.service';
import authService        from '../../services/auth.service';
import { useAuth }        from '../../hooks/useAuth';
import '../../assets/styles/pages/grossiste-stats.css';

const STATUTS = {
    en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
    validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
    livree:     { text: 'Livrée',     color: '#2563eb', bg: '#eff6ff' },
    annulee:    { text: 'Annulée',    color: '#dc2626', bg: '#fef2f2' },
};

const STATUTS_TX = {
    en_attente: { text: 'En attente', color: '#d97706', bg: '#fffbeb' },
    validee:    { text: 'Validée',    color: '#16a34a', bg: '#f0fdf4' },
    echouee:    { text: 'Échouée',    color: '#dc2626', bg: '#fef2f2' },
    remboursee: { text: 'Remboursée', color: '#9333ea', bg: '#faf5ff' },
};

let fedaPayLoaded = false;
const loadFedaPay = () => {
    if (fedaPayLoaded || document.getElementById('fedapay-script')) {
        fedaPayLoaded = true;
        return;
    }
    const script = document.createElement('script');
    script.id    = 'fedapay-script';
    script.src   = 'https://cdn.fedapay.com/checkout.js?v=1.1.7';
    script.async = false;
    document.head.appendChild(script);
    fedaPayLoaded = true;
};

export default function GrossisteStats() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [commandes,    setCommandes]    = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loadingCmd,   setLoadingCmd]   = useState(true);
    const [loadingTx,    setLoadingTx]    = useState(true);
    const [activeTab,    setActiveTab]    = useState('historique');
    const [menuOpen,     setMenuOpen]     = useState(false);

    const [planForm,    setPlanForm]    = useState({ produit: '', quantite: '', budget: '' });
    const [planResults, setPlanResults] = useState([]);
    const [planLoading, setPlanLoading] = useState(false);
    const [planDone,    setPlanDone]    = useState(false);

    useEffect(() => {
        commandeService.mesCommandes()
            .then(r => setCommandes(Array.isArray(r.data) ? r.data : []))
            .catch(() => setCommandes([]))
            .finally(() => setLoadingCmd(false));
        transactionService.mesTransactions()
            .then(r => setTransactions(Array.isArray(r.data) ? r.data : []))
            .catch(() => setTransactions([]))
            .finally(() => setLoadingTx(false));
    }, []);

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    // ✅ Payer via FedaPay — mode direct (amount + description)
    const handlePayer = async (commande) => {
        setPayantId(commande.id);
        try {
            const res = await paiementService.initier(commande.id);
            const { montant, description, public_key, customer } = res.data;

            if (!montant || !public_key) {
                alert('❌ Réponse invalide du serveur.');
                setPayantId(null);
                return;
            }

            const wait = (ms) => new Promise(r => setTimeout(r, ms));
            let tries = 0;
            while (!window.FedaPay && tries < 30) {
                await wait(300);
                tries++;
            }

            if (!window.FedaPay) {
                alert('❌ FedaPay non chargé. Rechargez la page.');
                setPayantId(null);
                return;
            }

            // ✅ Mode direct : amount + description (plus de token)
            window.FedaPay.init({
                public_key  : String(public_key),
                transaction : {
                    amount      : montant,
                    description : String(description),
                },
                customer: {
                    firstname    : customer?.firstname || '',
                    lastname     : customer?.lastname  || '',
                    email        : customer?.email     || '',
                    phone_number : {
                        number  : customer?.phone || '00000000',
                        country : 'TG',
                    },
                },
                onComplete: async (resp) => {
                    if (resp.reason === 'CHECKOUT COMPLETE') {
                        try {
                            await paiementService.confirmer(commande.id, resp.transaction?.id);
                            setCommandes(prev =>
                                prev.map(c => c.id === commande.id ? { ...c, statut: 'validee' } : c)
                            );
                            alert('✅ Paiement effectué avec succès !');
                        } catch {
                            alert('✅ Paiement reçu ! Statut mis à jour prochainement.');
                        }
                    } else {
                        alert('❌ Paiement annulé.');
                    }
                    setPayantId(null);
                },
            }).open();

        } catch (err) {
            alert('❌ ' + (err.response?.data?.message || 'Erreur paiement.'));
            setPayantId(null);
        }
    };

    const cmdLivrees  = commandes.filter(c => c.statut === 'livree');
    const cmdAttente  = commandes.filter(c => c.statut === 'en_attente');
    const cmdValidees = commandes.filter(c => c.statut === 'validee');
    const montantTotal = cmdLivrees.reduce((s, c) => s + (Number(c.montant) || 0), 0);
    const volumeTotal  = cmdLivrees.reduce((s, c) => s + (Number(c.quantite) || 0), 0);

    const statsByProduit = commandes.reduce((acc, c) => {
        const nom = c.produit?.nom || 'Inconnu';
        if (!acc[nom]) acc[nom] = { nom, quantite: 0, montant: 0, count: 0 };
        if (c.statut !== 'annulee') {
            acc[nom].quantite += Number(c.quantite) || 0;
            acc[nom].montant  += Number(c.montant)  || 0;
            acc[nom].count    += 1;
        }
        return acc;
    }, {});

    const topProduits = Object.values(statsByProduit)
        .sort((a, b) => b.montant - a.montant)
        .slice(0, 5);

    const handlePlanifier = async (e) => {
        e.preventDefault();
        const q = planForm.produit.trim();
        if (!q) return;
        setPlanLoading(true);
        setPlanDone(false);
        try {
            const res = await produitService.rechercher(q);
            let data = [];
            if (Array.isArray(res.data))               data = res.data;
            else if (Array.isArray(res.data?.produits)) data = res.data.produits;
            else if (Array.isArray(res.data?.data))     data = res.data.data;
            data = data.filter(p => p.statut !== 'epuise');
            if (planForm.quantite) {
                const qte = Number(planForm.quantite);
                data = data.filter(p => p.quantite >= qte);
            }
            if (planForm.budget) {
                const budget   = Number(planForm.budget);
                const quantite = Number(planForm.quantite) || 1;
                data = data.filter(p => p.prix * quantite <= budget);
            }
            setPlanResults(data);
            setPlanDone(true);
        } catch {
            setPlanResults([]);
            setPlanDone(true);
        } finally {
            setPlanLoading(false);
        }
    };

    return (
        <div className="gs-layout">
            <header className="gs-header">
                <div className="gs-header-inner">
                    <Link to="/" className="gs-logo">
                        <div className="gs-logo-box">AC</div>
                        <div>
                            <p className="gs-logo-title">AgriConnect</p>
                            <p className="gs-logo-sub">Togo</p>
                        </div>
                    </Link>
                    <nav className="gs-nav">
                        <Link to="/grossiste"           className="gs-nav-link">Tableau de bord</Link>
                        <Link to="/produits"            className="gs-nav-link">Catalogue</Link>
                        <Link to="/grossiste/commandes" className="gs-nav-link">Mes commandes</Link>
                        <Link to="/grossiste/stats"     className="gs-nav-link active">Stats & Planifier</Link>
                        <Link to="/profil"              className="gs-nav-link">Profil</Link>
                    </nav>
                    <div className="gs-header-actions">
                        <span className="gs-user-name">🏢 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="gs-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>
                    <button className="gs-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
                {menuOpen && (
                    <div className="gs-mobile-menu">
                        <Link to="/grossiste">Tableau de bord</Link>
                        <Link to="/produits">Catalogue</Link>
                        <Link to="/grossiste/commandes">Mes commandes</Link>
                        <Link to="/grossiste/stats">Stats & Planifier</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="gs-main">
                <div className="gs-breadcrumb">
                    <Link to="/grossiste" className="gs-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>
                <div className="gs-page-title">
                    <h1>Statistiques & Planification</h1>
                    <p>Analysez vos approvisionnements et planifiez vos prochains achats</p>
                </div>

                <div className="gs-stats-grid">
                    <div className="gs-stat-card">
                        <div>
                            <p className="gs-stat-label">Total dépensé</p>
                            <p className="gs-stat-value" style={{fontSize:'1.1rem'}}>
                                {loadingCmd ? '...' : `${montantTotal.toLocaleString()} FCFA`}
                            </p>
                        </div>
                        <div className="gs-stat-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                            <TrendingUp size={24} />
                        </div>
                    </div>
                    <div className="gs-stat-card">
                        <div>
                            <p className="gs-stat-label">Volume approvisionné</p>
                            <p className="gs-stat-value">
                                {loadingCmd ? '...' : `${volumeTotal.toLocaleString()} kg`}
                            </p>
                        </div>
                        <div className="gs-stat-icon" style={{background:'#faf5ff', color:'#9333ea'}}>
                            <ShoppingCart size={24} />
                        </div>
                    </div>
                    <div className="gs-stat-card">
                        <div>
                            <p className="gs-stat-label">Livraisons reçues</p>
                            <p className="gs-stat-value">{loadingCmd ? '...' : cmdLivrees.length}</p>
                        </div>
                        <div className="gs-stat-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                            <CheckCircle size={24} />
                        </div>
                    </div>
                    <div className="gs-stat-card">
                        <div>
                            <p className="gs-stat-label">En cours</p>
                            <p className="gs-stat-value">
                                {loadingCmd ? '...' : cmdAttente.length + cmdValidees.length}
                            </p>
                        </div>
                        <div className="gs-stat-icon" style={{background:'#fffbeb', color:'#d97706'}}>
                            <Clock size={24} />
                        </div>
                    </div>
                </div>

                <div className="gs-grid">
                    <div className="gs-col-main">
                        <div className="gs-card">
                            <div className="gs-tabs">
                                {[
                                    { key: 'historique',   label: `Historique (${commandes.length})` },
                                    { key: 'transactions', label: `Transactions (${transactions.length})` },
                                    { key: 'top',          label: 'Top produits' },
                                ].map(t => (
                                    <button key={t.key} onClick={() => setActiveTab(t.key)}
                                        className={`gs-tab ${activeTab === t.key ? 'active' : ''}`}>
                                        {t.label}
                                    </button>
                                ))}
                            </div>

                            <div className="gs-card-body">

                                {/* HISTORIQUE */}
                                {activeTab === 'historique' && (
                                    loadingCmd ? (
                                        <div className="gs-skeletons">
                                            {[1,2,3].map(i => <div key={i} className="gs-skeleton" />)}
                                        </div>
                                    ) : commandes.length === 0 ? (
                                        <div className="gs-empty">
                                            <ShoppingCart size={48} color="#d1d5db" />
                                            <p>Aucune commande pour le moment</p>
                                        </div>
                                    ) : (
                                        <div className="gs-table-wrap">
                                            <table className="gs-table">
                                                <thead>
                                                    <tr>
                                                        <th>Produit</th>
                                                        <th>Producteur</th>
                                                        <th>Quantité</th>
                                                        <th>Montant</th>
                                                        <th>Date</th>
                                                        <th>Statut</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {commandes.map(c => {
                                                        const s = STATUTS[c.statut] || STATUTS.en_attente;
                                                        return (
                                                            <tr key={c.id}>
                                                                <td className="gs-td-nom">{c.produit?.nom}</td>
                                                                <td className="gs-td-sub">
                                                                    {c.produit?.producteur?.prenom} {c.produit?.producteur?.nom}
                                                                </td>
                                                                <td>{c.quantite} {c.produit?.unite || 'kg'}</td>
                                                                <td className="gs-td-prix">
                                                                    {Number(c.montant || 0).toLocaleString()} FCFA
                                                                </td>
                                                                <td className="gs-td-sub">
                                                                    {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                                                </td>
                                                                <td>
                                                                    <span className="gs-badge"
                                                                        style={{color: s.color, background: s.bg}}>
                                                                        {s.text}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    {/* ✅ Payer seulement si pas encore de mode paiement */}
                                                                    {c.statut === 'en_attente' && !c.mode_paiement && (
                                                                        <Link to={`/paiement/${c.id}`} className="gs-btn-payer">
                                                                            <CreditCard size={13} />
                                                                            Payer
                                                                        </Link>
                                                                    )}
                                                                    {/* ✅ Badge livraison si déjà confirmé */}
                                                                    {c.statut === 'en_attente' && c.mode_paiement === 'livraison' && (
                                                                        <span style={{fontSize:'11px', color:'#d97706', fontWeight:'600'}}>
                                                                            🚚 À la livraison
                                                                        </span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )
                                )}

                                {/* TRANSACTIONS */}
                                {activeTab === 'transactions' && (
                                    loadingTx ? (
                                        <div className="gs-skeletons">
                                            {[1,2,3].map(i => <div key={i} className="gs-skeleton" />)}
                                        </div>
                                    ) : transactions.length === 0 ? (
                                        <div className="gs-empty">
                                            <Package size={48} color="#d1d5db" />
                                            <p>Aucune transaction pour le moment</p>
                                        </div>
                                    ) : (
                                        <div className="gs-table-wrap">
                                            <table className="gs-table">
                                                <thead>
                                                    <tr>
                                                        <th>#</th>
                                                        <th>Producteur</th>
                                                        <th>Montant</th>
                                                        <th>Type</th>
                                                        <th>Date</th>
                                                        <th>Statut</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {transactions.map(tx => {
                                                        const s = STATUTS_TX[tx.statut] || STATUTS_TX.en_attente;
                                                        return (
                                                            <tr key={tx.id}>
                                                                <td className="gs-td-sub">#{tx.id}</td>
                                                                <td className="gs-td-nom">
                                                                    {tx.producteur?.prenom} {tx.producteur?.nom}
                                                                </td>
                                                                <td className="gs-td-prix">
                                                                    {Number(tx.montant || 0).toLocaleString()} FCFA
                                                                </td>
                                                                <td>
                                                                    <span className="gs-type-badge">{tx.type}</span>
                                                                </td>
                                                                <td className="gs-td-sub">
                                                                    {new Date(tx.date_transaction).toLocaleDateString('fr-FR')}
                                                                </td>
                                                                <td>
                                                                    <span className="gs-badge"
                                                                        style={{color: s.color, background: s.bg}}>
                                                                        {s.text}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )
                                )}

                                {/* TOP PRODUITS */}
                                {activeTab === 'top' && (
                                    loadingCmd ? (
                                        <div className="gs-skeletons">
                                            {[1,2,3].map(i => <div key={i} className="gs-skeleton" />)}
                                        </div>
                                    ) : topProduits.length === 0 ? (
                                        <div className="gs-empty">
                                            <Package size={48} color="#d1d5db" />
                                            <p>Pas encore de données</p>
                                        </div>
                                    ) : (
                                        <div className="gs-top-list">
                                            {topProduits.map((p, i) => (
                                                <div key={p.nom} className="gs-top-item">
                                                    <span className="gs-top-rank">#{i + 1}</span>
                                                    <div className="gs-top-info">
                                                        <p className="gs-top-nom">{p.nom}</p>
                                                        <p className="gs-top-detail">
                                                            {p.count} commande{p.count > 1 ? 's' : ''} — {p.quantite} {p.unite || 'kg'}
                                                        </p>
                                                    </div>
                                                    <div className="gs-top-montant">
                                                        {p.montant.toLocaleString()} FCFA
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </div>

                    {/* COLONNE DROITE */}
                    <div className="gs-col-side">
                        <div className="gs-card">
                            <div className="gs-card-header">
                                <h2>Planifier un achat</h2>
                            </div>
                            <div className="gs-card-body">
                                <form onSubmit={handlePlanifier} className="gs-plan-form">
                                    <div className="gs-form-group">
                                        <label>Produit recherché</label>
                                        <input type="text" placeholder="Ex: maïs, tomate..."
                                            value={planForm.produit}
                                            onChange={e => setPlanForm({...planForm, produit: e.target.value})}
                                            required />
                                    </div>
                                    <div className="gs-form-group">
                                        <label>Quantité (kg) <span style={{color:'#9ca3af', fontWeight:400}}>(optionnel)</span></label>
                                        <input type="number" placeholder="Ex: 500"
                                            value={planForm.quantite}
                                            onChange={e => setPlanForm({...planForm, quantite: e.target.value})}
                                            min="1" />
                                    </div>
                                    <div className="gs-form-group">
                                        <label>Budget max (FCFA) <span style={{color:'#9ca3af', fontWeight:400}}>(optionnel)</span></label>
                                        <input type="number" placeholder="Ex: 200000"
                                            value={planForm.budget}
                                            onChange={e => setPlanForm({...planForm, budget: e.target.value})}
                                            min="0" />
                                    </div>
                                    <button type="submit" className="gs-btn-planifier" disabled={planLoading}>
                                        <Calendar size={16} />
                                        {planLoading ? 'Recherche...' : 'Rechercher des offres'}
                                    </button>
                                </form>

                                {planDone && (
                                    <div className="gs-plan-results">
                                        <p className="gs-plan-results-title">
                                            {planResults.length === 0
                                                ? '❌ Aucune offre correspondante'
                                                : `✅ ${planResults.length} offre(s) trouvée(s)`}
                                        </p>
                                        {planResults.map(p => (
                                            <div key={p.id} className="gs-plan-result-item">
                                                <div>
                                                    <p className="gs-plan-nom">{p.nom}</p>
                                                    <p className="gs-plan-detail">
                                                        {p.quantite} {p.unite || 'kg'} — {Number(p.prix).toLocaleString()} FCFA/{p.unite || 'kg'}
                                                    </p>
                                                    <p className="gs-plan-marche">📍 {p.marche}</p>
                                                    {planForm.quantite && (
                                                        <p className="gs-plan-total">
                                                            Total estimé : <strong>
                                                                {(p.prix * Number(planForm.quantite)).toLocaleString()} FCFA
                                                            </strong>
                                                        </p>
                                                    )}
                                                </div>
                                                <Link to={`/produits/${p.id}`} className="gs-btn-voir">
                                                    Commander
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="gs-card">
                            <div className="gs-card-header">
                                <h2>Résumé commandes</h2>
                            </div>
                            <div className="gs-card-body">
                                <div className="gs-resume-list">
                                    {Object.entries(STATUTS).map(([key, val]) => (
                                        <div key={key} className="gs-resume-item">
                                            <span className="gs-resume-label">{val.text}</span>
                                            <span className="gs-resume-count"
                                                style={{color: val.color, background: val.bg}}>
                                                {commandes.filter(c => c.statut === key).length}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}