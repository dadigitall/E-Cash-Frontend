import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2, Send, X } from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { CompanyLogo, fcfa } from "../ui/DashboardKit";
import { Callout, EmojiBadge } from "../ui/Kit";
import { Field } from "../ui/Field";
import { ghostBtnClass, inputClass, primaryBtnClass } from "../ui/styles";
import { companyFromName, normaliser } from "../../theme/companies";

/* Motifs fréquents : un clic remplit le champ */
const SUGGESTIONS = [
  ["⛽", "Carburant"],
  ["🚕", "Transport"],
  ["🍽️", "Repas d'affaires"],
  ["🖨️", "Fournitures de bureau"],
  ["📦", "Livraison"],
  ["🛠️", "Réparation / maintenance"],
  ["📱", "Crédit de communication"],
];

const MOTIF_MAX = 255;

export default function NewRequestForm({ entreprisesEnCours = [], onClose, onAddRequest }) {
  const [motif, setMotif] = useState("");
  const [montantEstime, setMontantEstime] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const { auth } = useAuth();

  // La secrétaire tient les deux caisses : elle choisit l'entreprise de chaque demande
  const choixEntreprise = normaliser(auth?.role ?? auth?.user?.role) === "gestionnaire";
  const [entreprises, setEntreprises] = useState([]);
  const [entrepriseId, setEntrepriseId] = useState("");
  const [erreurEntreprise, setErreurEntreprise] = useState("");

  useEffect(() => {
    if (!choixEntreprise) return;
    api
      .get("/entreprises")
      .then((res) => setEntreprises(res.data))
      .catch(() => setErreurEntreprise("Impossible de charger les entreprises. Fermez le formulaire puis réessayez."));
  }, [choixEntreprise]);

  const nomEntreprise = auth?.user?.entreprise?.nom ?? "";
  const cleEntreprise = companyFromName(nomEntreprise);

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur("");
    if (choixEntreprise && !entrepriseId) {
      setErreurEntreprise("Choisissez l'entreprise de cette demande.");
      return;
    }
    setEnvoi(true);

    try {
      const response = await api.post("/demandes", {
        motif,
        montant_estime: montantEstime,
        ...(choixEntreprise && { entreprise_id: entrepriseId }),
      });

      onAddRequest(response.data);
    } catch (error) {
      console.error(error);
      setErreur(
        error.response?.data?.message ||
          "La demande n'a pas pu être envoyée. Vérifiez les champs puis réessayez.",
      );
    } finally {
      setEnvoi(false);
    }
  }

  const montant = Number(montantEstime) || 0;

  return (
    <section className="card relative overflow-hidden">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1.5 animate-gradient bg-linear-to-r from-brand via-accent to-brand bg-[length:200%_100%]"
      />

      <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-5 pt-6 sm:px-7">
        <div className="flex items-start gap-4">
          <EmojiBadge emoji="📝" size="md" />
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Nouvelle demande de fonds</h2>
            <p className="mt-1 text-sm text-muted">
              {choixEntreprise
                ? "Choisissez l'entreprise concernée, puis traitez la demande depuis le tableau de bord."
                : "Décrivez votre besoin : le gestionnaire reçoit la demande immédiatement et vous répond ici."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le formulaire"
          className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:rotate-90 hover:bg-brand-soft hover:text-ink"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 px-5 py-6 sm:px-7">
        {erreur && <Callout tone="danger">{erreur}</Callout>}

        <Field
          label="Motif de la dépense"
          emoji="🎯"
          htmlFor="motif"
          required
          hint="À quoi servira l'argent ? Soyez précis : cela accélère la validation (ex. « Carburant tournée clients Cotonou »)."
          aside={
            <span className={`num text-xs ${motif.length > MOTIF_MAX - 20 ? "text-amber-600" : "text-muted"}`}>
              {motif.length}/{MOTIF_MAX}
            </span>
          }
        >
          <input
            id="motif"
            className={inputClass}
            value={motif}
            maxLength={MOTIF_MAX}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Ex : Carburant pour la tournée des clients"
            required
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="self-center text-xs font-medium text-muted">Idées :</span>
            {SUGGESTIONS.map(([e, texte]) => (
              <motion.button
                key={texte}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setMotif(texte)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  motif === texte
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-surface text-ink hover:border-brand/40 hover:bg-brand-soft"
                }`}
              >
                <span aria-hidden>{e}</span>
                {texte}
              </motion.button>
            ))}
          </div>
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field
            label="Montant estimé"
            emoji="💵"
            htmlFor="montant"
            required
            hint="Votre meilleure estimation en FCFA. Le montant réel sera demandé avec le justificatif."
          >
            <div className="relative">
              <input
                id="montant"
                type="number"
                inputMode="numeric"
                min="1"
                className={`${inputClass} num pr-20 text-lg font-semibold`}
                value={montantEstime}
                onChange={(e) => setMontantEstime(e.target.value)}
                placeholder="25000"
                required
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-deep">
                FCFA
              </span>
            </div>
            {montant > 0 && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 text-sm text-muted"
              >
                Soit <strong className="num text-ink">{fcfa(montant)} FCFA</strong>
                {montant >= 100000 && <span> · 💡 montant élevé : détaillez bien le motif</span>}
              </motion.p>
            )}
          </Field>

          {choixEntreprise ? (
          <Field
            label="Entreprise"
            emoji="🏢"
            required
            hint="Pour quelle entreprise est cette dépense ? Sa caisse sera utilisée. Une demande en cours à la fois par entreprise."
            error={erreurEntreprise}
          >
            <div role="radiogroup" aria-label="Entreprise" className="grid gap-3">
              {entreprises.map((ent) => {
                const cle = companyFromName(ent.nom);
                const choisie = String(ent.id) === String(entrepriseId);
                const occupee = entreprisesEnCours.some((id) => String(id) === String(ent.id));
                return (
                  <button
                    key={ent.id}
                    type="button"
                    role="radio"
                    aria-checked={choisie}
                    disabled={occupee}
                    data-company={cle ?? undefined}
                    onClick={() => {
                      setEntrepriseId(ent.id);
                      setErreurEntreprise("");
                    }}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left transition active:scale-[0.98] ${
                      choisie ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-brand/40"
                    } disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60 disabled:hover:border-line`}
                  >
                    {cle ? <CompanyLogo companyKey={cle} size={34} /> : <span aria-hidden className="text-xl">🏢</span>}
                    <span className="font-semibold text-ink">{ent.nom}</span>
                    {occupee && <span className="ml-auto text-xs text-muted">⏳ demande en cours</span>}
                    {choisie && <Check size={18} className="ml-auto text-brand" />}
                  </button>
                );
              })}
            </div>
          </Field>
          ) : (
          <Field
            label="Entreprise"
            emoji="🏢"
            hint="La caisse de votre entreprise sera sollicitée. Ce champ est automatique."
          >
            <div
              data-company={cleEntreprise ?? undefined}
              className="flex items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-line bg-canvas px-3 py-2.5"
            >
              {cleEntreprise ? (
                <CompanyLogo companyKey={cleEntreprise} size={34} />
              ) : (
                <span aria-hidden className="text-xl">
                  🏢
                </span>
              )}
              <span className="font-semibold text-ink">{nomEntreprise || "—"}</span>
              <span className="ml-auto text-xs text-muted">🔒 automatique</span>
            </div>
          </Field>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            {choixEntreprise ? "🗂️ La demande apparaîtra sur votre tableau de bord." : "📣 Le gestionnaire sera notifié dès l'envoi."}
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button type="button" onClick={onClose} className={ghostBtnClass}>
              Annuler
            </button>
            <button type="submit" disabled={envoi} className={`group ${primaryBtnClass} px-7`}>
              {envoi ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Envoi…
                </>
              ) : (
                <>
                  <Send size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  Soumettre la demande
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
