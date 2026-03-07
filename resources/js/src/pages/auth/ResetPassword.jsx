import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import authService from '../../services/auth.service';
import '../../assets/styles/pages/login.css';

export default function ResetPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const token = searchParams.get('token') || '';
    const email = searchParams.get('email') || '';

    const [formData,      setFormData]      = useState({
        mot_de_passe:             '',
        mot_de_passe_confirmation: '',
    });
    const [showPass,   setShowPass]   = useState(false);
    const [showPass2,  setShowPass2]  = useState(false);
    const [loading,    setLoading]    = useState(false);
    const [error,      setError]      = useState('');
    const [success,    setSuccess]    = useState(false);

    // ✅ Vérification token présent
    if (!token || !email) {
        return (
            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <div className="logo">AC</div>
                        <h2>Lien invalide</h2>
                    </div>
                    <div className="reset-invalid">
                        <XCircle size={48} color="#dc2626" />
                        <p>Ce lien de réinitialisation est invalide ou a expiré.</p>
                        <Link to="/forgot-password" className="btn-submit"
                            style={{display:'block', textAlign:'center', marginTop:'16px', textDecoration:'none'}}>
                            Demander un nouveau lien
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Validation force mot de passe
    const mdp = formData.mot_de_passe;
    const rules = [
        { ok: mdp.length >= 6,            label: 'Au moins 6 caractères' },
        { ok: /[A-Z]/.test(mdp),          label: 'Une majuscule' },
        { ok: /[0-9]/.test(mdp),          label: 'Un chiffre' },
        { ok: mdp === formData.mot_de_passe_confirmation && mdp !== '',
                                           label: 'Mots de passe identiques' },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.mot_de_passe !== formData.mot_de_passe_confirmation) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }

        setLoading(true);
        try {
            await authService.resetPassword({
                token,
                email,
                mot_de_passe:              formData.mot_de_passe,
                mot_de_passe_confirmation: formData.mot_de_passe_confirmation,
            });
            setSuccess(true);
            // ✅ Redirection auto après 3s
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la réinitialisation.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="login-header">
                    <div className="logo">AC</div>
                    <h2>Nouveau mot de passe</h2>
                    <p>
                        {success
                            ? 'Mot de passe mis à jour !'
                            : `Réinitialisation pour ${email}`
                        }
                    </p>
                </div>

                {/* ✅ Succès */}
                {success ? (
                    <div className="forgot-success">
                        <div className="forgot-success-icon">
                            <CheckCircle size={48} color="#16a34a" />
                        </div>
                        <h3>Mot de passe modifié !</h3>
                        <p>Votre mot de passe a été réinitialisé avec succès.</p>
                        <p className="forgot-success-note">
                            Redirection vers la connexion dans 3 secondes...
                        </p>
                        <Link to="/login" className="btn-submit"
                            style={{display:'block', textAlign:'center', marginTop:'16px', textDecoration:'none'}}>
                            Se connecter maintenant
                        </Link>
                    </div>

                ) : (
                    <form onSubmit={handleSubmit} className="login-form">

                        {error && <div className="login-error">⚠️ {error}</div>}

                        {/* Nouveau mot de passe */}
                        <div className="form-group">
                            <label htmlFor="mot_de_passe">Nouveau mot de passe</label>
                            <div className="password-wrapper">
                                <input
                                    id="mot_de_passe"
                                    name="mot_de_passe"
                                    type={showPass ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={formData.mot_de_passe}
                                    onChange={handleChange}
                                    required
                                />
                                <button type="button" onClick={() => setShowPass(!showPass)}
                                    className="toggle-password">
                                    {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                                </button>
                            </div>
                        </div>

                        {/* Confirmation */}
                        <div className="form-group">
                            <label htmlFor="mot_de_passe_confirmation">Confirmer le mot de passe</label>
                            <div className="password-wrapper">
                                <input
                                    id="mot_de_passe_confirmation"
                                    name="mot_de_passe_confirmation"
                                    type={showPass2 ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={formData.mot_de_passe_confirmation}
                                    onChange={handleChange}
                                    required
                                />
                                <button type="button" onClick={() => setShowPass2(!showPass2)}
                                    className="toggle-password">
                                    {showPass2 ? <EyeOff size={16}/> : <Eye size={16}/>}
                                </button>
                            </div>
                        </div>

                        {/* ✅ Indicateurs de force */}
                        {mdp && (
                            <div className="reset-rules">
                                {rules.map((r, i) => (
                                    <div key={i} className={`reset-rule ${r.ok ? 'ok' : ''}`}>
                                        {r.ok
                                            ? <CheckCircle size={13} color="#16a34a"/>
                                            : <XCircle    size={13} color="#d1d5db"/>
                                        }
                                        <span>{r.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="btn-submit"
                            disabled={loading || !rules.every(r => r.ok)}>
                            {loading ? 'Réinitialisation...' : 'Confirmer le nouveau mot de passe'}
                        </button>

                        <div className="text-center">
                            <Link to="/login" className="link">← Retour à la connexion</Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}