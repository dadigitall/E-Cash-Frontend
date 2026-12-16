import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, X } from "lucide-react";

import api from "../services/api";
import AuthShell, {
  Alert,
  Field,
  inputClass,
  linkClass,
  primaryBtn,
} from "../components/auth/AuthShell";

/* Critères affichés pour aider à choisir un mot de passe (indicatif) */
const CRITERES = [
  { label: "6 caractères minimum", test: (p) => p.length >= 6 },
  { label: "Une majuscule", test: (p) => /[A-Z]/.test(p) },
  { label: "Un chiffre", test: (p) => /\d/.test(p) },
  { label: "Un symbole (!, @, #…)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const NIVEAUX = [
  { label: "Trop court", emoji: "🥚", color: "bg-rose-500" },
  { label: "Faible", emoji: "🐣", color: "bg-orange-500" },
  { label: "Correct", emoji: "🐥", color: "bg-amber-400" },
  { label: "Solide", emoji: "🦅", color: "bg-emerald-500" },
  { label: "Excellent", emoji: "🛡️", color: "bg-emerald-600" },
];

function Jauge({ password }) {
  const score = password ? CRITERES.filter((c) => c.test(password)).length : 0;
  const niveau = NIVEAUX[password.length < 6 ? 0 : score];

  return (
    <div className="mt-3 space-y-2.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <motion.span
                className={`block h-full rounded-full ${niveau.color}`}
                initial={false}
                animate={{ width: password && i < Math.max(1, score) ? "100%" : "0%" }}
                transition={{ duration: 0.35 }}
              />
            </span>
          ))}
        </div>
        {password && (
          <span className="flex items-center gap-1 text-xs font-semibold text-ink">
            <span aria-hidden>{niveau.emoji}</span>
            {niveau.label}
          </span>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
        {CRITERES.map((c) => {
          const ok = c.test(password);
          return (
            <li
              key={c.label}
              className={`flex items-center gap-1.5 text-[12.5px] transition-colors ${ok ? "text-emerald-700" : "text-muted"}`}
            >
              <span
                className={`grid size-4 place-items-center rounded-full transition ${ok ? "bg-emerald-500 text-white" : "bg-line text-transparent"}`}
              >
                <Check size={11} strokeWidth={3.5} />
              </span>
              {c.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function DefinePasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  // activation par défaut si aucun mode n'est fourni
  const mode = searchParams.get("mode") || "activation";
  const isReset = mode === "reset";

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [voir, setVoir] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!token || !email) {
      setError("Le lien de définition du mot de passe est invalide.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/mot-de-passe/reinitialiser", {
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      setMessage(
        response.data?.message ||
          (isReset
            ? "Votre mot de passe a été réinitialisé avec succès."
            : "Votre mot de passe a été défini avec succès."),
      );

      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (err) {
      console.error("Erreur définition mot de passe :", err);

      if (err.response) {
        const errors = err.response.data?.errors;

        if (errors) {
          const firstError = Object.values(errors).flat()[0];
          setError(firstError || "Impossible de définir le mot de passe.");
        } else {
          setError(err.response.data?.message || "Token invalide ou expiré.");
        }
      } else {
        setError("Impossible de contacter le serveur.");
      }
    } finally {
      setLoading(false);
    }
  }

  const confirmeOk = passwordConfirmation.length > 0 && password === passwordConfirmation;
  const confirmeKo = passwordConfirmation.length > 0 && password !== passwordConfirmation;

  return (
    <AuthShell
      emoji={isReset ? "🔐" : "🎉"}
      title={isReset ? "Nouveau mot de passe" : "Bienvenue sur E-Cash"}
      subtitle={
        isReset
          ? "Choisissez un nouveau mot de passe pour sécuriser votre compte."
          : "Dernière étape : choisissez votre mot de passe pour activer votre compte et accéder à votre caisse."
      }
      footer={
        <Link to="/" className={linkClass}>
          ← Retour à la connexion
        </Link>
      }
    >
      {message && (
        <Alert type="success">
          {message} <span className="opacity-80">Redirection vers la connexion…</span>
        </Alert>
      )}
      {error && <Alert>{error}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Compte concerné"
          emoji="📧"
          hint="Adresse liée au lien reçu par email. Elle ne peut pas être modifiée ici."
        >
          <div className="relative">
            <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input type="email" value={email || ""} disabled className={`${inputClass} pl-11`} />
          </div>
        </Field>

        <Field
          label="Nouveau mot de passe"
          emoji="🔑"
          htmlFor="new-password"
          hint="Au moins 6 caractères. Mélangez majuscules, chiffres et symboles pour plus de sécurité."
          aside={
            <button
              type="button"
              onClick={() => setVoir((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {voir ? <EyeOff size={14} /> : <Eye size={14} />}
              {voir ? "Masquer" : "Afficher"}
            </button>
          }
        >
          <div className="relative">
            <Lock size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="new-password"
              type={voir ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pl-11`}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          <Jauge password={password} />
        </Field>

        <Field
          label="Confirmer le mot de passe"
          emoji="🔁"
          htmlFor="confirm-password"
          hint="Saisissez exactement le même mot de passe une seconde fois."
        >
          <div className="relative">
            <ShieldCheck size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="confirm-password"
              type={voir ? "text" : "password"}
              autoComplete="new-password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              className={`${inputClass} pl-11 pr-11 ${confirmeKo ? "border-rose-300" : confirmeOk ? "border-emerald-400" : ""}`}
              placeholder="••••••••"
              required
              minLength={6}
            />
            {(confirmeOk || confirmeKo) && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={`absolute right-3.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-white ${confirmeOk ? "bg-emerald-500" : "bg-rose-500"}`}
              >
                {confirmeOk ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}
              </motion.span>
            )}
          </div>
          {confirmeKo && (
            <p className="mt-1.5 text-[13px] font-medium text-rose-600">
              Les deux saisies sont différentes.
            </p>
          )}
        </Field>

        <motion.div variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Enregistrement…
              </>
            ) : isReset ? (
              "🔐 Réinitialiser mon mot de passe"
            ) : (
              "🚀 Activer mon compte"
            )}
          </button>
        </motion.div>
      </form>
    </AuthShell>
  );
}
