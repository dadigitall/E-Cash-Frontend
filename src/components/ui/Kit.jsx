import { useEffect, useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

import { CompanyLogo, fcfa } from "./DashboardKit";
import { ETAPES, TONES, etapeDe, initiales, statutMeta } from "./meta";
import { companyFromName } from "../../theme/companies";

const EASE = [0.2, 0.8, 0.2, 1];

/* ------------------------------------------------------------------ */
/* Emoji accessible                                                    */
/* ------------------------------------------------------------------ */
export function Emoji({ children, label, className = "" }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block leading-none ${className}`}
    >
      {children}
    </span>
  );
}

/* Pastille carrée contenant un emoji, qui flotte doucement */
export function EmojiBadge({
  emoji,
  size = "md",
  float = true,
  className = "",
  tone = "brand",
}) {
  const sizes = {
    sm: "size-9 text-lg rounded-xl",
    md: "size-12 text-2xl rounded-2xl",
    lg: "size-16 text-[2rem] rounded-[1.35rem]",
    xl: "size-20 text-[2.6rem] rounded-[1.6rem]",
  };
  const tones = {
    brand:
      "bg-linear-to-br from-brand-soft to-surface ring-1 ring-brand/15 shadow-[0_10px_24px_-14px_var(--glow)]",
    accent:
      "bg-linear-to-br from-accent-soft to-surface ring-1 ring-accent/25 shadow-[0_10px_24px_-14px_var(--glow)]",
    glass: "bg-white/15 ring-1 ring-white/25 backdrop-blur-sm",
  };
  return (
    <span
      aria-hidden
      className={`relative inline-grid shrink-0 select-none place-items-center ${sizes[size]} ${tones[tone]} ${className}`}
    >
      <span className={float ? "animate-float" : ""}>{emoji}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* En-tête de page                                                     */
/* ------------------------------------------------------------------ */
export function PageHeader({ emoji, eyebrow, title, description, actions }) {
  const reduce = useReducedMotion();

  return (
    <motion.header
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-4">
        {emoji && (
          <motion.span
            initial={reduce ? false : { scale: 0.5, rotate: -15, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          >
            <EmojiBadge emoji={emoji} size="lg" />
          </motion.span>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              <span className="size-1.5 rounded-full bg-accent" />
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[2.6rem]">
            {title}
          </h1>
          {description && (
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {actions}
        </div>
      )}
    </motion.header>
  );
}

/* ------------------------------------------------------------------ */
/* Panneau (section encadrée)                                          */
/* ------------------------------------------------------------------ */
export function Panel({
  emoji,
  title,
  description,
  actions,
  children,
  className = "",
  bodyClassName = "p-5 sm:p-6",
  count,
}) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {(title || actions) && (
        <div className="flex flex-col gap-3 border-b border-line/80 bg-linear-to-r from-brand-soft/50 via-surface to-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {emoji && <EmojiBadge emoji={emoji} size="sm" float={false} />}
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-ink">
                {title}
                {count != null && (
                  <span className="num rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">
                    {count}
                  </span>
                )}
              </h2>
              {description && (
                <p className="text-sm text-muted">{description}</p>
              )}
            </div>
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* État vide illustré                                                  */
/* ------------------------------------------------------------------ */
export function EmptyState({ emoji = "🗂️", title, description, action, compact }) {
  const reduce = useReducedMotion();

  return (
    <div
      className={`relative flex flex-col items-center text-center ${compact ? "py-8" : "py-14"}`}
    >
      <div className="relative mb-5 grid size-28 place-items-center">
        {/* Orbite SVG en pointillés */}
        <svg
          aria-hidden
          viewBox="0 0 120 120"
          className="absolute inset-0 size-full animate-spin-slow text-brand/25"
        >
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 9"
            strokeLinecap="round"
          />
          <circle cx="60" cy="6" r="4" className="fill-accent" />
        </svg>
        <span className="absolute inset-4 rounded-full bg-linear-to-br from-brand-soft to-accent-soft" />
        <motion.span
          aria-hidden
          className="relative text-5xl"
          animate={reduce ? undefined : { y: [0, -6, 0], rotate: [0, -6, 6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {emoji}
        </motion.span>
      </div>
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Squelettes de chargement                                            */
/* ------------------------------------------------------------------ */
export function SkeletonRows({ rows = 3, label = "Chargement…" }) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-2xl border border-line/70 p-4"
        >
          <span className="skeleton size-11 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <span className="skeleton block h-3.5 w-2/5" />
            <span className="skeleton block h-3 w-3/5" />
          </div>
          <span className="skeleton hidden h-6 w-24 sm:block" />
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function SkeletonCards({ count = 3 }) {
  return (
    <div role="status" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card space-y-4 p-6">
          <div className="flex items-center gap-3">
            <span className="skeleton size-12 rounded-2xl" />
            <span className="skeleton h-4 w-32" />
          </div>
          <span className="skeleton block h-8 w-44" />
          <span className="skeleton block h-3 w-24" />
        </div>
      ))}
      <span className="sr-only">Chargement…</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Encadré d'information                                               */
/* ------------------------------------------------------------------ */
const CALLOUTS = {
  info: ["💡", "border-sky-200 bg-sky-50/80 text-sky-900"],
  warning: ["⚠️", "border-amber-200 bg-amber-50/80 text-amber-900"],
  success: ["✅", "border-emerald-200 bg-emerald-50/80 text-emerald-900"],
  danger: ["⛔", "border-rose-200 bg-rose-50/80 text-rose-900"],
  brand: ["✨", "border-brand/20 bg-brand-soft/60 text-ink"],
};

export function Callout({ tone = "info", emoji, title, children, className = "" }) {
  const [defEmoji, classes] = CALLOUTS[tone] ?? CALLOUTS.info;
  return (
    <motion.div
      role={tone === "danger" ? "alert" : "status"}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${classes} ${className}`}
    >
      <Emoji className="mt-0.5 text-lg">{emoji ?? defEmoji}</Emoji>
      <div className="min-w-0 leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Statut d'une demande                                                */
/* ------------------------------------------------------------------ */
export function StatusPill({ statut, size = "md" }) {
  const m = statutMeta(statut);
  const sizes = {
    sm: "px-2.5 py-1 text-xs",
    md: "px-3 py-1.5 text-[13px]",
  };
  return (
    <span
      title={m.hint}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ring-1 ${sizes[size]} ${TONES[m.tone] ?? TONES.slate}`}
    >
      <Emoji>{m.emoji}</Emoji>
      {m.label}
    </span>
  );
}

/* Frise du parcours d'une demande */
export function StatusStepper({ statut }) {
  const { index, etat } = etapeDe(statut);
  const reduce = useReducedMotion();

  return (
    <ol
      aria-label="Progression de la demande"
      className="flex items-start gap-1 sm:gap-2"
    >
      {ETAPES.map((e, i) => {
        const fait = i < index;
        const courant = i === index && etat !== "fini";
        const refus = etat === "refus" && i === index;
        const alerte = etat === "alerte" && i === index;

        let pastille =
          "bg-canvas text-muted ring-1 ring-line grayscale opacity-70";
        if (fait) pastille = "bg-brand text-white ring-0";
        if (courant)
          pastille = "bg-accent-soft text-ink ring-2 ring-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_18%,transparent)]";
        if (alerte) pastille = "bg-orange-100 ring-2 ring-orange-400";
        if (refus) pastille = "bg-rose-100 ring-2 ring-rose-400";

        return (
          <li key={e.label} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full items-center">
              <span
                className={`h-0.5 flex-1 rounded-full ${i === 0 ? "opacity-0" : fait || courant ? "bg-brand" : "bg-line"}`}
              />
              <motion.span
                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.06, type: "spring", stiffness: 320, damping: 18 }}
                className={`relative grid size-8 shrink-0 place-items-center rounded-full text-sm sm:size-9 ${pastille}`}
                aria-current={courant ? "step" : undefined}
              >
                {courant && !reduce && (
                  <span className="absolute inset-0 animate-pulse-ring rounded-full bg-accent/40" />
                )}
                <span className="relative">
                  {refus ? "⛔" : alerte ? "⚠️" : fait ? "✓" : e.emoji}
                </span>
              </motion.span>
              <span
                className={`h-0.5 flex-1 rounded-full ${i === ETAPES.length - 1 ? "opacity-0" : fait ? "bg-brand" : "bg-line"}`}
              />
            </div>
            <span
              className={`text-center text-[11px] font-medium leading-tight sm:text-xs ${courant || alerte || refus ? "text-ink" : "text-muted"}`}
            >
              {e.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */
const AVATARS = [
  "from-indigo-500 to-violet-500",
  "from-amber-400 to-orange-500",
  "from-emerald-500 to-teal-500",
  "from-rose-500 to-pink-500",
  "from-sky-500 to-cyan-500",
  "from-fuchsia-500 to-purple-600",
];

export function Avatar({ name, size = 40, className = "" }) {
  const code = String(name ?? "")
    .split("")
    .reduce((s, c) => s + c.charCodeAt(0), 0);
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={`inline-grid shrink-0 place-items-center rounded-[34%] bg-linear-to-br font-bold text-white shadow-md ${AVATARS[code % AVATARS.length]} ${className}`}
    >
      {initiales(name)}
    </span>
  );
}

/* Puce entreprise : logo + nom */
export function CompanyChip({ nom, size = 22 }) {
  const key = companyFromName(nom);
  if (!nom) return null;
  return (
    <span
      data-company={key ?? undefined}
      className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft py-0.5 pl-0.5 pr-2.5 text-xs font-semibold text-brand-deep"
    >
      {key ? (
        <CompanyLogo companyKey={key} size={size} className="rounded-full" />
      ) : (
        <Emoji className="pl-1.5">🏢</Emoji>
      )}
      {nom}
    </span>
  );
}

/* Montant formaté */
export function Amount({ value, className = "", unitClassName = "" }) {
  return (
    <span className={`num whitespace-nowrap ${className}`} translate="no">
      {String(fcfa(value))}
      <small className={`ml-1 text-[0.62em] font-semibold opacity-70 ${unitClassName}`}>
        FCFA
      </small>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Coquille de fenêtre modale (visuel commun)                           */
/* ------------------------------------------------------------------ */
export function ModalShell({
  open = true,
  onClose,
  emoji,
  title,
  description,
  children,
  footer,
  size = "md",
  manageKeyboard = false,
}) {
  const titleId = useId();
  const widths = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-xl", xl: "max-w-2xl" };

  // Échap + verrouillage du défilement (seulement si demandé :
  // certaines modales le gèrent déjà elles-mêmes)
  useEffect(() => {
    if (!open || !manageKeyboard) return;
    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = precedent;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, manageKeyboard, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          translate="no"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative flex max-h-[calc(100dvh-2rem)] w-full ${widths[size]} flex-col overflow-hidden rounded-[2rem] bg-surface text-ink shadow-[0_40px_80px_-30px_rgba(10,20,40,0.55)] ring-1 ring-black/5`}
          >
            {/* Liseré dégradé animé */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-1.5 animate-gradient bg-linear-to-r from-brand via-accent to-brand bg-[length:200%_100%]"
            />
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-5 pt-6 sm:px-7">
              <div className="flex min-w-0 items-start gap-4">
                {emoji && <EmojiBadge emoji={emoji} size="md" />}
                <div className="min-w-0">
                  <h2
                    id={titleId}
                    className="font-display text-xl font-bold tracking-tight sm:text-2xl"
                  >
                    {title}
                  </h2>
                  {description && (
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {description}
                    </p>
                  )}
                </div>
              </div>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer"
                  className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:rotate-90 hover:bg-brand-soft hover:text-ink"
                >
                  <X size={20} />
                </button>
              )}
            </div>
            {children}
            {footer && (
              <div className="flex flex-col-reverse gap-3 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Logo E-Cash : pièce dorée animée (SVG)                              */
/* ------------------------------------------------------------------ */
export function CoinMark({ size = 44, className = "" }) {
  const gid = useId().replace(/:/g, "");
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 64 64" className="size-full drop-shadow-[0_6px_12px_rgba(201,162,39,0.45)]" aria-hidden>
        <defs>
          <linearGradient id={`c${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff1b8" />
            <stop offset=".55" stopColor="#f2c94c" />
            <stop offset="1" stopColor="#b8901d" />
          </linearGradient>
          <clipPath id={`k${gid}`}>
            <circle cx="32" cy="32" r="28" />
          </clipPath>
        </defs>
        <circle cx="32" cy="32" r="28" fill={`url(#c${gid})`} />
        <circle cx="32" cy="32" r="21.5" fill="none" stroke="#8a6b0f" strokeOpacity=".35" strokeWidth="2" />
        <path
          d="M39 22.5H27v19h12M27 32h9.5"
          fill="none"
          stroke="#3d2f05"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Reflet qui traverse la pièce */}
        <g clipPath={`url(#k${gid})`}>
          <rect x="-30" y="-10" width="14" height="90" fill="#fff" opacity=".55" transform="rotate(25)">
            <animate attributeName="x" values="-40;90;90" dur="4.5s" repeatCount="indefinite" />
          </rect>
        </g>
      </svg>
    </span>
  );
}
