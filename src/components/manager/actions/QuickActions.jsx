import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

function Action({ emoji, title, text, detail, onClick, delay = 0 }) {
  const reduce = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={reduce ? undefined : { y: -5 }}
      whileTap={{ scale: 0.98 }}
      className="card group relative flex flex-1 items-center gap-5 overflow-hidden p-6 text-left"
    >
      {/* Halo qui s'allume au survol */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-accent/0 blur-2xl transition-colors duration-500 group-hover:bg-accent/25"
      />
      <span className="relative grid size-16 shrink-0 place-items-center rounded-[1.35rem] bg-linear-to-br from-brand to-brand-deep text-3xl shadow-[0_14px_26px_-14px_var(--glow)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <span aria-hidden>{emoji}</span>
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block font-display text-lg font-bold text-ink">{title}</span>
        <span className="block text-sm text-muted">{text}</span>
        {detail && <span className="mt-1.5 block text-xs font-medium text-brand">{detail}</span>}
      </span>
      <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
        <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
      </span>
    </motion.button>
  );
}

export default function QuickActions({ onBorrow, onSupply }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-ink">
        <span aria-hidden>⚡</span> Actions rapides
      </h2>

      <div className="grid gap-5 md:grid-cols-2">
        <Action
          emoji="🔄"
          title="Emprunt intercaisses"
          text="Une caisse prête de l'argent à une autre caisse."
          detail="Idéal quand une caisse est à court pour payer une demande."
          onClick={onBorrow}
          delay={0.05}
        />
        <Action
          emoji="💰"
          title="Approvisionner une caisse"
          text="Ajouter des fonds venant de la banque ou du personnel."
          detail="Virement, chèque ou espèces : tout est tracé."
          onClick={onSupply}
          delay={0.12}
        />
      </div>
    </section>
  );
}
