import api from './api';

const authService = {
    // Inscription
    register: (data) => api.post('/register', data),

    // Connexion → envoie OTP
    login: (data) => api.post('/login', data),

    // Vérification OTP → retourne token
    verifyOtp: (data) => api.post('/verify-otp', data),

    // Déconnexion
    logout: () => api.post('/logout'),

    // Profil
    updateProfil:   (data) => api.put('/profil', data),
    updatePassword: (data) => api.put('/profil/mot-de-passe', data),

    // ✅ Mot de passe oublié
    forgotPassword: (email) => api.post('/forgot-password', { email }),

    // ✅ Réinitialisation mot de passe
    // data = { token, email, mot_de_passe, mot_de_passe_confirmation }
    resetPassword: (data) => api.post('/reset-password', data),
};

export default authService;