import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Mail, Send } from "lucide-react";

import api from "../services/api";
import AuthShell, {
  Alert,
  Field,
  inputClass,
  linkClass,
  primaryBtn,
} from "../components/auth/AuthShell";

const ETAPES = [
  ["📧", "Saisissez votre email"],
  ["📬", "Ouvrez le lien reçu"],
  ["🔐", "Choisissez un nouveau mot de passe"],
];

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.post("/mot-de-passe/oublie", { email });

      setMessage(
        response.data?.message ||
          "Un lien de réinitialisation a été envoyé à votre adresse email.",
      );
    } catch (err) {
      console.error("Erreur mot de passe oublié :", err);

      if (err.response) {
        setError(
          err.response.data?.message ||
            "Impossible d'envoyer le lien de réinitialisation.",
        );
      } else {
        setError("Impossible de contacter le serveur.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      emoji="🔑"
      title="Mot de passe oublié ?"
      subtitle="Pas de panique : nous vous envoyons un lien sécurisé pour en choisir un nouveau."
      footer={
        <Link to="/" className={linkClass}>
          ← Retour à la connexion
        </Link>
      }
    >
      {/* Les 3 étapes de la réinitialisation */}
      <motion.ol
        variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
        className="mb-6 grid grid-cols-3 gap-2"
      >
        {ETAPES.map(([e, t], i) => (
          <li
            key={t}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-brand-soft/60 px-2 py-3 text-center"
          >
            <span aria-hidden className="text-xl">
              {e}
            </span>
            <span className="text-[11.5px] font-medium leading-tight text-ink/80">
              <span className="font-bold text-brand">{i + 1}.</span> {t}
            </span>
          </li>
        ))}
      </motion.ol>

      {message && <Alert type="success">{message}</Alert>}
      {error && <Alert>{error}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Adresse email du compte"
          emoji="📧"
          htmlFor="forgot-email"
          hint="Le lien de réinitialisation sera envoyé à cette adresse. Pensez à vérifier vos courriers indésirables."
        >
          <div className="relative">
            <Mail
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              className={`${inputClass} pl-11`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom.nom@entreprise.com"
              required
            />
          </div>
        </Field>

        <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
          <button type="submit" disabled={loading} className={`group ${primaryBtn}`}>
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Envoi en cours…
              </>
            ) : (
              <>
                <Send size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                Recevoir le lien
              </>
            )}
          </button>
        </motion.div>
      </form>
    </AuthShell>
  );
}
