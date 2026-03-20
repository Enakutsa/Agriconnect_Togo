import { useState, useEffect, useRef } from 'react';
import { Bell, X, Check, CheckCheck } from 'lucide-react';
import notificationService from '../services/notification.service';
import './NotificationBell.css';

const TYPE_ICONS = {
    commande_recue:   '📦',
    commande_validee: '✅',
    commande_livree:  '🚚',
    commande_annulee: '❌',
    compte_valide:    '🎉',
};

export default function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [nbNonLues,     setNbNonLues]     = useState(0);
    const [open,          setOpen]          = useState(false);
    const [loading,       setLoading]       = useState(false);
    const ref = useRef(null);

    const charger = async () => {
        try {
            const res = await notificationService.index();
            setNotifications(res.data.notifications || []);
            setNbNonLues(res.data.nb_non_lues || 0);
        } catch {}
    };

    // ✅ Charger au démarrage + polling toutes les 30s
    useEffect(() => {
        charger();
        const interval = setInterval(charger, 30000);
        return () => clearInterval(interval);
    }, []);

    // ✅ Fermer en cliquant dehors
    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleOpen = () => {
        setOpen(!open);
    };

    const handleMarkAsRead = async (id) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, lu: true } : n));
            setNbNonLues(prev => Math.max(0, prev - 1));
        } catch {}
    };

    const handleMarkAll = async () => {
        setLoading(true);
        try {
            await notificationService.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
            setNbNonLues(0);
        } catch {} finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        const d = new Date(date);
        const now = new Date();
        const diff = Math.floor((now - d) / 1000);
        if (diff < 60)     return 'À l\'instant';
        if (diff < 3600)   return `Il y a ${Math.floor(diff / 60)} min`;
        if (diff < 86400)  return `Il y a ${Math.floor(diff / 3600)}h`;
        return d.toLocaleDateString('fr-FR');
    };

    return (
        <div className="nb-wrap" ref={ref}>
            {/* Cloche */}
            <button className="nb-btn" onClick={handleOpen} title="Notifications">
                <Bell size={20} />
                {nbNonLues > 0 && (
                    <span className="nb-badge">{nbNonLues > 9 ? '9+' : nbNonLues}</span>
                )}
            </button>

            {/* Dropdown */}
            {open && (
                <div className="nb-dropdown">
                    {/* Header */}
                    <div className="nb-header">
                        <span className="nb-title">
                            Notifications
                            {nbNonLues > 0 && (
                                <span className="nb-count">{nbNonLues} non lue{nbNonLues > 1 ? 's' : ''}</span>
                            )}
                        </span>
                        <div className="nb-actions">
                            {nbNonLues > 0 && (
                                <button onClick={handleMarkAll} disabled={loading} className="nb-action-btn" title="Tout marquer comme lu">
                                    <CheckCheck size={16} />
                                </button>
                            )}
                            <button onClick={() => setOpen(false)} className="nb-action-btn" title="Fermer">
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Liste */}
                    <div className="nb-list">
                        {notifications.filter(n => !n.lu).length === 0 ? (
                            <div className="nb-empty">
                                <Bell size={36} color="#d1d5db" />
                                <p>Aucune nouvelle notification</p>
                            </div>
                        ) : (
                            notifications.filter(n => !n.lu).map(n => (
                                <div
                                    key={n.id}
                                    className={`nb-item ${!n.lu ? 'unread' : ''}`}
                                    onClick={() => !n.lu && handleMarkAsRead(n.id)}
                                >
                                    <div className="nb-item-icon">
                                        {TYPE_ICONS[n.type] || '🔔'}
                                    </div>
                                    <div className="nb-item-content">
                                        <p className="nb-item-titre">{n.titre}</p>
                                        <p className="nb-item-msg">{n.message}</p>
                                        <p className="nb-item-date">{formatDate(n.created_at)}</p>
                                    </div>
                                    {!n.lu && (
                                        <div className="nb-dot" title="Marquer comme lu">
                                            <Check size={12} />
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}