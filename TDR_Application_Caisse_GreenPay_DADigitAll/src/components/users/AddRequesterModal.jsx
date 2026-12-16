import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2, Mail, User, UserPlus, X } from "lucide-react";

import api from "../../services/api";
import { CompanyLogo } from "../ui/DashboardKit";
import PosteSelect from "../ui/PosteSelect";
import { Field, inputClass } from "../auth/AuthShell";
import { ghostBtnClass, primaryBtnClass } from "../ui/styles";
import { Callout, EmojiBadge } from "../ui/Kit";
import { companyFromName } from "../../theme/companies";

const CREATE_USER_ENDPOINT = "/users";
const POSTES_ENDPOINT = "/postes";

const ENTREPRISES_PAR_DEFAUT = [
  { id: 1, nom: "GreenPay" },
  { id: 2, nom: "DA Digit All" },
];

// Repli si /postes échoue (ids et slugs identiques à la base)
const POSTES_PAR_DEFAUT = [
  { id: 1, nom: "Assistante de direction", slug: "assistante-direction" },
  { id: 2, nom: "Commercial", slug: "commercial" },
  { id: 4, nom: "Comptable", slug: "comptable" },
  { id: 7, nom: "Directeur Général", slug: "directeur-général" },
  { id: 5, nom: "Développeur frontend", slug: "dev-frontend" },
  { id: 6, nom: "Développeur fullstack", slug: "dev-backend" },
  { id: 3, nom: "Technicien", slug: "technicien" },
  { id: 8, nom: "Autre", slug: "autre" },
];

const INDICATIFS = [
  { code: "229", pays: "BJ", drapeau: "🇧🇯" },
  { code: "228", pays: "TG", drapeau: "🇹🇬" },
  { code: "225", pays: "CI", drapeau: "🇨🇮" },
  { code: "221", pays: "SN", drapeau: "🇸🇳" },
  { code: "226", pays: "BF", drapeau: "🇧🇫" },
  { code: "227", pays: "NE", drapeau: "🇳🇪" },
  { code: "223", pays: "ML", drapeau: "🇲🇱" },
  { code: "234", pays: "NG", drapeau: "🇳🇬" },
  { code: "33", pays: "FR", drapeau: "🇫🇷" },
];

const FORM_VIDE = {
  name: "",
  email: "",
  indicatif: "229",
  telephone: "",
  entreprise_id: "",
  poste_id: "",
  poste_autre: "",
};

const toList = (data) => (Array.isArray(data) ? data : (data?.data ?? []));

