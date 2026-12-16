import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays } from "lucide-react";

import { Amount, Avatar, CompanyChip, StatusPill } from "../../ui/Kit";
import { formatDate } from "../../ui/meta";

export default function RequestHistory({ demandes }) {
  const reduce = useReducedMotion();

  return (
    <ul className="space-y-3">
      {demandes.map((demande, i) => (
        <motion.li
          key={demande.id}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: Math.min(i * 0.04, 0.3) }}
          className="card group flex flex-col gap-4 p-5 transition hover:-translate-y-0.5 md:flex-row md:items-center md:justify-between"
        >
          {/* Demandeur + motif */}
          <div className="flex min-w-0 items-start gap-4">
            <Avatar name={demande.user?.name ?? demande.user?.nom} size={44} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-ink">
                  {demande.user?.name ?? demande.user?.nom ?? "Utilisateur inconnu"}
                </h3>
                <CompanyChip nom={demande.user?.entreprise?.nom ?? demande.entreprise?.nom} size={18} />
              </div>
              <p className="mt-1.5 break-words text-ink/85">
                <span aria-hidden>🎯</span> {demande.motif}
              </p>
              {demande.commentaire_validation && (
                <p className="mt-1.5 text-sm italic text-muted">💬 « {demande.commentaire_validation} »</p>
              )}
            </div>
          </div>

          {/* Montant + date + statut */}
          <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-end">
            <Amount value={demande.montant_estime ?? 0} className="font-display text-xl font-extrabold text-ink" />
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <CalendarDays size={13} />
              {formatDate(demande.created_at)}
            </p>
            <StatusPill statut={demande.statut} size="sm" />
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
