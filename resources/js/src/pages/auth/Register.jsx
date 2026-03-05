import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import "../../assets/styles/pages/register.css";

export default function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    role: "consommateur",
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    password: "",
    confirmPassword: "",
    localisation: "",
    exploitation: "",
    typeCulture: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulation d'inscription
    navigate(`/${formData.role}`);
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="logo">AC</div>
          <h2>Créer un compte</h2>
          <p>Rejoignez AgriConnect Togo et accédez à la plateforme</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {/* Type de compte */}
          <div className="form-group">
            <label htmlFor="role">Type de compte *</label>
            <select
              id="role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="producteur">Producteur agricole</option>
              <option value="consommateur">Consommateur</option>
              <option value="grossiste">Grossiste</option>
            </select>
          </div>

          {/* Informations personnelles */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nom">Nom *</label>
              <input
                id="nom"
                placeholder="Votre nom"
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="prenom">Prénom *</label>
              <input
                id="prenom"
                placeholder="Votre prénom"
                value={formData.prenom}
                onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                placeholder="exemple@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="telephone">Téléphone *</label>
              <input
                id="telephone"
                type="tel"
                placeholder="+228 90 00 00 00"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Localisation */}
          <div className="form-group">
            <label htmlFor="localisation">Localisation *</label>
            <input
              id="localisation"
              placeholder="Votre marché"
              value={formData.localisation}
              onChange={(e) => setFormData({ ...formData, localisation: e.target.value })}
              required
            />
          </div>

          {/* Champs spécifiques producteur */}
          {formData.role === "producteur" && (
            <>
              <div className="form-group">
                <label htmlFor="exploitation">Nom de l'exploitation *</label>
                <input
                  id="exploitation"
                  placeholder="Ex: Ferme Espoir"
                  value={formData.exploitation}
                  onChange={(e) => setFormData({ ...formData, exploitation: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="typeCulture">Type de culture *</label>
                <textarea
                  id="typeCulture"
                  placeholder="Ex: Maïs, tomates, igname..."
                  value={formData.typeCulture}
                  onChange={(e) => setFormData({ ...formData, typeCulture: e.target.value })}
                  required
                />
              </div>
            </>
          )}

          {/* Mot de passe */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Mot de passe *</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="toggle-password"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmer le mot de passe *</label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-check">
            <input type="checkbox" id="terms" required />
            <label htmlFor="terms">
              J'accepte les conditions générales d'utilisation et la politique de confidentialité
              d'AgriConnect Togo
            </label>
          </div>

          <button type="submit" className="btn-submit">
            Créer mon compte
          </button>

          <p className="text-small">
            Vous avez déjà un compte ?{" "}
            <Link to="/login" className="link">
              Se connecter
            </Link>
          </p>

          <div className="text-center">
            <Link to="/" className="link">
              ← Retour à l'accueil
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
