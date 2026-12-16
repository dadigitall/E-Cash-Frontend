import { motion, useReducedMotion } from "framer-motion";

import { Amount, Avatar, CompanyChip, StatusPill } from "../../ui/Kit";
import { formatDate } from "../../ui/meta";

export default function RequestRow({ demande, index = 0 }) {
  const reduce = useReducedMotion();

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      className="flex flex-col gap-3 px-5 py-4 transition hover:bg-brand-soft/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <Avatar name={demande.user?.name} size={40} />
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-ink">{demande.motif}</p>
            <CompanyChip nom={demande.entreprise?.nom} size={18} />
          </div>
          <p className="text-sm text-muted">
            {demande.user?.name}
            {demande.created_at && <> · {formatDate(demande.created_at)}</>}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <StatusPill statut={demande.statut} size="sm" />
        <Amount value={demande.montant_estime} className="font-display text-lg font-extrabold text-ink" />
      </div>
    </motion.li>
  );
}