export default function AddRequesterModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState(FORM_VIDE);
  const [errors, setErrors] = useState({});
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);
  const [cree, setCree] = useState(null);

  const [entreprises, setEntreprises] = useState(ENTREPRISES_PAR_DEFAUT);
  const [postes, setPostes] = useState(POSTES_PAR_DEFAUT);

  // Réinitialisation et chargement des listes à chaque ouverture
  useEffect(() => {
    if (!isOpen) return;

    setForm(FORM_VIDE);
    setErrors({});
    setErreur("");
    setCree(null);

    let annule = false;

    (async () => {
      const [ent, pos] = await Promise.allSettled([
        api.get("/entreprises"),
        api.get(POSTES_ENDPOINT),
      ]);
      if (annule) return;

      if (ent.status === "fulfilled") {
        const liste = toList(ent.value.data);
        if (liste.length) setEntreprises(liste);
      }
      if (pos.status === "fulfilled") {
        const liste = toList(pos.value.data);
        if (liste.length) setPostes(liste);
      }
    })();

    return () => {
      annule = true;
    };
  }, [isOpen]);

  // Verrouille le défilement de la page et ferme avec Échap
  useEffect(() => {
    if (!isOpen) return;

    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = precedent;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  function setChamp(nom, valeur) {
    setForm((f) => ({ ...f, [nom]: valeur }));
    setErrors((er) => ({ ...er, [nom]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur("");

    const chiffres = form.telephone.replace(/\D/g, "");
    const posteChoisi = postes.find(
      (p) => String(p.id) === String(form.poste_id),
    );
    const estAutre = posteChoisi?.slug === "autre";
    const nouvelles = {};

    if (!form.name.trim()) nouvelles.name = "Indiquez le nom complet.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      nouvelles.email = "Adresse email invalide.";
    if (chiffres.length < 8)
      nouvelles.telephone_whatsapp = "Numéro WhatsApp invalide.";
    if (!form.entreprise_id)
      nouvelles.entreprise_id = "Choisissez une entreprise.";
    if (!form.poste_id) nouvelles.poste_id = "Choisissez un poste.";
    if (estAutre && !form.poste_autre.trim())
      nouvelles.poste_autre = "Précisez le poste.";

    setErrors(nouvelles);
    if (Object.keys(nouvelles).length > 0) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      telephone_whatsapp: `+${form.indicatif}${chiffres}`,
      entreprise_id: form.entreprise_id,
      poste_id: form.poste_id,
      // Le rôle n'est jamais envoyé : le serveur le déduit du poste
      ...(estAutre ? { poste_autre: form.poste_autre.trim() } : {}),
    };

    setLoading(true);
    try {
      await api.post(CREATE_USER_ENDPOINT, payload);
      setCree({ nom: payload.name, email: payload.email });
      onSuccess?.();
    } catch (err) {
      console.error("Erreur création utilisateur :", err);

      if (err.response?.status === 422 && err.response.data?.errors) {
        setErrors(err.response.data.errors);
        setErreur("Certaines informations sont invalides.");
      } else {
        setErreur(
          err.response?.data?.message || "Impossible de créer l'utilisateur.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  // Les erreurs Laravel sont des tableaux : on prend le premier message
  const msg = (v) => (Array.isArray(v) ? v[0] : v);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-user-title"
      translate="no"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] bg-surface text-ink shadow-[0_40px_80px_-30px_rgba(10,20,40,0.55)]"
      >
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1.5 animate-gradient bg-linear-to-r from-brand via-accent to-brand bg-[length:200%_100%]"
        />
        {/* En-tête */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-5 pt-6 sm:px-7">
          <div className="flex items-start gap-4">
            <EmojiBadge emoji="🧑‍💼" size="md" />
            <div>
              <h2
                id="add-user-title"
                className="font-display text-xl font-bold tracking-tight sm:text-2xl"
              >
                Ajouter un utilisateur
              </h2>
              <p className="mt-1 text-sm text-muted">
                📨 L'employé recevra un email pour choisir son mot de passe et
                activer son compte.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:rotate-90 hover:bg-brand-soft hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        {cree ? (
          /* ---------- Succès ---------- */
          <div className="flex flex-col items-center px-4 py-10 text-center sm:px-6">
            <div className="relative">
              {["🎉", "✨", "🎊", "⭐"].map((e, i) => (
                <motion.span
                  key={e}
                  aria-hidden
                  className="absolute left-1/2 top-1/2 text-2xl"
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                  animate={{
                    x: [0, (i % 2 ? 1 : -1) * (40 + i * 12)],
                    y: [0, -50 + i * 18],
                    opacity: [0, 1, 0],
                    scale: [0.4, 1.2, 0.8],
                  }}
                  transition={{ duration: 1.3, delay: 0.15 + i * 0.08 }}
                >
                  {e}
                </motion.span>
              ))}
              <motion.span
                initial={{ scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 14 }}
                className="relative grid size-20 place-items-center rounded-[1.6rem] bg-linear-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_18px_30px_-14px_rgba(16,185,129,0.7)]"
              >
                <Check size={38} strokeWidth={3} />
              </motion.span>
            </div>

            <h3 className="mt-6 font-display text-2xl font-bold">Utilisateur créé 🎉</h3>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {`${cree.nom} va recevoir un email à ${cree.email} pour définir son mot de passe.`}
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <button
                type="button"
                className={ghostBtnClass}
                onClick={() => {
                  setForm(FORM_VIDE);
                  setCree(null);
                }}
              >
                <UserPlus size={17} /> Ajouter un autre
              </button>
              <button
                type="button"
                className={primaryBtnClass}
                onClick={onClose}
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          /* ---------- Formulaire ---------- */
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-7">
              {erreur && <Callout tone="danger">{erreur}</Callout>}

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Nom complet"
                  emoji="🪪"
                  required
                  hint="Prénom et nom, tels qu'ils apparaîtront dans les demandes."
                  error={msg(errors.name)}
                >
                  <div className="relative">
                    <User
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      value={form.name}
                      onChange={(e) => setChamp("name", e.target.value)}
                      placeholder="Ex : Awa Koné"
                      autoComplete="off"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </Field>

                <Field
                  label="Email professionnel"
                  emoji="📧"
                  required
                  hint="Le lien d'activation du compte sera envoyé ici."
                  error={msg(errors.email)}
                >
                  <div className="relative">
                    <Mail
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setChamp("email", e.target.value)}
                      placeholder="awa.kone@entreprise.com"
                      autoComplete="off"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </Field>
              </div>

              <Field
                label="Téléphone WhatsApp"
                emoji="💬"
                required
                hint="L'employé y recevra les notifications de ses demandes (acceptation, refus…). Choisissez le pays puis saisissez le numéro."
                error={msg(errors.telephone_whatsapp)}
              >
                <div className="flex rounded-2xl border-[1.5px] border-line bg-surface transition focus-within:border-brand focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--brand)_14%,transparent)]">
                  <select
                    aria-label="Indicatif du pays"
                    value={form.indicatif}
                    onChange={(e) => setChamp("indicatif", e.target.value)}
                    className="rounded-l-2xl border-r border-line bg-canvas py-3 pl-3 pr-2 text-sm font-semibold text-ink outline-none"
                  >
                    {INDICATIFS.map((i) => (
                      <option key={i.code} value={i.code}>
                        {`${i.drapeau} ${i.pays} +${i.code}`}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={form.telephone}
                    onChange={(e) => setChamp("telephone", e.target.value)}
                    placeholder="01 97 00 00 00"
                    className="min-w-0 flex-1 rounded-r-2xl bg-transparent px-4 py-3 text-ink outline-none placeholder:text-muted/55"
                  />
                </div>
              </Field>

              <Field
                label="Entreprise"
                emoji="🏢"
                required
                hint="La caisse de cette entreprise financera les demandes de l'employé."
                error={msg(errors.entreprise_id)}
              >
                <div
                  role="radiogroup"
                  aria-label="Entreprise"
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {entreprises.map((ent) => {
                    const key = companyFromName(ent.nom);
                    const selected =
                      String(ent.id) === String(form.entreprise_id);

                    return (
                      <button
                        key={ent.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-company={key ?? undefined}
                        onClick={() => setChamp("entreprise_id", ent.id)}
                        className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
                          selected
                            ? "border-brand bg-brand-soft shadow-[0_12px_24px_-16px_var(--glow)]"
                            : "border-line bg-surface hover:-translate-y-0.5 hover:border-brand/40"
                        }`}
                      >
                        {key ? (
                          <CompanyLogo companyKey={key} size={40} />
                        ) : (
                          <span className="size-10 rounded-xl bg-brand-soft" />
                        )}
                        <span className="font-semibold text-ink">
                          {ent.nom}
                        </span>
                        {selected && (
                          <Check size={18} className="ml-auto text-brand" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </Field>

              <PosteSelect
                postes={postes}
                posteId={form.poste_id}
                posteAutre={form.poste_autre}
                onChange={(valeurs) => {
                  setForm((f) => ({ ...f, ...valeurs }));
                  setErrors((er) => ({
                    ...er,
                    poste_id: undefined,
                    poste_autre: undefined,
                  }));
                }}
                error={msg(errors.poste_id)}
                errorAutre={msg(errors.poste_autre)}
              />
            </div>

            {/* Pied : toujours visible */}
            <div className="flex flex-col-reverse gap-3 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
              <p className="mr-auto hidden text-xs text-muted sm:block">
                🔐 Le rôle est déduit automatiquement du poste.
              </p>
              <button type="button" onClick={onClose} className={ghostBtnClass}>
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className={primaryBtnClass}
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" /> Création…
                  </>
                ) : (
                  <>
                    <UserPlus size={17} /> Créer l'utilisateur
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
