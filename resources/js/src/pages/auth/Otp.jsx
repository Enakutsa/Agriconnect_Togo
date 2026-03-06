import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import '../../assets/styles/pages/otp.css';

export default function Otp() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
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

            // Connexion → stocke user + token
            login(res.data.utilisateur, res.data.token);

            // Nettoie localStorage
            localStorage.removeItem('otp_email');
            localStorage.removeItem('otp_user_id');

            // Redirection selon le rôle
            const role = res.data.utilisateur.role;
            if (role === 'producteur') navigate('/producteur');
            else if (role === 'consommateur') navigate('/consommateur');
            else if (role === 'grossiste') navigate('/grossiste');
            else navigate('/login');

        } catch (err) {
            setError(err.response?.data?.message || 'Code OTP invalide.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResendMsg('');
        setError('');
        try {
            await authService.login({
                email,
                mot_de_passe: localStorage.getItem('otp_pwd') || '',
            });
            setResendMsg('✅ Un nouveau code a été envoyé à votre email.');
        } catch {
            setResendMsg('✅ Si votre compte existe, un nouveau code a été envoyé.');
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
                </div>

                {error && (
                    <div className="otp-error">⚠️ {error}</div>
                )}

                {resendMsg && (
                    <div className="otp-success">{resendMsg}</div>
                )}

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
                        <button type="button" className="link" onClick={handleResend}>
                            Renvoyer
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