import api from './api';

const paiementService = {
    initier: (commandeId) =>
        api.post(`/paiement/initier/${commandeId}`),

    confirmer: (commandeId, fedapayTransactionId) =>
        api.post(`/paiement/confirmer/${commandeId}`, {
            fedapay_transaction_id: fedapayTransactionId,
        }),

    verifier: (commandeId) =>
        api.get(`/paiement/verifier/${commandeId}`),
};

export default paiementService;