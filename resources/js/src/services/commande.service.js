import api from './api';

const commandeService = {
    // Passer une commande
    store: (data) => api.post('/commandes', data),

    // Mes commandes (acheteur)
    mesCommandes: () => api.get('/mes-commandes'),

    // Détails d'une commande
    show: (id) => api.get(`/commandes/${id}`),

    // Annuler une commande
    annuler: (id) => api.post(`/commandes/${id}/annuler`),

    // Valider une commande (producteur)
    valider: (id) => api.post(`/commandes/${id}/valider`),

    // Livrer une commande (producteur)
    livrer: (id) => api.post(`/commandes/${id}/livrer`),

    // Commandes reçues (producteur)
    commandesRecues: () => api.get('/mes-commandes'),
};

export default commandeService;