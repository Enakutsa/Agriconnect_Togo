import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, FileText, Camera, X } from 'lucide-react';
import authService from '../../services/auth.service';
import '../../assets/styles/pages/register.css';

const MARCHES = [
    'Marché de Lomé - Maritime',
    "Marché d'Atakpamé - Plateaux",
    'Marché de Kara - Kara',
    'Marché de Sokodé - Centrale',
    'Marché de Dapaong - Savanes',
    "Marché d'Aného - Maritime",
    'Marché de Tsévié - Maritime',
    'Marché de Kpalimé - Plateaux',
    'Marché de Bassar - Kara',
    'Marché de Notsé - Plateaux',
    'Marché de Vogan - Maritime',
    'Marché de Mango - Savanes',
];

// ✅ Extension min 3 chars → .co refusé, .com .org .net .tg acceptés
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{3,}$/;
const PHONE_REGEX = /^\+?[0-9]{8,12}$/;

const FileUpload = ({ label, hint, accept, file, onChange, onRemove, icon: Icon, required }) => (
    <div className="form-group">
        <label>{label} {required && '*'}</label>
        {!file ? (
            <div className="register-upload-zone">
                <input type="file" accept={accept} onChange={onChange} className="register-file-input" id={label} />
                <label htmlFor={label} className="register-upload-label">
                    <Icon size={28} color="#9ca3af" />
                    <p>Cliquez pour uploader</p>
                    <span>{hint}</span>
                </label>
            </div>
        ) : (
            <div className="register-file-preview">
                <div className="register-file-info">
                    <FileText size={20} color="#16a34a" />
                    <span>{file.name}</span>
                    <span className="register-file-size">({(file.size / 1024).toFixed(0)} Ko)</span>
                </div>
                <button type="button" onClick={onRemove} className="register-file-remove">
                    <X size={16} />
                </button>
            </div>
        )}
    </div>
);

