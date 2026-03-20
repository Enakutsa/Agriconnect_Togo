import { Link } from 'react-router-dom';
import '../assets/styles/pages/legal.css';

export default function PolitiqueConfidentialite() {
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
                        <span className="legal-icon">🔒</span>
                        <h1>Politique de Confidentialité</h1>
                        <p>Dernière mise à jour : Mars 2026</p>
                    </div>

                    <div className="legal-content">

                        <section className="legal-section">
                            <h2>1. Introduction</h2>
                            <p>AgriConnect Togo (ci-après "la Plateforme") s'engage à protéger la vie privée de ses utilisateurs. La présente politique de confidentialité explique comment nous collectons, utilisons et protégeons vos données personnelles conformément aux lois en vigueur au Togo.</p>
                        </section>

                        <section className="legal-section">
                            <h2>2. Données collectées</h2>
                            <p>Nous collectons les données suivantes lors de votre inscription et utilisation de la plateforme :</p>
                            <ul>
                                <li><strong>Informations d'identité :</strong> nom, prénom, adresse email, numéro de téléphone</li>
                                <li><strong>Informations professionnelles :</strong> type de rôle (producteur, grossiste, consommateur), localisation, exploitation agricole</li>
                                <li><strong>Documents justificatifs :</strong> photo de ferme, document d'activité agricole, RCCM ou CNI (pour producteurs et grossistes)</li>
                                <li><strong>Données de transaction :</strong> historique des commandes et paiements</li>
                                <li><strong>Données techniques :</strong> adresse IP, logs de connexion</li>
                            </ul>
                        </section>

                        <section className="legal-section">
                            <h2>3. Utilisation des données</h2>
                            <p>Vos données personnelles sont utilisées pour :</p>
                            <ul>
                                <li>Créer et gérer votre compte utilisateur</li>
                                <li>Valider votre identité et votre activité professionnelle</li>
                                <li>Faciliter les transactions entre acheteurs et vendeurs</li>
                                <li>Envoyer des notifications relatives à vos commandes</li>
                                <li>Améliorer nos services et la sécurité de la plateforme</li>
                                <li>Respecter nos obligations légales</li>
                            </ul>
                        </section>

                        <section className="legal-section">
                            <h2>4. Protection des données</h2>
                            <p>Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour protéger vos données contre tout accès non autorisé, modification, divulgation ou destruction. Vos mots de passe sont stockés sous forme chiffrée et ne sont jamais accessibles en clair.</p>
                        </section>

                        <section className="legal-section">
                            <h2>5. Partage des données</h2>
                            <p>Nous ne vendons jamais vos données personnelles à des tiers. Vos informations peuvent être partagées uniquement dans les cas suivants :</p>
                            <ul>
                                <li>Avec les autres utilisateurs de la plateforme dans le cadre des transactions (nom, contact)</li>
                                <li>Avec les autorités compétentes si requis par la loi</li>
                                <li>Avec nos prestataires techniques dans le strict cadre de la fourniture du service</li>
                            </ul>
                        </section>

                        <section className="legal-section">
                            <h2>6. Conservation des données</h2>
                            <p>Vos données sont conservées pendant toute la durée de votre utilisation de la plateforme et pendant 3 ans après la suppression de votre compte, conformément aux obligations légales en vigueur.</p>
                        </section>

                        <section className="legal-section">
                            <h2>7. Vos droits</h2>
                            <p>Conformément à la réglementation applicable, vous disposez des droits suivants :</p>
                            <ul>
                                <li><strong>Droit d'accès :</strong> obtenir une copie de vos données personnelles</li>
                                <li><strong>Droit de rectification :</strong> corriger vos données inexactes</li>
                                <li><strong>Droit à l'effacement :</strong> demander la suppression de votre compte</li>
                                <li><strong>Droit d'opposition :</strong> vous opposer au traitement de vos données</li>
                            </ul>
                            <p>Pour exercer ces droits, contactez-nous à : <strong>contact@agriconnect.tg</strong></p>
                        </section>

                        <section className="legal-section">
                            <h2>8. Cookies</h2>
                            <p>La plateforme utilise des cookies techniques nécessaires à son fonctionnement (session, authentification). Aucun cookie de suivi publicitaire n'est utilisé.</p>
                        </section>

                        <section className="legal-section">
                            <h2>9. Contact</h2>
                            <p>Pour toute question relative à cette politique de confidentialité :</p>
                            <ul>
                                <li>📧 contact@agriconnect.tg</li>
                                <li>📞 +228 90 00 00 00</li>
                                <li>📍 Lomé, Togo</li>
                            </ul>
                        </section>

                    </div>

                    <div className="legal-footer">
                        <Link to="/conditions-utilisation" className="legal-link">📋 Conditions générales d'utilisation</Link>
                        <Link to="/" className="legal-btn">Retour à l'accueil</Link>
                    </div>
                </div>
            </main>
        </div>
    );
}