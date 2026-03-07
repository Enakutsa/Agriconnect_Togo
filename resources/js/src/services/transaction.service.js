import api from './api';

const transactionService = {
    // Mes transactions (consommateur / grossiste)
    mesTransactions: () => api.get('/mes-transactions'),
};

export default transactionService;