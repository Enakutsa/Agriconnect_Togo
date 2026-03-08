import api from './api';

const paiementService = {
    initier: (commandeId) =>
        api.post(`/paiement/initier/${commandeId}`),

    verifier: (commandeId) =>
        api.get(`/paiement/verifier/${commandeId}`),
};

export default paiementService;