import api from './api';

const paiementService = {
    // Initier un paiement FedaPay
    initier: (commandeId) =>
        api.post(`/paiement/initier/${commandeId}`),

    // Confirmer après succès widget FedaPay
    confirmer: (commandeId, fedapayTransactionId) =>
        api.post(`/paiement/confirmer/${commandeId}`, {
            fedapay_transaction_id: fedapayTransactionId,
        }),

    // ✅ Payer à la livraison
    livraison: (commandeId) =>
        api.post(`/paiement/livraison/${commandeId}`),

    // Vérifier le statut d'un paiement
    verifier: (commandeId) =>
        api.get(`/paiement/verifier/${commandeId}`),
};

export default paiementService;