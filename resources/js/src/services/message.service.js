import api from './api';

const messageService = {
    // Liste des conversations
    index: () => api.get('/messages'),

    // Conversation avec un utilisateur
    conversation: (userId) => api.get(`/messages/${userId}`),

    // Envoyer un message
    store: (data) => api.post('/messages', data),

    // Supprimer un message
    destroy: (id) => api.delete(`/messages/${id}`),

    // Nombre de messages non lus
    nonLus: () => api.get('/messages/non-lus'),
};

export default messageService;