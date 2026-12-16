import { useEffect, useState } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import daLogo from "../../assets/logos/da-digit-all.png";
import gpEmblem from "../../assets/logos/greenpay-emblem.png";
import { TONES, statutMeta } from "./meta";

export const fcfa = (n) =>
  new Intl.NumberFormat("fr-FR")
    .format(Math.round(Number(n) || 0))
    .replace(/\u202f/g, "\u00a0");

const EASE = [0.2, 0.8, 0.2, 1];

/* ------------------------------------------------------------------ */
/* Logos                                                               */
/* ------------------------------------------------------------------ */
const LOGOS = {
  da: { src: daLogo, alt: "DA Digit All" },
  gp: { src: gpEmblem, alt: "GreenPay" },
};

// Puce blanche arrondie qui contient le logo (les fichiers ont un fond blanc)
export function CompanyLogo({ companyKey, size = 44, className = "" }) {
  const logo = LOGOS[companyKey];
  if (!logo) return null;

  return (
    <span
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={logo.src}
        alt={logo.alt}
        className="h-full w-full object-contain p-1"
        draggable={false}
      />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Apparition douce (désactivée si l'utilisateur réduit les animations) */
/* ------------------------------------------------------------------ */
export function Reveal({ children, delay = 0, className = "" }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
function useCountUp(target, reduce) {
  const [v, setV] = useState(reduce ? target : 0);

  useEffect(() => {
    if (reduce) {
      setV(target);
      return;
    }
    const controls = animate(0, target, {
      duration: 1.1,
      ease: EASE,
      onUpdate: setV,
    });
    return () => controls.stop();
  }, [target, reduce]);

  return v;
}

// Inclinaison 3D qui suit le curseur + reflet lumineux
function useTilt(maxX = 6, maxY = 7) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 18 };

  const rotateY = useSpring(useTransform(mx, [0, 1], [-maxY, maxY]), spring);
  const rotateX = useSpring(useTransform(my, [0, 1], [maxX, -maxX]), spring);
  const px = useTransform(mx, (v) => v * 100);
  const py = useTransform(my, (v) => v * 100);
  const sheen = useMotionTemplate`radial-gradient(280px circle at ${px}% ${py}%, rgba(255,255,255,0.22), transparent 60%)`;

  const handlers = {
    onPointerMove(e) {
      if (reduce || e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      mx.set((e.clientX - r.left) / r.width);
      my.set((e.clientY - r.top) / r.height);
    },
    onPointerLeave() {
      mx.set(0.5);
      my.set(0.5);
    },
  };

  return { reduce, rotateX, rotateY, sheen, handlers };
}

/* ------------------------------------------------------------------ */
/* Motif décoratif des cartes de solde (vagues SVG)                    */
/* ------------------------------------------------------------------ */
function Vagues() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 200"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full opacity-[0.16]"
    >
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M0 ${120 + i * 18} C 90 ${80 + i * 18}, 170 ${170 + i * 18}, 260 ${120 + i * 18} S 400 ${90 + i * 18}, 400 ${90 + i * 18}`}
          fill="none"
          stroke="white"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

/* Puce de carte bancaire */
function Puce() {
  return (
    <svg aria-hidden viewBox="0 0 40 30" className="h-7 w-9 drop-shadow-sm">
      <defs>
        <linearGradient id="puce-or" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="1" stopColor="#c9a227" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="28" rx="6" fill="url(#puce-or)" />
      <path
        d="M1 11h11M1 19h11M28 11h11M28 19h11M12 1v28M28 1v28M12 15h16"
        stroke="#8a6b0f"
        strokeOpacity=".55"
        strokeWidth="1.2"
        fill="none"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Carte de solde (manager, superviseur)                               */
/* ------------------------------------------------------------------ */
export function BalanceCard({
  label = "Solde de la caisse",
  value,
  companyKey,
  ratio,
  ratioLabel,
  emoji,
  caption,
}) {
  const { reduce, rotateX, rotateY, sheen, handlers } = useTilt();
  const shown = useCountUp(Number(value) || 0, reduce);
  const pct = ratio == null ? null : Math.max(0, Math.min(100, ratio));
  const bas = Number(value) <= 0;

  return (
    <div style={{ perspective: 900 }} data-company={companyKey}>
      <motion.div
        {...handlers}
        whileHover={reduce ? undefined : { scale: 1.015 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-linear-to-br from-brand via-brand to-brand-deep p-6 text-white shadow-[0_28px_44px_-26px_var(--glow)]"
      >
        <Vagues />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-14 -top-16 size-48 rounded-full bg-accent/30 blur-2xl"
        />
        <motion.div
          aria-hidden
          style={{ backgroundImage: sheen }}
          className="pointer-events-none absolute inset-0"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Puce />
            <span className="text-[15px] font-semibold opacity-90">{label}</span>
          </div>
          {companyKey ? (
            <CompanyLogo companyKey={companyKey} size={42} />
          ) : (
            <span aria-hidden className="text-3xl drop-shadow-md animate-float">
              {emoji ?? "💰"}
            </span>
          )}
        </div>

        <div className="relative" style={{ transform: "translateZ(30px)" }}>
          <div className="flex items-baseline gap-2">
            {/* translate="no" : le navigateur ne touche pas au nombre animé */}
            <span
              className="font-display text-[2.6rem] font-extrabold leading-none tracking-tight tabular-nums"
              translate="no"
            >
              {String(fcfa(shown))}
            </span>
            <small className="text-[15px] font-bold opacity-80">FCFA</small>
          </div>
          {caption && <p className="mt-1.5 text-[12.5px] opacity-80">{caption}</p>}
          {bas && !caption && (
            <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[12px] font-semibold">
              <span aria-hidden>🪫</span> Caisse vide : pensez à l'approvisionner
            </p>
          )}
        </div>

        {pct != null && (
          <div className="relative" style={{ transform: "translateZ(18px)" }}>
            <div className="h-2 overflow-hidden rounded-full bg-white/20">
              <motion.div
                className="h-full rounded-full bg-linear-to-r from-accent to-white"
                initial={{ width: reduce ? `${pct}%` : 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1.1, ease: EASE }}
              />
            </div>
            {ratioLabel && <p className="mt-2 text-[12.5px] opacity-85">{ratioLabel}</p>}
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bannière d'accueil de l'employé : aux couleurs de son entreprise    */
/* ------------------------------------------------------------------ */
export function HeroBanner({ title, subtitle, companyKey, children, emoji }) {
  const { reduce, rotateX, rotateY, sheen, handlers } = useTilt(3, 3.5);

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div
        {...handlers}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-brand via-brand to-brand-deep p-6 text-white shadow-[0_28px_44px_-28px_var(--glow)] sm:p-9"
      >
        <Vagues />
        <motion.div
          aria-hidden
          style={{ backgroundImage: sheen }}
          className="pointer-events-none absolute inset-0"
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-accent/30 blur-3xl"
          animate={reduce ? undefined : { scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Emojis décoratifs */}
        {!reduce && (
          <>
            <motion.span
              aria-hidden
              className="pointer-events-none absolute right-[30%] top-4 hidden text-3xl opacity-80 md:block"
              animate={{ y: [0, -10, 0], rotate: [0, 10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              🪙
            </motion.span>
            <motion.span
              aria-hidden
              className="pointer-events-none absolute bottom-3 right-[42%] hidden text-2xl opacity-70 md:block"
              animate={{ y: [0, 8, 0], rotate: [0, -12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            >
              💸
            </motion.span>
          </>
        )}

        <div
          className="relative flex flex-wrap items-center justify-between gap-5"
          style={{ transform: "translateZ(24px)" }}
        >
          <div className="flex items-center gap-4">
            {companyKey ? (
              <CompanyLogo companyKey={companyKey} size={64} />
            ) : (
              emoji && (
                <span aria-hidden className="grid size-16 place-items-center rounded-2xl bg-white/15 text-4xl ring-1 ring-white/25">
                  {emoji}
                </span>
              )
            )}
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                {title}
              </h1>
              {subtitle && <p className="mt-1 text-white/80">{subtitle}</p>}
            </div>
          </div>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function StatCard({ label, value, unit, icon: Icon, emoji, hint, tone = "brand" }) {
  const reduce = useReducedMotion();
  const isNumber = typeof value === "number";
  const shown = useCountUp(isNumber ? value : 0, reduce);

  const tones = {
    brand: "from-brand-soft to-surface text-brand",
    green: "from-emerald-100 to-surface text-emerald-600",
    red: "from-rose-100 to-surface text-rose-600",
    amber: "from-amber-100 to-surface text-amber-600",
  };

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="card group relative flex h-full flex-col justify-between gap-4 overflow-hidden p-5"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-brand-soft/70 blur-2xl transition-opacity group-hover:opacity-100"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <span className="text-[15px] font-semibold text-ink">{label}</span>
          {hint && <p className="mt-0.5 text-xs leading-snug text-muted">{hint}</p>}
        </div>
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br ring-1 ring-black/5 ${tones[tone] ?? tones.brand}`}
        >
          {emoji ? (
            <span aria-hidden className="text-xl transition-transform group-hover:scale-125 group-hover:rotate-6">
              {emoji}
            </span>
          ) : (
            Icon && <Icon size={19} />
          )}
        </span>
      </div>
      <div className="relative flex items-baseline gap-2 font-display text-[2rem] font-extrabold leading-none tracking-tight text-ink tabular-nums">
        {/* Un seul span stable pour le nombre animé */}
        <span translate="no">
          {String(isNumber ? (unit === "FCFA" ? fcfa(shown) : Math.round(shown)) : value)}
        </span>
        {unit && <small className="font-sans text-sm font-semibold text-muted">{unit}</small>}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Badge de statut (emoji + couleur)                                   */
/* ------------------------------------------------------------------ */
export function StatusBadge({ statut }) {
  const m = statutMeta(statut);
  return (
    <span
      title={m.hint}
      className={`inline-flex min-w-24 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-center text-[13px] font-semibold ring-1 ${TONES[m.tone] ?? TONES.slate}`}
    >
      <span aria-hidden>{m.emoji}</span>
      {m.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination (avec « … » quand il y a beaucoup de pages)              */
/* ------------------------------------------------------------------ */
function pagesVisibles(current, last) {
  const set = new Set([1, last, current - 1, current, current + 1]);
  const pages = [...set].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const p of pages) {
    if (prev && p - prev > 1) out.push(`…${p}`);
    out.push(p);
    prev = p;
  }
  return out;
}

export function Pagination({ current, last, total, onChange }) {
  if (last <= 1) return null;

  const base =
    "grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-semibold transition active:scale-95 disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav aria-label="Pagination" className="pt-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-label="Page précédente"
          disabled={current === 1}
          onClick={() => onChange(current - 1)}
          className={`${base} border border-line bg-surface text-ink hover:-translate-x-0.5 hover:bg-brand-soft`}
        >
          <ChevronLeft size={18} />
        </button>

        {pagesVisibles(current, last).map((page) =>
          typeof page === "string" ? (
            <span key={page} className="px-1 text-muted">
              …
            </span>
          ) : (
            <button
              key={page}
              type="button"
              aria-current={page === current ? "page" : undefined}
              onClick={() => onChange(page)}
              className={`${base} ${
                page === current
                  ? "bg-linear-to-br from-brand to-brand-deep text-white shadow-[0_8px_18px_-10px_var(--glow)]"
                  : "border border-line bg-surface text-ink hover:bg-brand-soft"
              }`}
            >
              {page}
            </button>
          ),
        )}

        <button
          type="button"
          aria-label="Page suivante"
          disabled={current === last}
          onClick={() => onChange(current + 1)}
          className={`${base} border border-line bg-surface text-ink hover:translate-x-0.5 hover:bg-brand-soft`}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      {total > 0 && (
        <p className="pt-2.5 text-center text-xs font-medium text-muted">
          {`📄 Page ${current} sur ${last} · ${total} élément${total > 1 ? "s" : ""}`}
        </p>
      )}
    </nav>
  );
}
