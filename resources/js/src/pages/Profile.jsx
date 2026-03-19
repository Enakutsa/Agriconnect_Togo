import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, MapPin, Building, Edit2, LogOut, Lock } from 'lucide-react';
import authService from '../services/auth.service';
import { useAuth } from '../hooks/useAuth';
import '../assets/styles/pages/profile.css';

// ✅ Regex téléphone : 8 à 12 chiffres
const PHONE_REGEX = /^\+?[0-9]{8,12}$/;

export default function Profile() {
    const { user, login, logout } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('personal');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);

    const [profileData, setProfileData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        localisation: '',
        exploitation: '',
        type_culture: '',
    });

    const [passwordData, setPasswordData] = useState({
        mot_de_passe_actuel: '',
        nouveau_mot_de_passe: '',
        confirmation: '',
    });

    const [pwdLoading, setPwdLoading] = useState(false);
    const [pwdSuccess, setPwdSuccess] = useState('');
    const [pwdError, setPwdError] = useState('');

    useEffect(() => {
        if (user) {
            setProfileData({
                nom:          user.nom          || '',
                prenom:       user.prenom        || '',
                email:        user.email         || '',
                telephone:    user.telephone     || '',
                localisation: user.localisation  || '',
                exploitation: user.exploitation  || '',
                type_culture: user.type_culture  || '',
            });
        }
    }, [user]);

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        setError('');
        setSuccess('');

        // ✅ Validation téléphone
        if (profileData.telephone) {
            const phoneClean = profileData.telephone.replace(/\s/g, '');
            if (!PHONE_REGEX.test(phoneClean)) {
                setError('Le numéro de téléphone doit contenir entre 8 et 12 chiffres.');
                return;
            }
        }

        setLoading(true);
        try {
            const res = await authService.updateProfil(profileData);
            // Mettre à jour le user dans le contexte
            login(res.data, localStorage.getItem('token'));
            setSuccess('✅ Profil mis à jour avec succès !');
            setIsEditing(false);
        } catch (err) {
            const msg = err.response?.data?.message
                || Object.values(err.response?.data?.errors || {}).flat().join(' ')
                || 'Erreur lors de la mise à jour.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPwdError('');
        setPwdSuccess('');

        if (passwordData.nouveau_mot_de_passe !== passwordData.confirmation) {
            setPwdError('Les mots de passe ne correspondent pas.');
            return;
        }

        setPwdLoading(true);
        try {
            await authService.updatePassword({
                mot_de_passe_actuel:  passwordData.mot_de_passe_actuel,
                nouveau_mot_de_passe: passwordData.nouveau_mot_de_passe,
            });
            setPwdSuccess('✅ Mot de passe modifié avec succès !');
            setPasswordData({ mot_de_passe_actuel: '', nouveau_mot_de_passe: '', confirmation: '' });
        } catch (err) {
            setPwdError(err.response?.data?.message || 'Erreur lors du changement de mot de passe.');
        } finally {
            setPwdLoading(false);
        }
    };

    const handleLogout = async () => {
        try { await authService.logout(); } catch {}
        logout();
        navigate('/login');
    };

    const getDashboardLink = () => {
        if (user?.role === 'producteur')  return '/producteur';
        if (user?.role === 'grossiste')   return '/grossiste';
        return '/consommateur';
    };

    const initiales = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase();

    const roleLabel = {
        producteur:   'Producteur agricole',
        consommateur: 'Consommateur',
        grossiste:    'Grossiste',
    }[user?.role] || 'Utilisateur';

    return (
        <div className="profil-layout">

            {/* HEADER */}
            <header className="profil-header">
                <div className="profil-header-inner">
                    <Link to="/" className="profil-logo">
                        <div className="profil-logo-box">AC</div>
                        <div>
                            <p className="profil-logo-title">AgriConnect</p>
                            <p className="profil-logo-sub">Togo</p>
                        </div>
                    </Link>

                    <nav className="profil-nav">
                        <Link to={getDashboardLink()} className="profil-nav-link">Tableau de bord</Link>
                        <Link to="/profil" className="profil-nav-link active">Mon profil</Link>
                    </nav>

                    <div className="profil-header-actions">
                        <span className="profil-user-name">
                            {user?.role === 'producteur' ? '👨‍🌾' : '👤'} {user?.prenom} {user?.nom}
                        </span>
                        <button onClick={handleLogout} className="profil-logout-btn">
                            <LogOut size={15} /> Déconnexion
                        </button>
                    </div>

                    <button className="profil-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </div>

                {menuOpen && (
                    <div className="profil-mobile-menu">
                        <Link to={getDashboardLink()}>Tableau de bord</Link>
                        <Link to="/profil">Mon profil</Link>
                        <button onClick={handleLogout}>Déconnexion</button>
                    </div>
                )}
            </header>

            <main className="profil-main">

                {/* BREADCRUMB */}
                <div className="profil-breadcrumb">
                    <Link to={getDashboardLink()} className="profil-back-link">
                        <ArrowLeft size={16} /> Retour au tableau de bord
                    </Link>
                </div>

                <div className="profil-grid">

                    {/* SIDEBAR */}
                    <div className="profil-sidebar">

                        {/* AVATAR */}
                        <div className="profil-avatar-card">
                            <div className="profil-avatar">{initiales}</div>
                            <h2 className="profil-name">{user?.prenom} {user?.nom}</h2>
                            <p className="profil-role">{roleLabel}</p>
                            <span className={`profil-statut ${user?.statut === 'actif' ? 'actif' : 'attente'}`}>
                                {user?.statut === 'actif' ? '✓ Compte actif' : '⏳ En attente de validation'}
                            </span>
                        </div>

                        {/* INFOS RAPIDES */}
                        <div className="profil-info-card">
                            <h3>Informations</h3>
                            <div className="profil-info-list">
                                <div className="profil-info-item">
                                    <Mail size={15} color="#9ca3af" />
                                    <span>{user?.email}</span>
                                </div>
                                {user?.telephone && (
                                    <div className="profil-info-item">
                                        <Phone size={15} color="#9ca3af" />
                                        <span>{user.telephone}</span>
                                    </div>
                                )}
                                {user?.localisation && (
                                    <div className="profil-info-item">
                                        <MapPin size={15} color="#9ca3af" />
                                        <span>{user.localisation}</span>
                                    </div>
                                )}
                                {user?.exploitation && (
                                    <div className="profil-info-item">
                                        <Building size={15} color="#9ca3af" />
                                        <span>{user.exploitation}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CONTENU PRINCIPAL */}
                    <div className="profil-content">

                        {/* MESSAGES */}
                        {success && <div className="profil-alert-success">{success}</div>}
                        {error   && <div className="profil-alert-error">⚠️ {error}</div>}

                        {/* CARD PROFIL */}
                        <div className="profil-card">
                            <div className="profil-card-header">
                                <h2>Informations du profil</h2>
                                {!isEditing && (
                                    <button onClick={() => setIsEditing(true)} className="profil-btn-edit">
                                        <Edit2 size={15} /> Modifier
                                    </button>
                                )}
                            </div>

                            {/* TABS */}
                            <div className="profil-tabs">
                                <button
                                    className={`profil-tab ${activeTab === 'personal' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('personal')}
                                >
                                    Informations personnelles
                                </button>
                                {user?.role === 'producteur' && (
                                    <button
                                        className={`profil-tab ${activeTab === 'professional' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('professional')}
                                    >
                                        Informations professionnelles
                                    </button>
                                )}
                            </div>

                            <div className="profil-card-body">
                                {activeTab === 'personal' && (
                                    <div className="profil-form">
                                        <div className="profil-row-2">
                                            <div className="profil-form-group">
                                                <label>Nom</label>
                                                <div className="profil-input-wrap">
                                                    <User size={15} className="profil-input-icon" />
                                                    <input
                                                        name="nom"
                                                        value={profileData.nom}
                                                        onChange={handleChange}
                                                        disabled={!isEditing}
                                                        placeholder="Votre nom"
                                                    />
                                                </div>
                                            </div>
                                            <div className="profil-form-group">
                                                <label>Prénom</label>
                                                <div className="profil-input-wrap">
                                                    <User size={15} className="profil-input-icon" />
                                                    <input
                                                        name="prenom"
                                                        value={profileData.prenom}
                                                        onChange={handleChange}
                                                        disabled={!isEditing}
                                                        placeholder="Votre prénom"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="profil-form-group">
                                            <label>Adresse email</label>
                                            <div className="profil-input-wrap">
                                                <Mail size={15} className="profil-input-icon" />
                                                <input
                                                    name="email"
                                                    type="email"
                                                    value={profileData.email}
                                                    onChange={handleChange}
                                                    disabled={!isEditing}
                                                    placeholder="votre@email.com"
                                                />
                                            </div>
                                        </div>

                                        <div className="profil-form-group">
                                            <label>Téléphone</label>
                                            <div className="profil-input-wrap">
                                                <Phone size={15} className="profil-input-icon" />
                                                <input
                                                    name="telephone"
                                                    value={profileData.telephone}
                                                    onChange={handleChange}
                                                    disabled={!isEditing}
                                                    placeholder="+228 00 00 00 00"
                                                />
                                            </div>
                                            {isEditing && profileData.telephone && !PHONE_REGEX.test(profileData.telephone.replace(/\s/g, '')) && (
                                                <small style={{color:'#dc2626', fontSize:'12px'}}>
                                                    8 à 12 chiffres requis (ex: 90000000)
                                                </small>
                                            )}
                                        </div>

                                        <div className="profil-form-group">
                                            <label>Localisation</label>
                                            <div className="profil-input-wrap">
                                                <MapPin size={15} className="profil-input-icon" />
                                                <input
                                                    name="localisation"
                                                    value={profileData.localisation}
                                                    onChange={handleChange}
                                                    disabled={!isEditing}
                                                    placeholder="Ex: Lomé, Maritime"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'professional' && user?.role === 'producteur' && (
                                    <div className="profil-form">
                                        <div className="profil-form-group">
                                            <label>Nom de l'exploitation</label>
                                            <div className="profil-input-wrap">
                                                <Building size={15} className="profil-input-icon" />
                                                <input
                                                    name="exploitation"
                                                    value={profileData.exploitation}
                                                    onChange={handleChange}
                                                    disabled={!isEditing}
                                                    placeholder="Nom de votre ferme ou exploitation"
                                                />
                                            </div>
                                        </div>

                                        <div className="profil-form-group">
                                            <label>Types de cultures</label>
                                            <textarea
                                                name="type_culture"
                                                value={profileData.type_culture}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                rows={4}
                                                placeholder="Ex: Maïs, Tomates, Igname..."
                                                className="profil-textarea"
                                            />
                                        </div>
                                    </div>
                                )}

                                {isEditing && (
                                    <div className="profil-actions">
                                        <button
                                            onClick={() => { setIsEditing(false); setError(''); }}
                                            className="profil-btn-annuler"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            disabled={loading}
                                            className="profil-btn-sauvegarder"
                                        >
                                            {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* CARD MOT DE PASSE */}
                        <div className="profil-card">
                            <div className="profil-card-header">
                                <h2>Changer le mot de passe</h2>
                                <Lock size={18} color="#6b7280" />
                            </div>
                            <div className="profil-card-body">

                                {pwdSuccess && <div className="profil-alert-success">{pwdSuccess}</div>}
                                {pwdError   && <div className="profil-alert-error">⚠️ {pwdError}</div>}

                                <form onSubmit={handlePasswordChange} className="profil-form">
                                    <div className="profil-form-group">
                                        <label>Mot de passe actuel</label>
                                        <input
                                            type="password"
                                            value={passwordData.mot_de_passe_actuel}
                                            onChange={e => setPasswordData({ ...passwordData, mot_de_passe_actuel: e.target.value })}
                                            placeholder="••••••••"
                                            required
                                            className="profil-input-plain"
                                        />
                                    </div>
                                    <div className="profil-row-2">
                                        <div className="profil-form-group">
                                            <label>Nouveau mot de passe</label>
                                            <input
                                                type="password"
                                                value={passwordData.nouveau_mot_de_passe}
                                                onChange={e => setPasswordData({ ...passwordData, nouveau_mot_de_passe: e.target.value })}
                                                placeholder="••••••••"
                                                required
                                                className="profil-input-plain"
                                            />
                                        </div>
                                        <div className="profil-form-group">
                                            <label>Confirmer le nouveau mot de passe</label>
                                            <input
                                                type="password"
                                                value={passwordData.confirmation}
                                                onChange={e => setPasswordData({ ...passwordData, confirmation: e.target.value })}
                                                placeholder="••••••••"
                                                required
                                                className="profil-input-plain"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={pwdLoading}
                                        className="profil-btn-sauvegarder"
                                        style={{width:'auto', alignSelf:'flex-start'}}
                                    >
                                        {pwdLoading ? 'Modification...' : 'Modifier le mot de passe'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}