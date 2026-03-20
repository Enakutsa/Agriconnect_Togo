import api from './api';

const notificationService = {
    // Récupérer toutes les notifications
    index: () => api.get('/notifications'),

    // Marquer une notification comme lue
    markAsRead: (id) => api.put(`/notifications/${id}/lire`),

    // Marquer toutes comme lues
    markAllAsRead: () => api.put('/notifications/lire-tout'),
};

export default notificationService;