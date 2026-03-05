import api from './api';

const produitService = {
    // Liste tous les produits
    index: () => api.get('/produits'),

    // Détails d'un produit
    show: (id) => api.get(`/produits/${id}`),

    // Mes produits (producteur)
    mesProduits: () => api.get('/mes-produits'),

    // Créer un produit (form-data pour image)
    store: (data) => api.post('/produits', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),

    // Modifier un produit
    update: (id, data) => api.post(`/produits/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),

    // Supprimer un produit
    destroy: (id) => api.delete(`/produits/${id}`),

    // Mettre à jour le stock
    updateStock: (id, quantite) => api.put(`/produits/${id}/stock`, { quantite }),

    // Rechercher un produit
    rechercher: (q) => api.get(`/produits/rechercher?q=${q}`),

    // Suivi des ventes
    suiviVentes: (id) => api.get(`/produits/${id}/ventes`),
};

export default produitService;