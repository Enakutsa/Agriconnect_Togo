import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function PrivateRoute({ children, roles }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    // ⏳ Attendre que localStorage soit chargé avant de décider
    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f9fafb',
                flexDirection: 'column',
                gap: '16px',
                fontFamily: 'system-ui, sans-serif'
            }}>
                <div style={{
                    width: '44px',
                    height: '44px',
                    border: '3px solid #e5e7eb',
                    borderTopColor: '#16a34a',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>Chargement...</p>
            </div>
        );
    }

    // ❌ Pas connecté → redirect login en gardant l'URL demandée
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // ❌ Mauvais rôle → redirect vers son propre dashboard
    if (roles && !roles.includes(user.role)) {
        const dashboards = {
            consommateur: '/consommateur',
            producteur:   '/producteur',
            grossiste:    '/grossiste',
        };
        return <Navigate to={dashboards[user.role] || '/login'} replace />;
    }

    return children;
}