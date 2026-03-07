import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, X, LogOut, Package } from 'lucide-react';
import produitService from '../../services/produit.service';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/publishproduct.css';

const CATEGORIES = ['céréales', 'légumes', 'fruits', 'tubercules', 'légumineuses'];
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

export default function EditProduct() {
    const { id } = useParams();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        nom:         '',
        categorie:   '',
        prix:        '',
        quantite:    '',
        marche:      '',
        description: '',
        statut:      'disponible',
    });
    const [imageFile,      setImageFile]      = useState(null);
    const [imagePreview,   setImagePreview]   = useState(null);
    const [imageActuelle,  setImageActuelle]  = useState(null);
    const [loading,        setLoading]        = useState(false);
    const [loadingProduit, setLoadingProduit] = useState(true);
    const [error,          setError]          = useState('');
    const [menuOpen,       setMenuOpen]       = useState(false);

    useEffect(() => {
        produitService.show(id)
            .then(res => {
                const p = res.data;
                setFormData({
                    nom:         p.nom         || '',
                    categorie:   p.categorie   || '',
                    prix:        p.prix        || '',
                    quantite:    p.quantite    || '',
                    marche:      p.marche      || '',
                    description: p.description || '',
                    statut:      p.statut      || 'disponible',
                });
                if (p.image_url)   setImageActuelle(p.image_url);
                else if (p.image)  setImageActuelle(`http://localhost:8000/storage/${p.image}`);
            })
            .catch(() => setError('Produit introuvable.'))
            .finally(() => setLoadingProduit(false));
    }, [id]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const removeNewImage = () => {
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
            data.append('categorie',   formData.categorie);
            data.append('prix',        formData.prix);
            data.append('quantite',    formData.quantite);
            data.append('marche',      formData.marche);
            data.append('description', formData.description);
            data.append('statut',      formData.statut);
            // ✅ PAS de _method=PUT — route est POST directement
            if (imageFile) {
                data.append('image', imageFile);
            }

            await produitService.update(id, data);
            navigate('/producteur');
        } catch (err) {
            const msg = err.response?.data?.message
                || Object.values(err.response?.data?.errors || {}).flat().join(' ')
                || 'Erreur lors de la modification.';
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

    if (loadingProduit) {
        return (
            <div style={{
                minHeight: '100vh', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontFamily: 'system-ui'
            }}>
                <div style={{textAlign:'center'}}>
                    <Package size={48} color="#16a34a" />
                    <p style={{marginTop:'12px', color:'#6b7280'}}>Chargement du produit...</p>
                </div>
            </div>
        );
    }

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
                        <Link to="/producteur/publier" className="pp-nav-link">Publier un produit</Link>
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

                <div className="pp-breadcrumb">
                    <Link to="/producteur" className="pp-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

                <div className="pp-card">
                    <div className="pp-card-header">
                        <h1>✏️ Modifier le produit</h1>
                        <p>Modifiez les informations de votre produit</p>
                    </div>

                    <div className="pp-card-body">

                        {error && <div className="pp-error">⚠️ {error}</div>}

                        <form onSubmit={handleSubmit}>

                            {/* IMAGE */}
                            <div className="pp-section">
                                <label className="pp-label">Photo du produit</label>

                                {/* Image actuelle */}
                                {imageActuelle && !imagePreview && (
                                    <div style={{marginBottom:'12px'}}>
                                        <p style={{fontSize:'12px', color:'#6b7280', marginBottom:'6px'}}>
                                            Image actuelle :
                                        </p>
                                        <img
                                            src={imageActuelle}
                                            alt="Image actuelle"
                                            style={{
                                                width: '100%',
                                                maxHeight: '200px',
                                                objectFit: 'cover',
                                                borderRadius: '10px',
                                                display: 'block',
                                            }}
                                            onError={(e) => { e.target.style.display = 'none'; }}
                                        />
                                    </div>
                                )}

                                {/* Upload nouvelle image */}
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
                                            <Upload size={32} color="#9ca3af" />
                                            <p>{imageActuelle ? 'Changer l\'image' : 'Ajouter une image'}</p>
                                            <span>PNG, JPG jusqu'à 10 MB</span>
                                        </label>
                                    </div>
                                ) : (
                                    <div className="pp-preview-wrap">
                                        <img src={imagePreview} alt="Aperçu" className="pp-preview-img" />
                                        <button type="button" onClick={removeNewImage} className="pp-preview-remove">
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
                                        id="nom" name="nom" type="text"
                                        placeholder="Ex: Maïs, Tomates..."
                                        value={formData.nom}
                                        onChange={handleChange}
                                        required
                                        className="pp-input"
                                    />
                                </div>
                                <div className="pp-form-group">
                                    <label className="pp-label" htmlFor="categorie">Catégorie</label>
                                    <select
                                        id="categorie" name="categorie"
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

                            {/* PRIX + QUANTITE */}
                            <div className="pp-row-2">
                                <div className="pp-form-group">
                                    <label className="pp-label" htmlFor="prix">Prix (FCFA / kg) *</label>
                                    <input
                                        id="prix" name="prix" type="number" min="1"
                                        value={formData.prix}
                                        onChange={handleChange}
                                        required
                                        className="pp-input"
                                    />
                                    <p className="pp-hint">Prix par kilogramme</p>
                                </div>
                                <div className="pp-form-group">
                                    <label className="pp-label" htmlFor="quantite">Quantité (kg) *</label>
                                    <input
                                        id="quantite" name="quantite" type="number" min="0"
                                        value={formData.quantite}
                                        onChange={handleChange}
                                        required
                                        className="pp-input"
                                    />
                                </div>
                            </div>

                            {/* MARCHE */}
                            <div className="pp-form-group">
                                <label className="pp-label" htmlFor="marche">Marché *</label>
                                <select
                                    id="marche" name="marche"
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
                                <label className="pp-label" htmlFor="description">Description</label>
                                <textarea
                                    id="description" name="description" rows={4}
                                    placeholder="Décrivez votre produit : qualité, conditions de récolte..."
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
                                    id="statut" name="statut"
                                    value={formData.statut}
                                    onChange={handleChange}
                                    className="pp-select"
                                >
                                    <option value="disponible">✅ Disponible — visible par les acheteurs</option>
                                    <option value="epuise">❌ Épuisé — stock terminé</option>
                                    <option value="suspendu">⏸ Suspendu — masqué temporairement</option>
                                </select>
                                <p className="pp-hint">
                                    {formData.statut === 'disponible' && 'Votre produit sera visible et commandable.'}
                                    {formData.statut === 'epuise'     && 'Votre produit sera visible mais non commandable.'}
                                    {formData.statut === 'suspendu'   && 'Votre produit sera masqué pour les acheteurs.'}
                                </p>
                            </div>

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
                                    {loading ? 'Modification en cours...' : '💾 Enregistrer les modifications'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}