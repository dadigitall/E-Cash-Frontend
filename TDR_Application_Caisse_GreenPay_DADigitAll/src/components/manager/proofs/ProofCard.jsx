import { motion, useReducedMotion } from "framer-motion";
import { Check, Eye, X } from "lucide-react";

import { fcfa } from "../../ui/DashboardKit";
import { Amount, Avatar, CompanyChip } from "../../ui/Kit";
import { dangerGhostBtnClass, ghostBtnClass, successBtnClass } from "../../ui/styles";

export default function ProofCard({ preuve, onValidate, onReject, onView, index = 0 }) {
  const reduce = useReducedMotion();
  const demande = preuve.demande ?? {};
  const declare = Number(preuve.montant_declare ?? 0);
  const estime = Number(demande.montant_estime ?? 0);
  const ecart = declare - estime;

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.3) }}
      className="relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-line bg-surface p-5 transition hover:border-brand/30 hover:shadow-[0_18px_36px_-26px_var(--glow)]"
    >
      {/* Coin « ticket » décoratif */}
      <span aria-hidden className="absolute -right-6 -top-6 grid size-20 place-items-end rounded-full bg-sky-100 pb-4 pl-4 text-2xl">
        📤
      </span>

      <div className="flex items-start gap-3 pr-12">
        <Avatar name={demande.user?.name} size={44} />
        <div className="min-w-0">
          <h3 className="break-words font-display text-lg font-bold leading-snug text-ink">{demande.motif}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>{demande.user?.name}</span>
            <CompanyChip nom={demande.entreprise?.nom} size={18} />
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-canvas p-3.5">
        <div>
          <dt className="text-xs font-medium text-muted">🧾 Montant déclaré</dt>
          <dd>
            <Amount value={declare} className="font-display text-xl font-extrabold text-ink" />
          </dd>
        </div>
        {estime > 0 && (
          <div>
            <dt className="text-xs font-medium text-muted">📝 Estimé au départ</dt>
            <dd className="num font-semibold text-ink/80">{fcfa(estime)} FCFA</dd>
            {ecart !== 0 && (
              <dd className={`mt-0.5 text-xs font-semibold ${ecart > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                {ecart > 0 ? `⚠️ +${fcfa(ecart)}` : `👍 −${fcfa(-ecart)}`} FCFA
              </dd>
            )}
          </div>
        )}
      </dl>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={() => onView?.(preuve)} className={`${ghostBtnClass} px-3 py-2`}>
          <Eye size={16} /> Voir
        </button>

        <button type="button" onClick={() => onValidate(preuve.id)} className={`${successBtnClass} px-3 py-2`}>
          <Check size={16} strokeWidth={2.6} /> Valider
        </button>

        <button type="button" onClick={() => onReject(preuve.id)} className={`${dangerGhostBtnClass} px-3 py-2`}>
          <X size={16} strokeWidth={2.6} /> Rejeter
        </button>
      </div>
    </motion.article>
  );
}
