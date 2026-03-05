import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import "../../assets/styles/pages/login.css";

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "consommateur",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulation de connexion
    navigate(`/${formData.role}`);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">AC</div>
          <h2>Connexion</h2>
          <p>Connectez-vous à votre compte AgriConnect Togo</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Adresse email</label>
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
            <label htmlFor="password">Mot de passe</label>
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
            <label htmlFor="role">Je suis</label>
            <select
              id="role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="producteur">Producteur</option>
              <option value="consommateur">Consommateur</option>
              <option value="grossiste">Grossiste</option>
           
            </select>
          </div>

          <div className="form-check">
            <input type="checkbox" id="remember" />
            <label htmlFor="remember">Se souvenir de moi</label>
          </div>

          <button type="submit" className="btn-submit">
            Se connecter
          </button>

          <p className="text-small">
            Pas encore de compte ?{" "}
            <Link to="/register" className="link">
              S'inscrire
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
