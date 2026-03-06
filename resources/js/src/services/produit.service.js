import api from './api';

const produitService = {
    // Liste tous les produits
    index: () => api.get('/produits'),

    // Détails d'un produit
    show: (id) => api.get(`/produits/${id}`),

    // Mes produits (producteur)
    mesProduits: () => api.get('/mes-produits'),

    // ✅ FormData pour image
    store: (data) => api.post('/produits', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),

    // ✅ PUT avec _method spoof pour Laravel
    update: (id, data) => {
        data.append('_method', 'PUT');
        return api.post(`/produits/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    // Supprimer un produit
    destroy: (id) => api.delete(`/produits/${id}`),

    // Mettre à jour le stock
    updateStock: (id, quantite) => api.patch(`/produits/${id}/stock`, { quantite }),

    // ✅ encodage correct de la query
    rechercher: (q) => api.get('/produits/rechercher', { params: { q } }),

    // Suivi des ventes
    suiviVentes: (id) => api.get(`/produits/${id}/ventes`),
};

export default produitService;