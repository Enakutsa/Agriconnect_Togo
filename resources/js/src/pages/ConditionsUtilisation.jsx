import { Link } from 'react-router-dom';
import '../assets/styles/pages/legal.css';

export default function ConditionsUtilisation() {
    return (
        <div className="legal-layout">
            <header className="legal-header">
                <div className="legal-header-inner">
                    <Link to="/" className="legal-logo">
                        <div className="legal-logo-box">AC</div>
                        <div>
                            <p className="legal-logo-title">AgriConnect Togo</p>
                            <p className="legal-logo-sub">Togo</p>
                        </div>
                    </Link>
                    <Link to="/" className="legal-back">← Retour à l'accueil</Link>
                </div>
            </header>

            <main className="legal-main">
                <div className="legal-card">
                    <div className="legal-title-section">
                        <span className="legal-icon">📋</span>
                        <h1>Conditions Générales d'Utilisation</h1>
                        <p>Dernière mise à jour : Mars 2026</p>
                    </div>

                    <div className="legal-content">

                        <section className="legal-section">
                            <h2>1. Présentation de la plateforme</h2>
                            <p>AgriConnect Togo est une plateforme numérique destinée au secteur agricole togolais. Elle met en relation les producteurs agricoles, les grossistes et les consommateurs afin de faciliter la commercialisation des produits agricoles au Togo. La plateforme est développée par le <strong>Groupe 3 — Licence 3 IRT de l'ESGIS</strong>.</p>
                        </section>

                        <section className="legal-section">
                            <h2>2. Acceptation des conditions</h2>
                            <p>En vous inscrivant sur AgriConnect Togo, vous acceptez pleinement et sans réserve les présentes conditions générales d'utilisation. Si vous n'acceptez pas ces conditions, vous ne devez pas utiliser la plateforme.</p>
                        </section>

                        <section className="legal-section">
                            <h2>3. Inscription et comptes</h2>
                            <p>Pour accéder aux services de la plateforme, vous devez créer un compte. Vous vous engagez à :</p>
                            <ul>
                                <li>Fournir des informations exactes et à jour lors de votre inscription</li>
                                <li>Maintenir la confidentialité de vos identifiants de connexion</li>
                                <li>Notifier immédiatement tout accès non autorisé à votre compte</li>
                                <li>Ne pas créer plusieurs comptes avec la même identité</li>
                            </ul>
                            <p>Les comptes <strong>producteur</strong> et <strong>grossiste</strong> sont soumis à validation par un administrateur dans un délai de 24 heures. Un document justificatif est obligatoire.</p>
                        </section>

                        <section className="legal-section">
                            <h2>4. Rôles et responsabilités</h2>

                            <h3>👨‍🌾 Producteurs</h3>
                            <ul>
                                <li>Publier uniquement des produits qu'ils cultivent réellement</li>
                                <li>Maintenir les informations de stock à jour</li>
                                <li>Honorer les commandes validées dans les délais convenus</li>
                                <li>Contacter les acheteurs pour organiser la livraison</li>
                            </ul>

                            <h3>🏢 Grossistes</h3>
                            <ul>
                                <li>Fournir un RCCM ou une CNI valide lors de l'inscription</li>
                                <li>Passer des commandes sérieuses et les honorer</li>
                                <li>Payer les commandes à la livraison comme convenu</li>
                            </ul>

                            <h3>🛒 Consommateurs</h3>
                            <ul>
                                <li>Passer des commandes en bonne foi</li>
                                <li>Payer à la livraison comme convenu avec le producteur</li>
                                <li>Ne pas annuler abusivement des commandes</li>
                            </ul>
                        </section>

                        <section className="legal-section">
                            <h2>5. Transactions et paiements</h2>
                            <p>Toutes les transactions sur AgriConnect Togo s'effectuent <strong>uniquement par paiement à la livraison en espèces</strong>. La plateforme ne traite aucun paiement électronique et n'est pas responsable des litiges financiers entre acheteurs et vendeurs.</p>
                            <p>Le flux de transaction est le suivant :</p>
                            <ul>
                                <li>L'acheteur passe une commande et confirme le paiement à la livraison</li>
                                <li>Le producteur valide la commande et organise la livraison</li>
                                <li>Le paiement s'effectue lors de la remise des produits</li>
                                <li>Le producteur marque la commande comme livrée</li>
                            </ul>
                        </section>

                        <section className="legal-section">
                            <h2>6. Contenu interdit</h2>
                            <p>Il est strictement interdit de :</p>
                            <ul>
                                <li>Publier des produits non agricoles ou illicites</li>
                                <li>Fournir de fausses informations sur les produits ou les stocks</li>
                                <li>Utiliser la plateforme à des fins frauduleuses</li>
                                <li>Tenter de pirater ou de compromettre la sécurité de la plateforme</li>
                                <li>Harceler ou menacer d'autres utilisateurs</li>
                            </ul>
                        </section>

                        <section className="legal-section">
                            <h2>7. Suspension et résiliation</h2>
                            <p>AgriConnect Togo se réserve le droit de suspendre ou de supprimer tout compte qui violerait les présentes conditions, sans préavis ni remboursement. Les utilisateurs peuvent également supprimer leur compte à tout moment en contactant l'administrateur.</p>
                        </section>

                        <section className="legal-section">
                            <h2>8. Limitation de responsabilité</h2>
                            <p>AgriConnect Togo agit en qualité d'intermédiaire et ne peut être tenu responsable :</p>
                            <ul>
                                <li>De la qualité des produits vendus par les producteurs</li>
                                <li>Des litiges entre acheteurs et vendeurs</li>
                                <li>Des pertes financières liées à des transactions</li>
                                <li>Des interruptions temporaires du service</li>
                            </ul>
                        </section>

                        <section className="legal-section">
                            <h2>9. Modifications des CGU</h2>
                            <p>Nous nous réservons le droit de modifier ces conditions à tout moment. Les utilisateurs seront informés des modifications importantes par email. L'utilisation continue de la plateforme après modification vaut acceptation des nouvelles conditions.</p>
                        </section>

                        <section className="legal-section">
                            <h2>10. Droit applicable</h2>
                            <p>Les présentes conditions sont régies par le droit togolais. Tout litige sera soumis aux tribunaux compétents de Lomé, Togo.</p>
                        </section>

                        <section className="legal-section">
                            <h2>11. Contact</h2>
                            <ul>
                                <li>📧 contact@agriconnect.tg</li>
                                <li>📞 +228 90 00 00 00</li>
                                <li>📍 Lomé, Togo</li>
                            </ul>
                        </section>

                    </div>

                    <div className="legal-footer">
                        <Link to="/politique-confidentialite" className="legal-link">🔒 Politique de confidentialité</Link>
                        <Link to="/" className="legal-btn">Retour à l'accueil</Link>
                    </div>
                </div>
            </main>
        </div>
    );
}