import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/otp.css';

export default function Otp() {
    const navigate  = useNavigate();
    const location  = useLocation();
    const { login } = useAuth();

    const [otp,       setOtp]       = useState('');
    const [loading,   setLoading]   = useState(false);
    const [resending, setResending] = useState(false);
    const [error,     setError]     = useState('');
    const [resendMsg, setResendMsg] = useState('');

    const email = localStorage.getItem('otp_email');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (otp.length !== 6) {
            setError('Veuillez entrer un code OTP valide (6 chiffres).');
            return;
        }

        setLoading(true);
        try {
            const res = await authService.verifyOtp({ email, otp });

            // ✅ Connexion → stocke user + token
            login(res.data.utilisateur, res.data.token);

            // ✅ Nettoie localStorage
            localStorage.removeItem('otp_email');

            // ✅ Priorité 1 : URL sauvegardée depuis Home.jsx (bouton "Voir détails")
            const redirectFromStorage = localStorage.getItem('redirect_after_login');
            if (redirectFromStorage) {
                localStorage.removeItem('redirect_after_login');
                navigate(redirectFromStorage, { replace: true });
                return;
            }

            // ✅ Priorité 2 : state transmis par Login.jsx (depuis PrivateRoute)
            const fromState = location.state?.from?.pathname || location.state?.from;
            if (fromState && fromState !== '/login' && fromState !== '/otp') {
                navigate(fromState, { replace: true });
                return;
            }

            // ✅ Priorité 3 : redirection par défaut selon le rôle
            const role = res.data.utilisateur.role;
            if (role === 'producteur')        navigate('/producteur');
            else if (role === 'consommateur') navigate('/consommateur');
            else if (role === 'grossiste')    navigate('/grossiste');
            else navigate('/login');

        } catch (err) {
            setError(err.response?.data?.message || 'Code OTP invalide ou expiré.');
        } finally {
            setLoading(false);
        }
    };

    // ✅ Renvoyer OTP sans mot de passe
    const handleResend = async () => {
        setResendMsg('');
        setError('');
        setResending(true);
        try {
            await authService.login({ email });
            setResendMsg('✅ Un nouveau code a été envoyé à votre email.');
        } catch {
            setResendMsg('✅ Si votre compte existe, un nouveau code a été envoyé.');
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="otp-container">
            <div className="otp-card">
                <div className="otp-header">
                    <div className="logo">AC</div>
                    <h2>Vérification OTP</h2>
                    <p>
                        Entrez le code à 6 chiffres envoyé à<br />
                        <strong>{email}</strong>
                    </p>
                    <p style={{fontSize:'0.8rem', color:'#6b7280', marginTop:'4px'}}>
                        ⏱ Le code expire dans 2 minutes
                    </p>
                </div>

                {error     && <div className="otp-error">⚠️ {error}</div>}
                {resendMsg && <div className="otp-success">{resendMsg}</div>}

                <form onSubmit={handleSubmit} className="otp-form">
                    <div className="form-group">
                        <label htmlFor="otp">Code OTP</label>
                        <input
                            id="otp"
                            type="text"
                            maxLength={6}
                            placeholder="123456"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            required
                            autoFocus
                            style={{
                                textAlign: 'center',
                                fontSize: '1.5rem',
                                letterSpacing: '0.5rem'
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-submit"
                        disabled={loading || otp.length !== 6}
                    >
                        {loading ? 'Vérification...' : 'Valider le code'}
                    </button>

                    <p className="text-small">
                        Vous n'avez pas reçu le code ?{' '}
                        <button
                            type="button"
                            className="link"
                            onClick={handleResend}
                            disabled={resending}
                        >
                            {resending ? 'Envoi...' : 'Renvoyer le code'}
                        </button>
                    </p>

                    <div className="text-center">
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="link"
                        >
                            ← Retour à la connexion
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}