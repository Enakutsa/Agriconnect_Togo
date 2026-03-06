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

    updateProfil:   (data) => api.put('/profil', data),
    
    updatePassword: (data) => api.put('/profil/mot-de-passe', data),
};

export default authService;