import {
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

import { CompanyLogo } from "../ui/DashboardKit";
import { CoinMark, Callout } from "../ui/Kit";
import { Field } from "../ui/Field";
import { fieldItem, inputClass, labelClass } from "../ui/styles";

const EASE = [0.2, 0.8, 0.2, 1];

// Ré-exports : d'autres écrans importent ces éléments depuis AuthShell
export { Field, inputClass, labelClass };

export const primaryBtn =
  "shine inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-br from-brand to-brand-deep px-4 py-3.5 text-[15px] font-semibold text-white shadow-[0_16px_30px_-14px_var(--glow)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_36px_-14px_var(--glow)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

export const linkClass =
  "font-semibold text-brand underline-offset-4 transition hover:text-brand-deep hover:underline";

/* Variantes d'apparition en cascade (titre, champs, pied de page) */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
};
const item = fieldItem;

export function Alert({ type = "error", children }) {
  return (
    <Callout
      tone={type === "error" ? "danger" : "success"}
      className="mb-5"
    >
      {children}
    </Callout>
  );
}

/* ------------------------------------------------------------------ */
/* Visuel : deux cartes logo en perspective, parallaxe au curseur       */
/* ------------------------------------------------------------------ */
function LogoCard({ companyKey, nom, detail, className, z, floatDelay, enterDelay }) {
  return (
    <motion.div
      className={`absolute ${className}`}
      style={{ z }}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: enterDelay, ease: EASE }}
    >
      <motion.div
        animate={{ y: [0, -9, 0] }}
        transition={{ duration: 5.5, delay: floatDelay, repeat: Infinity, ease: "easeInOut" }}
        className="flex w-72 items-center gap-4 rounded-3xl bg-white/95 p-4 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.55)] ring-1 ring-white/60"
      >
        <CompanyLogo companyKey={companyKey} size={72} className="bg-white" />
        <div className="text-[#14202b]">
          <p className="font-display text-lg font-bold leading-tight">{nom}</p>
          <p className="mt-0.5 text-sm text-slate-500">{detail}</p>
          <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
            Caisse active
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* Emojis qui flottent autour des cartes */
const FLOTTANTS = [
  { e: "💸", x: "78%", y: "4%", d: 0, s: "text-4xl" },
  { e: "🪙", x: "88%", y: "52%", d: 1.2, s: "text-3xl" },
  { e: "🧾", x: "-4%", y: "70%", d: 0.6, s: "text-3xl" },
  { e: "✅", x: "62%", y: "86%", d: 1.8, s: "text-2xl" },
  { e: "📊", x: "2%", y: "8%", d: 2.4, s: "text-2xl" },
];

function AsideVisual() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const spring = { stiffness: 90, damping: 16 };
  const rotateY = useSpring(useTransform(mx, [0, 1], [-26, -6]), spring);
  const rotateX = useSpring(useTransform(my, [0, 1], [14, 2]), spring);

  function onMove(e) {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  }

  return (
    <div className="grid place-items-center" onPointerMove={onMove} style={{ padding: "2rem" }}>
      <div className="relative h-80 w-full max-w-sm" style={{ perspective: 1000 }}>
        {FLOTTANTS.map((f) => (
          <motion.span
            key={f.e}
            aria-hidden
            className={`absolute ${f.s} drop-shadow-lg`}
            style={{ left: f.x, top: f.y }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={
              reduce
                ? { opacity: 1, scale: 1 }
                : { opacity: 1, scale: 1, y: [0, -14, 0], rotate: [0, 8, -6, 0] }
            }
            transition={{
              opacity: { delay: 0.6 + f.d * 0.2, duration: 0.5 },
              scale: { delay: 0.6 + f.d * 0.2, type: "spring", stiffness: 260, damping: 14 },
              y: { duration: 5 + f.d, repeat: Infinity, ease: "easeInOut", delay: f.d },
              rotate: { duration: 7 + f.d, repeat: Infinity, ease: "easeInOut", delay: f.d },
            }}
          >
            {f.e}
          </motion.span>
        ))}

        <motion.div
          className="absolute inset-0"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        >
          <LogoCard
            companyKey="da"
            nom="DA Digit All"
            detail="Caisse de dépenses"
            className="left-10 top-2"
            z={0}
            floatDelay={0}
            enterDelay={0.25}
          />
          <LogoCard
            companyKey="gp"
            nom="GreenPay"
            detail="Caisse de dépenses"
            className="left-0 top-36"
            z={70}
            floatDelay={1.4}
            enterDelay={0.45}
          />
        </motion.div>
      </div>
    </div>
  );
}

