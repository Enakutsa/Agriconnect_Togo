import api from './api';

const commandeService = {
    // Passer une commande
    store: (data) => api.post('/commandes', data),

    // Mes commandes (acheteur)
    mesCommandes: () => api.get('/mes-commandes'),

    // Détails d'une commande
    show: (id) => api.get(`/commandes/${id}`),

    // ✅ PATCH pas POST
    annuler: (id) => api.patch(`/commandes/${id}/annuler`),

    // ✅ PATCH pas POST
    valider: (id) => api.patch(`/commandes/${id}/valider`),

    // ✅ PATCH pas POST
    livrer: (id) => api.patch(`/commandes/${id}/livrer`),

    // ✅ bonne route /commandes-recues pas /mes-commandes
    commandesRecues: () => api.get('/commandes-recues'),

    // ✅ Supprimer une commande
    supprimer: (id) => api.delete(`/commandes/${id}`),  
};

export default commandeService;