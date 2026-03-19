import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Truck, Package, CheckCircle, LogOut } from 'lucide-react';
import commandeService from '../services/commande.service';
import paiementService from '../services/paiement.service';
import authService     from '../services/auth.service';
import { useAuth }     from '../hooks/useAuth';
import '../assets/styles/pages/paiement.css';

export default function Paiement() {
    const { commandeId } = useParams();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [commande,  setCommande]  = useState(null);
    const [loading,   setLoading]   = useState(true);
    const [livraison, setLivraison] = useState(false);
    const [statut,    setStatut]    = useState(null);

    useEffect(() => {
        commandeService.show(commandeId)
            .then(res => setCommande(res.data))
            .catch(() => navigate('/mes-commandes'))
            .finally(() => setLoading(false));
    }, [commandeId]);

    const getMontant = () => {
        const m = Number(commande?.montant ?? 0);
        return isNaN(m) ? 0 : m;
    };

    const getUnite = () => commande?.produit?.unite || 'kg';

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
        if (user?.role === 'grossiste') navigate('/grossiste/stats');
        else navigate('/mes-commandes');
    };

    if (loading) return (
        <div className="pmt-loading">
            <div className="pmt-spinner" />
            <p>Chargement de la commande...</p>
        </div>
    );

    if (statut === 'livraison') return (
        <div className="pmt-success-screen">
            <div className="pmt-success-box">
                <div className="pmt-success-icon"><CheckCircle size={64} color="#16a34a" /></div>
                <h1>Commande confirmée !</h1>
                <p>Votre commande <strong>#{commande?.id}</strong> a bien été enregistrée.</p>
                <p className="pmt-success-montant">{getMontant().toLocaleString()} FCFA</p>
                <p className="pmt-success-sub">⏳ En attente de validation par le producteur. Il vous contactera pour la livraison.</p>
                <button onClick={retourCommandes} className="pmt-btn-retour">Voir mes commandes</button>
            </div>
        </div>
    );

    return (
        <div className="pmt-layout">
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
                    <h1>Confirmer la commande</h1>
                    <p>Vérifiez votre commande avant de confirmer</p>
                </div>

                <div className="pmt-grid">
                    <div className="pmt-recap">
                        <div className="pmt-recap-header"><h2>Résumé de la commande</h2></div>
                        <div className="pmt-recap-body">
                            <div className="pmt-recap-produit">
                                {commande?.produit?.image_url
                                    ? <img src={commande.produit.image_url} alt={commande.produit?.nom} />
                                    : <div className="pmt-recap-img-ph"><Package size={40} color="#9ca3af" /></div>
                                }
                                <div>
                                    <p className="pmt-recap-nom">{commande?.produit?.nom}</p>
                                    <p className="pmt-recap-qty">{commande?.quantite} {getUnite()}</p>
                                    {commande?.produit?.marche && <p className="pmt-recap-marche">📍 {commande.produit.marche}</p>}
                                </div>
                            </div>
                            <div className="pmt-recap-ligne">
                                <span>Prix unitaire</span>
                                <span>{Number(commande?.produit?.prix || 0).toLocaleString()} FCFA / {getUnite()}</span>
                            </div>
                            <div className="pmt-recap-ligne">
                                <span>Quantité</span>
                                <span>{commande?.quantite} {getUnite()}</span>
                            </div>
                            <div className="pmt-recap-ligne pmt-recap-total">
                                <span>Total à payer</span>
                                <span>{getMontant().toLocaleString()} FCFA</span>
                            </div>
                            {commande?.produit?.producteur && (
                                <div className="pmt-recap-producteur">
                                    <p>👨‍🌾 Producteur : <strong>{commande.produit.producteur.prenom} {commande.produit.producteur.nom}</strong></p>
                                    {commande.produit.producteur.telephone && <p>📞 {commande.produit.producteur.telephone}</p>}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pmt-options">
                        <div className="pmt-options-header"><h2>Mode de paiement</h2></div>
                        <div className="pmt-options-body">
                            <div className="pmt-option-card">
                                <div className="pmt-option-icon" style={{background:'#f0fdf4', color:'#16a34a'}}>
                                    <Truck size={32} />
                                </div>
                                <div className="pmt-option-info">
                                    <h3>Paiement à la livraison</h3>
                                    <p>Payez en espèces lors de la réception de votre commande</p>
                                    <p className="pmt-option-note">Le producteur vous contactera pour organiser la livraison</p>
                                </div>
                                <button onClick={handlePayerLivraison} disabled={livraison} className="pmt-btn-livraison">
                                    {livraison
                                        ? <><span className="pmt-spinner-sm" /> Confirmation...</>
                                        : <><Truck size={16} /> Confirmer — {getMontant().toLocaleString()} FCFA</>
                                    }
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}