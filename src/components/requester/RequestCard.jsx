import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Upload } from "lucide-react";

import ProofUploadModal from "./ProofUploadModal";
import ProofViewerModal from "../manager/proofs/ProofViewerModal";
import SuiviDemande from "../ui/SuiviDemande";
import { Amount, Callout, CompanyChip, StatusPill, StatusStepper } from "../ui/Kit";
import { formatDate, preuvesDe, statutMeta } from "../ui/meta";
import { accentBtnClass } from "../ui/styles";

// Couleur du liseré gauche selon le statut
const LISERES = {
  en_attente: "bg-amber-400",
  acceptee: "bg-brand",
  preuve_envoyee: "bg-sky-500",
  preuve_rejetee: "bg-orange-500",
  terminee: "bg-emerald-500",
  rejetee: "bg-rose-500",
};

export default function RequestCard({ request, onProofUploaded, index = 0 }) {
  const [showProofModal, setShowProofModal] = useState(false);
  const [suiviOuvert, setSuiviOuvert] = useState(false);
  const [preuveAffichee, setPreuveAffichee] = useState(null);
  const reduce = useReducedMotion();

  const meta = statutMeta(request.statut);
  const refuse = request.statut === "preuve_rejetee";
  const peutDeposer = request.statut === "acceptee" || refuse;
  const preuves = preuvesDe(request);
  const raison = preuves.at(-1)?.commentaire;

  return (
    <>
      <motion.article
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.45 }}
        whileHover={reduce ? undefined : { y: -3 }}
        className={`relative overflow-hidden rounded-3xl border bg-surface p-5 transition-shadow hover:shadow-[0_20px_40px_-26px_var(--glow)] sm:p-6 ${
          peutDeposer ? "border-accent/50 ring-2 ring-accent/20" : "border-line"
        }`}
      >
        <span className={`absolute inset-y-0 left-0 w-1.5 ${LISERES[request.statut] ?? "bg-line"}`} />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <span
              aria-hidden
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-2xl"
            >
              {meta.emoji}
            </span>
            <div className="min-w-0">
              <h3 className="break-words font-display text-lg font-bold leading-snug text-ink">
                {request.motif}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  Demandée le {formatDate(request.created_at, { day: "numeric", month: "long", year: "numeric" })}
                </span>
                {request.entreprise?.nom && <CompanyChip nom={request.entreprise.nom} size={18} />}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:flex-col sm:items-end">
            <Amount value={request.montant_estime} className="font-display text-2xl font-extrabold text-ink" />
            <StatusPill statut={request.statut} />
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-canvas/70 px-2 py-3.5 sm:px-4">
          <StatusStepper statut={request.statut} />
        </div>

        <p className="mt-4 flex items-start gap-2 text-[14.5px] leading-relaxed text-ink/80">
          <span aria-hidden>💬</span>
          {meta.requester}
        </p>

        {refuse && (
          <Callout tone="danger" title="Votre justificatif a été refusé" className="mt-4">
            {raison ? `Raison : ${raison}` : "Aucune raison n'a été précisée."} Envoyez-en un nouveau ci-dessous.
          </Callout>
        )}

        {peutDeposer && (
          <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-accent-soft/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink/80">
              <span aria-hidden>📸</span> Facture, ticket de caisse ou reçu (photo ou PDF).
            </p>
            <motion.button
              type="button"
              onClick={() => setShowProofModal(true)}
              whileTap={{ scale: 0.97 }}
              className={`group ${accentBtnClass} shrink-0`}
            >
              <Upload size={17} className="transition-transform group-hover:-translate-y-0.5" />
              {refuse ? "Renvoyer un justificatif" : "Déposer mon justificatif"}
            </motion.button>
          </div>
        )}

        <button
          type="button"
          aria-expanded={suiviOuvert}
          onClick={() => setSuiviOuvert((o) => !o)}
          className="mt-4 text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          {suiviOuvert ? "Masquer le suivi" : `Voir le suivi${preuves.length ? " et mes justificatifs" : ""}`}
        </button>
        {suiviOuvert && (
          <div className="mt-3 border-t border-line pt-4">
            <SuiviDemande demande={request} onVoir={setPreuveAffichee} />
          </div>
        )}
      </motion.article>

      <ProofViewerModal
        preuve={preuveAffichee && { ...preuveAffichee, demande: request }}
        onClose={() => setPreuveAffichee(null)}
      />

      <ProofUploadModal
        isOpen={showProofModal}
        onClose={() => setShowProofModal(false)}
        request={request}
        onSuccess={() => {
          setShowProofModal(false);

          onProofUploaded();
        }}
      />
    </>
  );
}