export default function Register() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm,  setShowConfirm]  = useState(false);
    const [loading,      setLoading]      = useState(false);
    const [error,        setError]        = useState('');
    const [success,      setSuccess]      = useState('');

    const [formData, setFormData] = useState({
        role: 'consommateur', nom: '', prenom: '', email: '',
        telephone: '', mot_de_passe: '', mot_de_passe_confirmation: '',
        localisation: '', exploitation: '', type_culture: '',
    });

    const [photoFerme,          setPhotoFerme]          = useState(null);
    const [documentAgriculteur, setDocumentAgriculteur] = useState(null);
    const [documentGrossiste,   setDocumentGrossiste]   = useState(null);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');

        if (!EMAIL_REGEX.test(formData.email)) {
            setError('Email invalide. Utilisez une extension complète : exemple@gmail.com');
            return;
        }
        if (!PHONE_REGEX.test(formData.telephone.replace(/\s/g, ''))) {
            setError('Le numéro de téléphone doit contenir entre 8 et 12 chiffres.');
            return;
        }
        if (formData.mot_de_passe !== formData.mot_de_passe_confirmation) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }
        if (formData.role === 'producteur') {
            if (!photoFerme)          { setError('La photo de votre ferme est obligatoire.'); return; }
            if (!documentAgriculteur) { setError('Le document agricole est obligatoire.'); return; }
        }
        if (formData.role === 'grossiste' && !documentGrossiste) {
            setError("Le RCCM ou la carte nationale d'identité est obligatoire.");
            return;
        }

        setLoading(true);
        try {
            const data = new FormData();
            Object.entries(formData).forEach(([key, val]) => { if (val) data.append(key, val); });
            if (photoFerme)          data.append('photo_ferme', photoFerme);
            if (documentAgriculteur) data.append('document_agriculteur', documentAgriculteur);
            if (documentGrossiste)   data.append('document_grossiste', documentGrossiste);

            const res = await authService.register(data);

            // ✅ Message selon le rôle
            const msg = formData.role === 'consommateur'
                ? 'Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.'
                : res.data.message;
            setSuccess(msg);
            setTimeout(() => navigate('/login'), 3000);

        } catch (err) {
            const errors = err.response?.data?.errors;
            setError(errors ? Object.values(errors)[0][0] : err.response?.data?.message || "Erreur lors de l'inscription.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <div className="register-card">
                <div className="register-header">
                    <div className="logo">AC</div>
                    <h2>Créer un compte</h2>
                    <p>Rejoignez AgriConnect Togo et accédez à la plateforme</p>
                </div>

                {error   && <div className="register-error">⚠️ {error}</div>}
                {success && (
                    <div className="register-success">
                        ✅ {success}<br />
                        <small>Redirection vers la connexion dans 3 secondes...</small>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="register-form">

                    <div className="form-group">
                        <label htmlFor="role">Type de compte *</label>
                        <select id="role" name="role" value={formData.role} onChange={handleChange}>
                            <option value="consommateur">🛒 Consommateur</option>
                            <option value="grossiste">🏢 Grossiste</option>
                            <option value="producteur">👨‍🌾 Producteur agricole</option>
                        </select>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="nom">Nom *</label>
                            <input id="nom" name="nom" placeholder="Votre nom" value={formData.nom} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="prenom">Prénom *</label>
                            <input id="prenom" name="prenom" placeholder="Votre prénom" value={formData.prenom} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="email">Email *</label>
                            <input id="email" name="email" type="text" placeholder="exemple@gmail.com"
                                value={formData.email} onChange={handleChange} required />
                            {formData.email && !EMAIL_REGEX.test(formData.email) && (
                                <small style={{color:'#dc2626'}}>Extension invalide. Ex: .com .net .org .tg</small>
                            )}
                        </div>
                        <div className="form-group">
                            <label htmlFor="telephone">Téléphone *</label>
                            <input id="telephone" name="telephone" type="tel" placeholder="+228 90 00 00 00"
                                value={formData.telephone} onChange={handleChange} required />
                            {formData.telephone && !PHONE_REGEX.test(formData.telephone.replace(/\s/g, '')) && (
                                <small style={{color:'#dc2626'}}>8 à 12 chiffres requis</small>
                            )}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="localisation">Marché / Localisation *</label>
                        <select id="localisation" name="localisation" value={formData.localisation} onChange={handleChange} required>
                            <option value="">-- Sélectionnez votre marché --</option>
                            {MARCHES.map((m, i) => <option key={i} value={m}>{m}</option>)}
                        </select>
                    </div>

                    {formData.role === 'producteur' && (
                        <>
                            <div className="register-producteur-notice">
                                ⏳ Votre compte sera activé dans les <strong>24 heures</strong> après vérification de vos documents.
                            </div>
                            <div className="form-group">
                                <label htmlFor="exploitation">Nom de l'exploitation *</label>
                                <input id="exploitation" name="exploitation" placeholder="Ex: Ferme Espoir"
                                    value={formData.exploitation} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="type_culture">Type de culture *</label>
                                <textarea id="type_culture" name="type_culture" placeholder="Ex: Maïs, tomates, igname..."
                                    value={formData.type_culture} onChange={handleChange} rows={2} required />
                            </div>
                            <FileUpload label="Photo de votre ferme / champ" hint="JPG, PNG — max 5 MB"
                                accept="image/jpeg,image/png,image/jpg" file={photoFerme}
                                onChange={e => setPhotoFerme(e.target.files[0] || null)}
                                onRemove={() => setPhotoFerme(null)} icon={Camera} required />
                            <FileUpload label="Document prouvant votre activité agricole"
                                hint="Carte agriculteur, attestation... (JPG, PNG, PDF — max 5 MB)"
                                accept="image/jpeg,image/png,image/jpg,application/pdf" file={documentAgriculteur}
                                onChange={e => setDocumentAgriculteur(e.target.files[0] || null)}
                                onRemove={() => setDocumentAgriculteur(null)} icon={FileText} required />
                        </>
                    )}

                    {formData.role === 'grossiste' && (
                        <>
                            <div className="register-producteur-notice" style={{borderColor:'#2563eb', background:'#eff6ff', color:'#1d4ed8'}}>
                                ⏳ Votre compte sera activé dans les <strong>24 heures</strong> après vérification de votre document.
                            </div>
                            <FileUpload label="RCCM ou Carte nationale d'identité"
                                hint="Registre de commerce (RCCM) ou CNI (JPG, PNG, PDF — max 5 MB)"
                                accept="image/jpeg,image/png,image/jpg,application/pdf" file={documentGrossiste}
                                onChange={e => setDocumentGrossiste(e.target.files[0] || null)}
                                onRemove={() => setDocumentGrossiste(null)} icon={FileText} required />
                        </>
                    )}

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="mot_de_passe">Mot de passe *</label>
                            <div className="password-wrapper">
                                <input id="mot_de_passe" name="mot_de_passe"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••" value={formData.mot_de_passe}
                                    onChange={handleChange} required />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="toggle-password">
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="mot_de_passe_confirmation">Confirmer *</label>
                            <div className="password-wrapper">
                                <input id="mot_de_passe_confirmation" name="mot_de_passe_confirmation"
                                    type={showConfirm ? 'text' : 'password'}
                                    placeholder="••••••••" value={formData.mot_de_passe_confirmation}
                                    onChange={handleChange} required />
                                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="toggle-password">
                                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="form-check">
                        <input type="checkbox" id="terms" required />
                        <label htmlFor="terms">
                            J'accepte les <Link to="/conditions-utilisation" className="link" target="_blank">conditions générales</Link> et la <Link to="/politique-confidentialite" className="link" target="_blank">politique de confidentialité</Link> d'AgriConnect Togo
                        </label>
                    </div>

                    <button type="submit" className="btn-submit" disabled={loading}>
                        {loading ? 'Inscription en cours...' : 'Créer mon compte'}
                    </button>

                    <p className="text-small">
                        Vous avez déjà un compte ?{' '}
                        <Link to="/login" className="link">Se connecter</Link>
                    </p>
                    <div className="text-center">
                        <Link to="/" className="link">← Retour à l'accueil</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}