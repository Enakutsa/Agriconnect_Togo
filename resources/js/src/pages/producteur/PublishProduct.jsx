import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, LogOut } from 'lucide-react';
import produitService from '../../services/produit.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/publishproduct.css';

const CATEGORIES = ['céréales', 'légumes', 'fruits', 'tubercules', 'légumineuses'];
const UNITES = [
    { value: 'kg',     label: 'Kilogramme (kg)' },
    { value: 'litre',  label: 'Litre (L)' },
    { value: 'panier', label: 'Panier' },
    { value: 'sac',    label: 'Sac' },
    { value: 'tas',    label: 'Tas' },
];
const MARCHES = [
    'Marché de Lomé - Maritime',
    'Marché d\'Atakpamé - Plateaux',
    'Marché de Kara - Kara',
    'Marché de Sokodé - Centrale',
    'Marché de Dapaong - Savanes',
    'Marché d\'Aného - Maritime',
    'Marché de Tsévié - Maritime',
    'Marché de Kpalimé - Plateaux',
    'Marché de Bassar - Kara',
    'Marché de Notsé - Plateaux',
    'Marché de Vogan - Maritime',
    'Marché de Mango - Savanes',
];

export default function PublishProduct() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        nom:         '',
        categorie:   '',
        unite:       'kg',
        prix:        '',
        quantite:    '',
        marche:      '',
        description: '',
        statut:      'disponible',
    });
    const [imageFile,    setImageFile]    = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading,      setLoading]      = useState(false);
    const [error,        setError]        = useState('');
    const [menuOpen,     setMenuOpen]     = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const removeImage = () => {
        setImageFile(null);
        setImagePreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.nom || !formData.prix || !formData.quantite || !formData.marche) {
            setError('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        setLoading(true);
        try {
            const data = new FormData();
            data.append('nom',         formData.nom);
            data.append('unite',       formData.unite);
            data.append('categorie',   formData.categorie);
            data.append('prix',        formData.prix);
            data.append('quantite',    formData.quantite);
            data.append('marche',      formData.marche);
            data.append('description', formData.description);
            data.append('statut',      formData.statut);
            if (imageFile) {
                data.append('image', imageFile);
            }

            await produitService.store(data);
            navigate('/producteur');
        } catch (err) {
            const msg = err.response?.data?.message
                || Object.values(err.response?.data?.errors || {}).flat().join(' ')
                || 'Erreur lors de la publication.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    return (
        <div className="pp-layout">

            {/* HEADER */}
            <header className="pp-header">
                <div className="pp-header-inner">
                    <Link to="/" className="pp-logo">
                        <div className="pp-logo-box">AC</div>
                        <div>
                            <p className="pp-logo-title">AgriConnect</p>
                            <p className="pp-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="pp-nav">
                        <Link to="/producteur"         className="pp-nav-link">Tableau de bord</Link>
                        <Link to="/producteur/publier" className="pp-nav-link active">Publier un produit</Link>
                        <Link to="/profil"             className="pp-nav-link">Profil</Link>
                    </nav>

                    <div className="pp-header-actions">
                        <span className="pp-user-name">👨‍🌾 {user?.prenom} {user?.nom}</span>
                        <button onClick={handleLogout} className="pp-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="pp-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </div>

                {menuOpen && (
                    <div className="pp-mobile-menu">
                        <Link to="/producteur">Tableau de bord</Link>
                        <Link to="/producteur/publier">Publier un produit</Link>
                        <Link to="/profil">Profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="pp-main">

                {/* BREADCRUMB */}
                <div className="pp-breadcrumb">
                    <Link to="/producteur" className="pp-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

                <div className="pp-card">
                    <div className="pp-card-header">
                        <h1>Publier un nouveau produit</h1>
                        <p>Remplissez les informations ci-dessous pour publier votre produit sur la plateforme</p>
                    </div>

                    <div className="pp-card-body">

                        {error && (
                            <div className="pp-error">⚠️ {error}</div>
                        )}

                        <form onSubmit={handleSubmit}>

                            {/* IMAGE */}
                            <div className="pp-section">
                                <label className="pp-label">Photo du produit</label>
                                {!imagePreview ? (
                                    <div className="pp-upload-zone">
                                        <input
                                            type="file"
                                            id="image"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="pp-file-input"
                                        />
                                        <label htmlFor="image" className="pp-upload-label">
                                            <Upload size={40} color="#9ca3af" />
                                            <p>Cliquez pour télécharger une image</p>
                                            <span>PNG, JPG jusqu'à 10 MB</span>
                                        </label>
                                    </div>
                                ) : (
                                    <div className="pp-preview-wrap">
                                        <img src={imagePreview} alt="Aperçu" className="pp-preview-img" />
                                        <button type="button" onClick={removeImage} className="pp-preview-remove">
                                            <X size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* NOM + CATEGORIE */}
                            <div className="pp-row-2">
                                <div className="pp-form-group">
                                    <label className="pp-label" htmlFor="nom">Nom du produit *</label>
                                    <input
                                        id="nom"
                                        name="nom"
                                        type="text"
                                        placeholder="Ex: Maïs, Tomates, Igname..."
                                        value={formData.nom}
                                        onChange={handleChange}
                                        required
                                        className="pp-input"
                                    />
                                </div>

                                <div className="pp-form-group">
                                    <label className="pp-label" htmlFor="categorie">Catégorie</label>
                                    <select
                                        id="categorie"
                                        name="categorie"
                                        value={formData.categorie}
                                        onChange={handleChange}
                                        className="pp-select"
                                    >
                                        <option value="">Sélectionnez une catégorie</option>
                                        {CATEGORIES.map(c => (
                                            <option key={c} value={c}>
                                                {c.charAt(0).toUpperCase() + c.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* UNITE */}
                            <div className="pp-form-group">
                                <label className="pp-label" htmlFor="unite">Unité de mesure *</label>
                                <select
                                    id="unite"
                                    name="unite"
                                    value={formData.unite}
                                    onChange={handleChange}
                                    required
                                    className="pp-select"
                                >
                                    {UNITES.map(u => (
                                        <option key={u.value} value={u.value}>{u.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* PRIX + QUANTITE */}
                            <div className="pp-row-2">
                                <div className="pp-form-group">
                                    <label className="pp-label" htmlFor="prix">Prix unitaire (FCFA / {formData.unite}) *</label>
                                    <input
                                        id="prix"
                                        name="prix"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="Ex: 250"
                                        value={formData.prix}
                                        onChange={handleChange}
                                        required
                                        className="pp-input"
                                    />
                                    <p className="pp-hint">Prix par {formData.unite}</p>
                                </div>

                                <div className="pp-form-group">
                                    <label className="pp-label" htmlFor="quantite">Quantité disponible ({formData.unite}) *</label>
                                    <input
                                        id="quantite"
                                        name="quantite"
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        placeholder="Ex: 500"
                                        value={formData.quantite}
                                        onChange={handleChange}
                                        required
                                        className="pp-input"
                                    />
                                    <p className="pp-hint">Ex: 5.5 accepté</p>
                                </div>
                            </div>

                            {/* MARCHE */}
                            <div className="pp-form-group">
                                <label className="pp-label" htmlFor="marche">Marché de vente *</label>
                                <select
                                    id="marche"
                                    name="marche"
                                    value={formData.marche}
                                    onChange={handleChange}
                                    required
                                    className="pp-select"
                                >
                                    <option value="">Sélectionnez votre marché</option>
                                    {MARCHES.map(m => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>

                            {/* DESCRIPTION */}
                            <div className="pp-form-group">
                                <label className="pp-label" htmlFor="description">Description du produit</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={5}
                                    placeholder="Décrivez votre produit: qualité, conditions de récolte, mode de conservation..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="pp-textarea"
                                />
                                <p className="pp-hint">Donnez un maximum d'informations pour rassurer les acheteurs</p>
                            </div>

                            {/* STATUT */}
                            <div className="pp-form-group">
                                <label className="pp-label" htmlFor="statut">Statut du produit</label>
                                <select
                                    id="statut"
                                    name="statut"
                                    value={formData.statut}
                                    onChange={handleChange}
                                    className="pp-select"
                                >
                                    <option value="disponible">✅ Disponible — visible par les acheteurs</option>
                                    <option value="epuise">❌ Épuisé — stock terminé</option>
                                    <option value="suspendu">⏸ Suspendu — masqué temporairement</option>
                                </select>
                                <p className="pp-hint">
                                    {formData.statut === 'disponible' && 'Votre produit sera visible et commandable par tous les acheteurs.'}
                                    {formData.statut === 'epuise'     && 'Votre produit sera visible mais ne pourra pas être commandé.'}
                                    {formData.statut === 'suspendu'   && 'Votre produit sera masqué et invisible pour les acheteurs.'}
                                </p>
                            </div>

                            {/* CONSEILS */}
                            <div className="pp-conseils">
                                <h4>💡 Conseils pour une bonne publication</h4>
                                <ul>
                                    <li>Ajoutez une photo claire et de qualité de votre produit</li>
                                    <li>Fixez un prix compétitif après avoir consulté les prix du marché</li>
                                    <li>Indiquez avec précision la quantité réellement disponible</li>
                                    <li>Rédigez une description détaillée et honnête</li>
                                    <li>Mettez à jour régulièrement vos offres</li>
                                </ul>
                            </div>

                            {/* CONDITIONS */}
                            <div className="pp-terms">
                                <input type="checkbox" id="terms" required />
                                <label htmlFor="terms">
                                    Je certifie que les informations fournies sont exactes et que le produit est conforme à la description.
                                    J'accepte les conditions générales d'utilisation de la plateforme AgriConnect Togo.
                                </label>
                            </div>

                            {/* APERÇU RÉCAPITULATIF */}
                            {formData.nom && formData.prix && formData.quantite && (
                                <div className="pp-recap">
                                    <h4>📋 Récapitulatif</h4>
                                    <div className="pp-recap-grid">
                                        <div className="pp-recap-item">
                                            <span>Produit</span>
                                            <strong>{formData.nom}</strong>
                                        </div>
                                        {formData.categorie && (
                                            <div className="pp-recap-item">
                                                <span>Catégorie</span>
                                                <strong>{formData.categorie}</strong>
                                            </div>
                                        )}
                                        <div className="pp-recap-item">
                                            <span>Prix</span>
                                            <strong>{Number(formData.prix).toLocaleString()} FCFA / {formData.unite}</strong>
                                        </div>
                                        <div className="pp-recap-item">
                                            <span>Quantité</span>
                                            <strong>{formData.quantite} {formData.unite}</strong>
                                        </div>
                                        {formData.marche && (
                                            <div className="pp-recap-item">
                                                <span>Marché</span>
                                                <strong>{formData.marche}</strong>
                                            </div>
                                        )}
                                        <div className="pp-recap-item">
                                            <span>Statut</span>
                                            <strong className={`pp-recap-statut ${formData.statut}`}>
                                                {formData.statut === 'disponible' && '✅ Disponible'}
                                                {formData.statut === 'epuise'     && '❌ Épuisé'}
                                                {formData.statut === 'suspendu'   && '⏸ Suspendu'}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ACTIONS */}
                            <div className="pp-actions">
                                <button
                                    type="button"
                                    onClick={() => navigate('/producteur')}
                                    className="pp-btn-annuler"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="pp-btn-publier"
                                >
                                    {loading ? 'Publication en cours...' : '🚀 Publier le produit'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}