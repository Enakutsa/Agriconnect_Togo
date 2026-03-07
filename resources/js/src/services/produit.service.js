import api from './api';

const produitService = {
    index:       ()        => api.get('/produits'),
    show:        (id)      => api.get(`/produits/${id}`),
    mesProduits: ()        => api.get('/mes-produits'),

    // ✅ POST sans _method=PUT
    store:  (data) => api.post('/produits', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),

    // ✅ POST sans _method=PUT
    update: (id, data) => api.post(`/produits/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),

    destroy:      (id)           => api.delete(`/produits/${id}`),
    updateStock:  (id, quantite) => api.patch(`/produits/${id}/stock`, { quantite }),
    rechercher:   (q)            => api.get('/produits/rechercher', { params: { q } }),
    suiviVentes:  (id)           => api.get(`/produits/${id}/ventes`),
};

export default produitService;