/* Courbe de trésorerie qui se dessine */
function TresorerieSparkline() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9, duration: 0.6, ease: EASE }}
      className="relative flex items-center gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-sm"
    >
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-white/60">Trésorerie</p>
        <p className="font-display text-xl font-bold">
          Suivie en temps réel <span aria-hidden>📈</span>
        </p>
      </div>
      <svg viewBox="0 0 160 48" className="ml-auto h-12 w-40" aria-hidden>
        <defs>
          <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity=".5" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M2 40 C20 36 26 18 44 22 S70 40 86 26 S112 6 128 14 S150 10 158 4 L158 48 L2 48 Z"
          fill="url(#spark-fill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
        />
        <motion.path
          d="M2 40 C20 36 26 18 44 22 S70 40 86 26 S112 6 128 14 S150 10 158 4"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1, duration: 1.6, ease: "easeInOut" }}
        />
        <motion.circle
          cx="158"
          cy="4"
          r="3.5"
          fill="#fff"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.6, 1] }}
          transition={{ delay: 2.5, duration: 0.5 }}
        />
      </svg>
    </motion.div>
  );
}

const ATOUTS = [
  ["📝", "Demandez des fonds en quelques secondes"],
  ["✅", "Le gestionnaire valide en un clic"],
  ["🧾", "Justificatifs déposés depuis votre téléphone"],
  ["📊", "Rapports PDF et Excel prêts à partager"],
];

/* Halos lumineux lents en arrière-plan */
function Glows() {
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 size-96 rounded-full bg-white/10 blur-3xl"
        animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-16 size-[28rem] rounded-full bg-accent/30 blur-3xl"
        animate={{ x: [0, -40, 0], y: [0, -30, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.18] mix-blend-overlay" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 70%)",
        }}
      />
    </>
  );
}

/*
  company : "gp" | "da" (optionnel) pour prévisualiser un thème précis.
  emoji   : pictogramme affiché au-dessus du titre.
*/
export default function AuthShell({ title, subtitle, children, footer, company, emoji = "👋" }) {
  const reduce = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-company={company}
        className="grid min-h-dvh bg-canvas text-ink transition-colors duration-500 lg:grid-cols-[1.08fr_1fr]"
      >
        <aside className="relative hidden flex-col justify-between gap-8 overflow-hidden bg-linear-to-br from-brand-deep via-brand to-brand-deep p-12 text-white transition-colors duration-500 lg:flex">
          <Glows />

          <motion.div
            className="relative flex items-center gap-3"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <CoinMark size={52} />
            <div>
              <p className="font-display text-3xl font-extrabold tracking-tight">E-Cash</p>
              <p className="text-sm text-white/70">La caisse de dépenses, sans paperasse</p>
            </div>
          </motion.div>

          <div className="relative">
            <AsideVisual />
          </div>

          <div className="relative space-y-6">
            <TresorerieSparkline />

            <motion.ul
              className="grid grid-cols-2 gap-x-6 gap-y-3"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 1.1 } } }}
            >
              {ATOUTS.map(([e, t]) => (
                <motion.li
                  key={t}
                  variants={item}
                  className="flex items-start gap-2.5 text-[14px] leading-snug text-white/85"
                >
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/12 text-base ring-1 ring-white/15">
                    {e}
                  </span>
                  {t}
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </aside>

        <main className="relative flex items-center justify-center overflow-hidden px-5 py-10">
          {/* Décor discret côté formulaire */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-dots opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-brand/10 blur-3xl"
            animate={reduce ? undefined : { scale: [1, 1.15, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            className="glass relative w-full max-w-md rounded-[2rem] p-7 sm:p-9"
            variants={container}
            initial="hidden"
            animate="show"
          >
            <motion.div variants={item} className="mb-8 flex items-center gap-3 lg:hidden">
              <CoinMark size={42} />
              <p className="font-display text-2xl font-extrabold text-brand">E-Cash</p>
              <span className="ml-auto flex -space-x-2">
                <CompanyLogo companyKey="gp" size={34} className="rounded-full ring-2 ring-surface" />
                <CompanyLogo companyKey="da" size={34} className="rounded-full ring-2 ring-surface" />
              </span>
            </motion.div>

            <motion.span
              variants={item}
              aria-hidden
              className="mb-4 inline-grid size-14 place-items-center rounded-2xl bg-linear-to-br from-brand-soft to-accent-soft text-3xl shadow-[0_12px_24px_-14px_var(--glow)] ring-1 ring-brand/10"
            >
              <span className="animate-wiggle">{emoji}</span>
            </motion.span>

            <motion.h1
              variants={item}
              className="font-display text-[2rem] font-extrabold leading-tight tracking-tight"
            >
              {title}
            </motion.h1>
            {subtitle && (
              <motion.p variants={item} className="mb-7 mt-2 leading-relaxed text-muted">
                {subtitle}
              </motion.p>
            )}

            {children}

            {footer && (
              <motion.div variants={item} className="mt-6 text-center text-sm text-muted">
                {footer}
              </motion.div>
            )}

            <motion.p
              variants={item}
              className="mt-7 flex items-center justify-center gap-2 border-t border-line pt-5 text-xs text-muted"
            >
              <span aria-hidden>🔒</span>
              Connexion sécurisée · GreenPay &amp; DA Digit All
            </motion.p>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}
