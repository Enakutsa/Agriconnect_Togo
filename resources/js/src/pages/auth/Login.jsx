import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import authService from '../../services/auth.service';
import '../../assets/styles/pages/login.css';

export default function Login() {
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [loading,      setLoading]      = useState(false);
    const [error,        setError]        = useState('');
    const [formData,     setFormData]     = useState({
        email:        '',
        mot_de_passe: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await authService.login(formData);
            localStorage.setItem('otp_email',   res.data.email);
            localStorage.setItem('otp_user_id', res.data.utilisateur_id);
            navigate('/otp');
        } catch (err) {
            setError(err.response?.data?.message || 'Identifiants invalides.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="login-header">
                    <div className="logo">AC</div>
                    <h2>Connexion</h2>
                    <p>Connectez-vous à votre compte AgriConnect Togo</p>
                </div>

                {error && <div className="login-error">⚠️ {error}</div>}

                <form onSubmit={handleSubmit} className="login-form">

                    <div className="form-group">
                        <label htmlFor="email">Adresse email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="exemple@email.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="mot_de_passe">Mot de passe</label>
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
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="toggle-password"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* ✅ Se souvenir + Mot de passe oublié */}
                    <div className="form-check-row">
                        <div className="form-check">
                            <input type="checkbox" id="remember" />
                            <label htmlFor="remember">Se souvenir de moi</label>
                        </div>
                        <Link to="/forgot-password" className="forgot-link">
                            Mot de passe oublié ?
                        </Link>
                    </div>

                    <button type="submit" className="btn-submit" disabled={loading}>
                        {loading ? 'Connexion en cours...' : 'Se connecter'}
                    </button>

                    <p className="text-small">
                        Pas encore de compte ?{' '}
                        <Link to="/register" className="link">S'inscrire</Link>
                    </p>

                    <div className="text-center">
                        <Link to="/" className="link">← Retour à l'accueil</Link>
                    </div>

                </form>
            </div>
        </div>
    );
}