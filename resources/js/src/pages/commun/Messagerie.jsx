import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Send, ArrowLeft, MessageCircle } from 'lucide-react';
import messageService from '../../services/message.service';
import { useAuth } from '../../hooks/useAuth';
import "../../assets/styles/pages/messagerie.css";

export default function Messagerie() {
    const { user }                          = useAuth();
    const navigate                          = useNavigate();
    const [searchParams]                    = useSearchParams();
    const [conversations,  setConversations] = useState([]);
    const [activeUserId,   setActiveUserId]  = useState(null);
    const [messages,       setMessages]      = useState([]);
    const [interlocuteur,  setInterlocuteur] = useState(null);
    const [contenu,        setContenu]       = useState('');
    const [loading,        setLoading]       = useState(false);
    const [sending,        setSending]       = useState(false);
    const messagesEndRef                     = useRef(null);

    // ✅ Charger conversations au démarrage
    useEffect(() => {
        chargerConversations();
        // Polling toutes les 5s
        const interval = setInterval(chargerConversations, 5000);
        return () => clearInterval(interval);
    }, []);

    // ✅ Si on arrive avec ?userId=X, ouvrir directement cette conversation
    useEffect(() => {
        const userId = searchParams.get('userId');
        if (userId) ouvrirConversation(Number(userId));
    }, [searchParams]);

    // ✅ Polling messages actifs toutes les 5s
    useEffect(() => {
        if (!activeUserId) return;
        const interval = setInterval(() => chargerMessages(activeUserId), 5000);
        return () => clearInterval(interval);
    }, [activeUserId]);

    // ✅ Scroll en bas à chaque nouveau message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const chargerConversations = async () => {
        try {
            const res = await messageService.index();
            setConversations(res.data);
        } catch {}
    };

    const chargerMessages = async (userId) => {
        try {
            const res = await messageService.conversation(userId);
            setMessages(res.data.messages);
            setInterlocuteur(res.data.interlocuteur);
        } catch {}
    };

    const ouvrirConversation = async (userId) => {
        setActiveUserId(userId);
        setLoading(true);
        await chargerMessages(userId);
        setLoading(false);
        chargerConversations(); // Rafraîchir pour effacer les badges
    };

    const envoyerMessage = async (e) => {
        e.preventDefault();
        if (!contenu.trim() || !activeUserId) return;
        setSending(true);
        try {
            const res = await messageService.store({
                destinataire_id: activeUserId,
                contenu: contenu.trim(),
            });
            setMessages(prev => [...prev, res.data.data]);
            setContenu('');
            chargerConversations();
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de l\'envoi');
        } finally {
            setSending(false);
        }
    };

    const formatDate = (date) => {
        const d = new Date(date);
        const now = new Date();
        const diff = Math.floor((now - d) / 1000);
        if (diff < 60)    return 'À l\'instant';
        if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`;
        if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
        return d.toLocaleDateString('fr-FR');
    };

    const getRoleLabel = (role) => {
        const labels = { producteur: '🌾 Producteur', consommateur: '🛒 Consommateur', grossiste: '🏢 Grossiste' };
        return labels[role] || role;
    };

    const getBackUrl = () => {
        if (!user) return '/';
        return `/${user.role}`;
    };

    return (
        <div className="msg-container">
            {/* ─── Sidebar conversations ─── */}
            <div className="msg-sidebar">
                <div className="msg-sidebar-header">
                    <button onClick={() => navigate(getBackUrl())} className="msg-back-btn">
                        <ArrowLeft size={16} /> Retour
                    </button>
                    <h2 className="msg-sidebar-title">
                        <MessageCircle size={18} /> Messages
                    </h2>
                </div>

                <div className="msg-conv-list">
                    {conversations.length === 0 ? (
                        <div className="msg-empty-conv">
                            <MessageCircle size={36} color="#d1d5db" />
                            <p>Aucune conversation</p>
                        </div>
                    ) : (
                        conversations.map(conv => (
                            <div
                                key={conv.interlocuteur_id}
                                className={`msg-conv-item ${activeUserId === conv.interlocuteur_id ? 'active' : ''}`}
                                onClick={() => ouvrirConversation(conv.interlocuteur_id)}
                            >
                                <div className="msg-conv-avatar">
                                    {conv.interlocuteur?.prenom?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div className="msg-conv-info">
                                    <div className="msg-conv-name">
                                        {conv.interlocuteur?.prenom} {conv.interlocuteur?.nom}
                                    </div>
                                    <div className="msg-conv-last">
                                        {conv.dernier_message?.substring(0, 40)}...
                                    </div>
                                </div>
                                {conv.non_lus > 0 && (
                                    <span className="msg-conv-badge">{conv.non_lus}</span>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* ─── Zone chat ─── */}
            <div className="msg-chat">
                {!activeUserId ? (
                    <div className="msg-no-conv">
                        <MessageCircle size={60} color="#d1d5db" />
                        <h3>Sélectionnez une conversation</h3>
                        <p>Choisissez une conversation dans la liste ou contactez un utilisateur depuis une commande.</p>
                    </div>
                ) : (
                    <>
                        {/* Header chat */}
                        <div className="msg-chat-header">
                            <div className="msg-chat-avatar">
                                {interlocuteur?.prenom?.[0]?.toUpperCase() || '?'}
                            </div>
                            <div>
                                <div className="msg-chat-name">
                                    {interlocuteur?.prenom} {interlocuteur?.nom}
                                </div>
                                <div className="msg-chat-role">
                                    {getRoleLabel(interlocuteur?.role)}
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="msg-messages">
                            {loading ? (
                                <div className="msg-loading">Chargement...</div>
                            ) : messages.length === 0 ? (
                                <div className="msg-no-messages">
                                    <p>Commencez la conversation !</p>
                                </div>
                            ) : (
                                messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        className={`msg-bubble-wrap ${msg.expediteur_id === user?.id ? 'mine' : 'theirs'}`}
                                    >
                                        <div className="msg-bubble">
                                            {msg.contenu}
                                        </div>
                                        <div className="msg-time">
                                            {formatDate(msg.created_at)}
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={envoyerMessage} className="msg-input-wrap">
                            <input
                                type="text"
                                value={contenu}
                                onChange={(e) => setContenu(e.target.value)}
                                placeholder="Écrire un message..."
                                className="msg-input"
                                disabled={sending}
                                autoFocus
                            />
                            <button
                                type="submit"
                                className="msg-send-btn"
                                disabled={sending || !contenu.trim()}
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}