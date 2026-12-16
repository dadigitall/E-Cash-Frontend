import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import AuthShell, {
  Alert,
  Field,
  inputClass,
  linkClass,
  primaryBtn,
} from "../components/auth/AuthShell";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [capsLock, setCapsLock] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/login", { email, password });

      login(response.data);
      navigate("/dashboard");
    } catch (err) {
      if (err.response) {
        setError(err.response.data.message || "Identifiants incorrects.");
      } else {
        setError("Impossible de contacter le serveur.");
      }
    } finally {
      setLoading(false);
    }
  }

  // Affiche un avertissement si la touche Verr. Maj est active
  const verifierMaj = (e) => setCapsLock(e.getModifierState?.("CapsLock") ?? false);

  return (
    <AuthShell
      emoji="👋"
      title="Bon retour parmi nous"
      subtitle="Connectez-vous pour gérer vos demandes de dépenses, vos validations et vos caisses."
      footer={
        <Link to="/mot-de-passe/oublie" className={linkClass}>
          🔑 Mot de passe oublié ?
        </Link>
      }
    >
      <p className="mb-4 w-fit rounded-full bg-emerald-100 px-4 py-1 text-sm font-semibold text-emerald-800">
        Bienvenue sur E-Cash
      </p>

      {error && <Alert>{error}</Alert>}

      <form onSubmit={handleLogin} className="space-y-5">
        <Field
          label="Adresse email professionnelle"
          emoji="📧"
          htmlFor="login-email"
          hint="Celle que votre gestionnaire a enregistrée lors de la création de votre compte."
        >
          <div className="relative">
            <Mail
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="prenom.nom@entreprise.com"
              className={`${inputClass} pl-11`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </Field>

        <Field
          label="Mot de passe"
          emoji="🔐"
          htmlFor="login-password"
          hint="Le mot de passe que vous avez défini via le lien reçu par email."
        >
          <div className="relative">
            <Lock
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className={`${inputClass} pl-11 pr-12`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={verifierMaj}
              onKeyDown={verifierMaj}
              onBlur={() => setCapsLock(false)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted transition hover:text-brand"
            >
              <motion.span
                key={showPassword ? "off" : "on"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </motion.span>
            </button>
          </div>
          <AnimatePresence>
            {capsLock && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-amber-700"
              >
                <span aria-hidden>⇪</span> La touche Verr. Maj est activée.
              </motion.p>
            )}
          </AnimatePresence>
        </Field>

        <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
          <button type="submit" disabled={loading} className={`group ${primaryBtn}`}>
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Connexion en cours…
              </>
            ) : (
              <>
                Se connecter
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </motion.div>
      </form>
    </AuthShell>
  );
}
