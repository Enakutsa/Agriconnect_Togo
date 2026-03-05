import { useState } from "react";
import { useNavigate } from "react-router";
import "../../assets/styles/pages/otp.css";

export default function Otp() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulation de validation OTP
    if (otp.length === 6) {
      navigate("/consommateur"); // redirection après validation
    } else {
      alert("Veuillez entrer un code OTP valide (6 chiffres).");
    }
  };

  return (
    <div className="otp-container">
      <div className="otp-card">
        <div className="otp-header">
          <div className="logo">AC</div>
          <h2>Vérification OTP</h2>
          <p>Entrez le code à 6 chiffres envoyé sur votre téléphone</p>
        </div>

        <form onSubmit={handleSubmit} className="otp-form">
          <div className="form-group">
            <label htmlFor="otp">Code OTP</label>
            <input
              id="otp"
              type="text"
              maxLength={6}
              placeholder="••••••"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-submit">
            Valider
          </button>

          <p className="text-small">
            Vous n’avez pas reçu le code ?{" "}
            <button type="button" className="link">
              Renvoyer
            </button>
          </p>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="link"
            >
              ← Retour à la connexion
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
