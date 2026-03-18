import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import authService from '../../services/auth.service';
import '../../assets/styles/pages/login.css';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export default function Login() {
    const navigate  = useNavigate();
    const location  = useLocation();
    const [email,   setEmail]   = useState('');
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!EMAIL_REGEX.test(email)) {
            setError('Veuillez saisir une adresse email valide (ex: exemple@gmail.com).');
            return;
        }

        setLoading(true);
        try {
            const res = await authService.login({ email });
            localStorage.setItem('otp_email', res.data.email);
            // ✅ Transmettre l'URL de redirection vers la page OTP
            navigate('/otp', { state: location.state });
        } catch (err) {
            setError(err.response?.data?.message || 'Une erreur est survenue.');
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
                    <p>Entrez votre email pour recevoir un code de connexion</p>
                </div>

                {error && <div className="login-error">⚠️ {error}</div>}

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <label htmlFor="email">Adresse email</label>
                        <input
                            id="email"
                            name="email"
                            type="text"
                            placeholder="exemple@gmail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoFocus
                        />
                        {email && !EMAIL_REGEX.test(email) && (
                            <small style={{color:'#dc2626'}}>
                                Email invalide. Exemple : exemple@gmail.com
                            </small>
                        )}
                    </div>

                    <div style={{
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        borderRadius: '8px',
                        padding: '12px',
                        fontSize: '0.875rem',
                        color: '#166534',
                        marginBottom: '16px'
                    }}>
                        🔐 Un code de vérification à 6 chiffres sera envoyé à votre adresse email.
                    </div>

                    <button type="submit" className="btn-submit" disabled={loading}>
                        {loading ? 'Envoi du code...' : 'Recevoir mon code OTP'}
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