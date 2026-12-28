import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Check, ShieldCheck, X } from "lucide-react";

import ValidateWithoutProofModal from "./ValidateWithoutProofModal";
import { Amount, Avatar, CompanyChip, EmptyState, Panel, StatusPill } from "../../ui/Kit";
import { formatDate } from "../../ui/meta";
import { dangerGhostBtnClass, successBtnClass } from "../../ui/styles";

export default function PendingRequests({ demandes, monId, onAccept, onValidateWithoutProof, onReject }) {
  const [isValidateModalOpen, setIsValidateModalOpen] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState(null);
  const reduce = useReducedMotion();

  function openValidateModal(demande) {
    setSelectedDemande(demande);
    setIsValidateModalOpen(true);
  }

  async function handleConfirmValidate(id, commentaire) {
    await onValidateWithoutProof(id, commentaire);
    setIsValidateModalOpen(false);
    setSelectedDemande(null);
  }

  return (
    <Panel
      emoji="⏳"
      title="Demandes à traiter"
      description="Acceptez une demande pour débloquer les fonds, ou refusez-la si elle n'est pas justifiée."
      count={demandes.length}
    >
      {demandes.length === 0 ? (
        <EmptyState
          compact
          emoji="🏖️"
          title="Tout est à jour"
          description="Aucune demande n'attend votre décision. Les nouvelles demandes des employés apparaîtront ici."
        />
      ) : (
        <ul className="space-y-3">
          {demandes.map((demande, i) => (
            <motion.li
              key={demande.id}
              initial={reduce ? false : { opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.3) }}
              className="group relative flex flex-col gap-4 rounded-3xl border border-line bg-surface p-4 transition hover:border-brand/30 hover:shadow-[0_18px_36px_-26px_var(--glow)] sm:p-5 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex min-w-0 items-start gap-4">
                <Avatar name={demande.user?.name} size={46} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-ink">
                      {demande.user?.name ?? "Employé"}
                      {demande.user_id === monId && <span className="font-medium text-muted"> (vous)</span>}
                    </h3>
                    <CompanyChip nom={demande.entreprise?.nom} size={18} />
                    {demande.statut !== "en_attente" && <StatusPill statut={demande.statut} size="sm" />}
                  </div>

                  <p className="mt-1.5 break-words text-[15px] text-ink/85">
                    <span aria-hidden>🎯</span> {demande.motif}
                  </p>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                    <CalendarDays size={13} />
                    {formatDate(demande.created_at, { day: "numeric", month: "long", year: "numeric" })}
                  </p>

                  {demande.statut === "acceptee" && (
                    <p className="mt-2 text-sm font-medium text-emerald-700">
                      ✅ Demande acceptée — en attente de validation finale.
                    </p>
                  )}

                  {demande.statut === "preuve_rejetee" && (
                    <p className="mt-2 break-words text-sm font-medium text-orange-700">
                      ❌ Justificatif refusé, un nouvel envoi est attendu.
                      {demande.preuve?.commentaire && ` Raison : ${demande.preuve.commentaire}`}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                <Amount value={demande.montant_estime} className="font-display text-2xl font-extrabold text-ink" />

                <div className="flex gap-2">
                  {demande.statut === "en_attente" && (
                    <>
                      <button
                        type="button"
                        onClick={() => onAccept(demande.id)}
                        className={`${successBtnClass} flex-1 py-2 sm:flex-none`}
                      >
                        <Check size={17} strokeWidth={2.6} /> Accepter
                      </button>

                      <button
                        type="button"
                        onClick={() => onReject(demande.id)}
                        className={`${dangerGhostBtnClass} flex-1 py-2 sm:flex-none`}
                      >
                        <X size={17} strokeWidth={2.6} /> Refuser
                      </button>
                    </>
                  )}

                  {(demande.statut === "acceptee" || demande.statut === "preuve_rejetee") && (
                    <button
                      type="button"
                      onClick={() => openValidateModal(demande)}
                      className={`${successBtnClass} py-2`}
                    >
                      <ShieldCheck size={17} /> Valider sans justificatif
                    </button>
                  )}
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <ValidateWithoutProofModal
        isOpen={isValidateModalOpen}
        onClose={() => {
          setIsValidateModalOpen(false);
          setSelectedDemande(null);
        }}
        demande={selectedDemande}
        onConfirm={handleConfirmValidate}
      />
    </Panel>
  );
}
