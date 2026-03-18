import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CreditCard, Truck, Package, CheckCircle, LogOut } from 'lucide-react';
import commandeService from '../services/commande.service';
import paiementService from '../services/paiement.service';
import authService     from '../services/auth.service';
import { useAuth }     from '../hooks/useAuth';
import '../assets/styles/pages/paiement.css';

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

export default function Paiement() {
    const { commandeId } = useParams();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [commande,   setCommande]   = useState(null);
    const [loading,    setLoading]    = useState(true);
    const [paying,     setPaying]     = useState(false);
    const [livraison,  setLivraison]  = useState(false);
    const [statut,     setStatut]     = useState(null); // 'success' | 'livraison' | null

    useEffect(() => {
        loadFedaPay();
        commandeService.show(commandeId)
            .then(res => setCommande(res.data))
            .catch(() => navigate('/mes-commandes'))
            .finally(() => setLoading(false));
    }, [commandeId]);

    const getMontant = () => {
        const m = Number(commande?.montant ?? 0);
        return isNaN(m) ? 0 : m;
    };

    // ✅ Payer en ligne via FedaPay
    const handlePayerEnLigne = async () => {
        setPaying(true);
        try {
            const res = await paiementService.initier(commande.id);
            const { montant, description, public_key, customer } = res.data;

            if (!montant || !public_key) {
                alert('❌ Réponse invalide du serveur.');
                setPaying(false);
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
                setPaying(false);
                return;
            }

            window.FedaPay.init({
                public_key  : String(public_key),
                environment : 'sandbox',
                transaction : {
                    amount      : montant,
                    description : String(description),
                },
                customer: {
                    firstname    : customer?.firstname || '',
                    lastname     : customer?.lastname  || '',
                    email        : customer?.email     || '',
                    phone_number : {
                        number  : customer?.phone || '97000000',
                        country : 'TG',
                    },
                },
                onComplete: async (resp) => {
                    if (resp.reason === 'CHECKOUT COMPLETE') {
                        try {
                            await paiementService.confirmer(commande.id, resp.transaction?.id);
                        } catch {}
                        setStatut('success');
                    } else {
                        alert('❌ Paiement annulé ou échoué.');
                    }
                    setPaying(false);
                },
            }).open();

        } catch (err) {
            alert('❌ ' + (err.response?.data?.message || 'Erreur paiement.'));
            setPaying(false);
        }
    };

    // ✅ Payer à la livraison
    const handlePayerLivraison = async () => {
        setLivraison(true);
        try {
            await paiementService.livraison(commande.id);
            setStatut('livraison');
        } catch (err) {
            alert('❌ ' + (err.response?.data?.message || 'Erreur.'));
        } finally {
            setLivraison(false);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const retourCommandes = () => {
        const role = user?.role;
        if (role === 'grossiste') navigate('/grossiste/stats');
        else navigate('/mes-commandes');
    };

    if (loading) {
        return (
            <div className="pmt-loading">
                <div className="pmt-spinner" />
                <p>Chargement de la commande...</p>
            </div>
        );
    }

    // ✅ Écran succès paiement en ligne
    if (statut === 'success') {
        return (
            <div className="pmt-success-screen">
                <div className="pmt-success-box">
                    <div className="pmt-success-icon"><CheckCircle size={64} color="#16a34a" /></div>
                    <h1>Paiement effectué !</h1>
                    <p>Votre commande <strong>#{commande?.id}</strong> a été payée avec succès.</p>
                    <p className="pmt-success-montant">{getMontant().toLocaleString()} FCFA</p>
                    <button onClick={retourCommandes} className="pmt-btn-retour">
                        Voir mes commandes
                    </button>
                </div>
            </div>
        );
    }

    // ✅ Écran succès paiement à la livraison
    if (statut === 'livraison') {
        return (
            <div className="pmt-success-screen">
                <div className="pmt-success-box">
                    <div className="pmt-success-icon"><Truck size={64} color="#2563eb" /></div>
                    <h1>Commande confirmée !</h1>
                    <p>Vous paierez <strong>{getMontant().toLocaleString()} FCFA</strong> à la livraison.</p>
                    <p className="pmt-success-sub">Le producteur va traiter votre commande.</p>
                    <button onClick={retourCommandes} className="pmt-btn-retour">
                        Voir mes commandes
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="pmt-layout">

            {/* HEADER */}
            <header className="pmt-header">
                <div className="pmt-header-inner">
                    <Link to="/" className="pmt-logo">
                        <div className="pmt-logo-box">AC</div>
                        <div>
                            <p className="pmt-logo-title">AgriConnect</p>
                            <p className="pmt-logo-sub">Togo</p>
                        </div>
                    </Link>
                    <div className="pmt-header-right">
                        <span className="pmt-user">👤 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="pmt-logout">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>
                </div>
            </header>

            <main className="pmt-main">
                <div className="pmt-breadcrumb">
                    <button onClick={retourCommandes} className="pmt-back-link">
                        <ArrowLeft size={16} /> Retour aux commandes
                    </button>
                </div>

                <div className="pmt-page-title">
                    <h1>Paiement de la commande</h1>
                    <p>Choisissez votre mode de paiement</p>
                </div>

                <div className="pmt-grid">

                    {/* RÉSUMÉ COMMANDE */}
                    <div className="pmt-recap">
                        <div className="pmt-recap-header">
                            <h2>Résumé de la commande</h2>
                        </div>
                        <div className="pmt-recap-body">
                            <div className="pmt-recap-produit">
                                {commande?.produit?.image_url ? (
                                    <img src={commande.produit.image_url} alt={commande.produit?.nom} />
                                ) : (
                                    <div className="pmt-recap-img-ph"><Package size={40} color="#9ca3af" /></div>
                                )}
                                <div>
                                    <p className="pmt-recap-nom">{commande?.produit?.nom}</p>
                                    <p className="pmt-recap-qty">{commande?.quantite} {commande?.produit?.unite || 'kg'}</p>
                                    {commande?.produit?.marche && (
                                        <p className="pmt-recap-marche">📍 {commande.produit.marche}</p>
                                    )}
                                </div>
                            </div>

                            <div className="pmt-recap-ligne">
                                <span>Prix unitaire</span>
                                <span>{Number(commande?.produit?.prix || 0).toLocaleString()} FCFA/{commande?.produit?.unite || 'kg'}</span>
                            </div>
                            <div className="pmt-recap-ligne">
                                <span>Quantité</span>
                                <span>{commande?.quantite} {commande?.produit?.unite || 'kg'}</span>
                            </div>
                            <div className="pmt-recap-ligne pmt-recap-total">
                                <span>Total à payer</span>
                                <span>{getMontant().toLocaleString()} FCFA</span>
                            </div>

                            {commande?.produit?.producteur && (
                                <div className="pmt-recap-producteur">
                                    <p>👨‍🌾 Producteur : <strong>{commande.produit.producteur.prenom} {commande.produit.producteur.nom}</strong></p>
                                    {commande.produit.producteur.telephone && (
                                        <p>📞 {commande.produit.producteur.telephone}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* OPTIONS PAIEMENT */}
                    <div className="pmt-options">
                        <div className="pmt-options-header">
                            <h2>Mode de paiement</h2>
                        </div>
                        <div className="pmt-options-body">

                            {/* OPTION 1 : Payer en ligne */}
                            <div className="pmt-option-card">
                                <div className="pmt-option-icon" style={{background:'#eff6ff', color:'#2563eb'}}>
                                    <CreditCard size={32} />
                                </div>
                                <div className="pmt-option-info">
                                    <h3>Payer maintenant</h3>
                                    <p>Mobile Money (MTN, Moov, Orange, Togocel...)</p>
                                    <p className="pmt-option-note">Paiement sécurisé via FedaPay</p>
                                </div>
                                <button
                                    onClick={handlePayerEnLigne}
                                    disabled={paying}
                                    className="pmt-btn-payer"
                                >
                                    {paying ? (
                                        <><span className="pmt-spinner-sm" /> Chargement...</>
                                    ) : (
                                        <><CreditCard size={16} /> Payer {getMontant().toLocaleString()} FCFA</>
                                    )}
                                </button>
                            </div>

                            <div className="pmt-divider">
                                <span>ou</span>
                            </div>

                            {/* OPTION 2 : Payer à la livraison */}
                            <div className="pmt-option-card">
                                <div className="pmt-option-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                                    <Truck size={32} />
                                </div>
                                <div className="pmt-option-info">
                                    <h3>Payer à la livraison</h3>
                                    <p>Payez en espèces lors de la réception</p>
                                    <p className="pmt-option-note">La commande sera traitée et livrée chez vous</p>
                                </div>
                                <button
                                    onClick={handlePayerLivraison}
                                    disabled={livraison}
                                    className="pmt-btn-livraison"
                                >
                                    {livraison ? (
                                        <><span className="pmt-spinner-sm" /> Confirmation...</>
                                    ) : (
                                        <><Truck size={16} /> Payer à la livraison</>
                                    )}
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}