import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import authService from '../../services/auth.service';
import '../../assets/styles/pages/login.css';

export default function ForgotPassword() {
    const [email,   setEmail]   = useState('');
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await authService.forgotPassword(email);
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'envoi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="login-header">
                    <div className="logo">AC</div>
                    <h2>Mot de passe oublié</h2>
                    <p>
                        {success
                            ? 'Email envoyé avec succès'
                            : 'Entrez votre email pour recevoir un lien de réinitialisation'
                        }
                    </p>
                </div>

                {/* ✅ Succès */}
                {success ? (
                    <div className="forgot-success">
                        <div className="forgot-success-icon">
                            <CheckCircle size={48} color="#16a34a" />
                        </div>
                        <h3>Vérifiez votre boîte mail</h3>
                        <p>
                            Un lien de réinitialisation a été envoyé à<br/>
                            <strong>{email}</strong>
                        </p>
                        <p className="forgot-success-note">
                            Le lien est valable 60 minutes. Vérifiez aussi vos spams.
                        </p>
                        <button
                            onClick={() => { setSuccess(false); setEmail(''); }}
                            className="btn-submit"
                            style={{marginTop:'16px'}}
                        >
                            Renvoyer un email
                        </button>
                        <div className="text-center" style={{marginTop:'12px'}}>
                            <Link to="/login" className="link">← Retour à la connexion</Link>
                        </div>
                    </div>

                ) : (
                    /* ✅ Formulaire */
                    <form onSubmit={handleSubmit} className="login-form">

                        {error && <div className="login-error">⚠️ {error}</div>}

                        <div className="form-group">
                            <label htmlFor="email">Adresse email</label>
                            <div className="password-wrapper">
                                <input
                                    id="email"
                                    type="email"
                                    placeholder="exemple@email.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    style={{paddingLeft:'42px'}}
                                />
                                <span className="forgot-mail-icon">
                                    <Mail size={16} color="#9ca3af" />
                                </span>
                            </div>
                        </div>

                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
                        </button>

                        <div className="text-center">
                            <Link to="/login" className="link">
                                <ArrowLeft size={14} style={{display:'inline', marginRight:'4px'}} />
                                Retour à la connexion
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}