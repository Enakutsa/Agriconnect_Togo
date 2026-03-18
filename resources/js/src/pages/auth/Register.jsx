import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import authService from '../../services/auth.service';
import '../../assets/styles/pages/register.css';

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

// ✅ Regex email strict : oblige un domaine avec extension (.com, .fr, .org etc.)
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export default function Register() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        role: 'consommateur',
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        mot_de_passe: '',
        mot_de_passe_confirmation: '',
        localisation: '',
        exploitation: '',
        type_culture: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // ✅ Validation email strict côté frontend
        if (!EMAIL_REGEX.test(formData.email)) {
            setError('Veuillez saisir une adresse email valide (ex: exemple@gmail.com).');
            return;
        }

        if (formData.mot_de_passe !== formData.mot_de_passe_confirmation) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }

        setLoading(true);
        try {
            await authService.register(formData);
            navigate('/login');
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                const first = Object.values(errors)[0][0];
                setError(first);
            } else {
                setError(err.response?.data?.message || 'Erreur lors de l\'inscription.');
            }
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

                {error && (
                    <div className="register-error">⚠️ {error}</div>
                )}

                <form onSubmit={handleSubmit} className="register-form">

                    {/* Type de compte */}
                    <div className="form-group">
                        <label htmlFor="role">Type de compte *</label>
                        <select id="role" name="role" value={formData.role} onChange={handleChange}>
                            <option value="consommateur">Consommateur</option>
                            <option value="grossiste">Grossiste</option>
                            <option value="producteur">Producteur agricole</option>
                        </select>
                    </div>

                    {/* Nom & Prénom */}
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

                    {/* Email & Téléphone */}
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="email">Email *</label>
                            <input
                                id="email"
                                name="email"
                                type="text"
                                placeholder="exemple@gmail.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                            {/* ✅ Message d'aide en temps réel */}
                            {formData.email && !EMAIL_REGEX.test(formData.email) && (
                                <small style={{color:'#dc2626'}}>
                                    Email invalide. Exemple : exemple@gmail.com
                                </small>
                            )}
                        </div>
                        <div className="form-group">
                            <label htmlFor="telephone">Téléphone *</label>
                            <input id="telephone" name="telephone" type="tel" placeholder="+228 90 00 00 00" value={formData.telephone} onChange={handleChange} required />
                        </div>
                    </div>

                    {/* Localisation */}
                    <div className="form-group">
                        <label htmlFor="localisation">Marché / Localisation *</label>
                        <select id="localisation" name="localisation" value={formData.localisation} onChange={handleChange} required>
                            <option value="">-- Sélectionnez votre marché --</option>
                            {MARCHES.map((m, i) => (
                                <option key={i} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>

                    {/* Champs spécifiques producteur */}
                    {formData.role === 'producteur' && (
                        <>
                            <div className="register-producteur-notice">
                                ⚠️ Votre compte producteur sera activé après validation par un administrateur.
                            </div>
                            <div className="form-group">
                                <label htmlFor="exploitation">Nom de l'exploitation *</label>
                                <input id="exploitation" name="exploitation" placeholder="Ex: Ferme Espoir" value={formData.exploitation} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="type_culture">Type de culture *</label>
                                <textarea id="type_culture" name="type_culture" placeholder="Ex: Maïs, tomates, igname..." value={formData.type_culture} onChange={handleChange} rows={3} required />
                            </div>
                        </>
                    )}

                    {/* Mot de passe */}
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="mot_de_passe">Mot de passe *</label>
                            <div className="password-wrapper">
                                <input
                                    id="mot_de_passe"
                                    name="mot_de_passe"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={formData.mot_de_passe}
                                    onChange={handleChange}
                                    required
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="toggle-password">
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="mot_de_passe_confirmation">Confirmer *</label>
                            <input
                                id="mot_de_passe_confirmation"
                                name="mot_de_passe_confirmation"
                                type="password"
                                placeholder="••••••••"
                                value={formData.mot_de_passe_confirmation}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    {/* CGU */}
                    <div className="form-check">
                        <input type="checkbox" id="terms" required />
                        <label htmlFor="terms">
                            J'accepte les conditions générales d'utilisation et la politique de confidentialité d'AgriConnect Togo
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