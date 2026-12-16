/* ---------- Animation d'apparition des champs (cascade) ---------- */
export const fieldItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] },
  },
};

/* ---------- Tailwind (champs et boutons natifs) ---------- */
export const inputClass =
  "w-full rounded-2xl border-[1.5px] border-line bg-surface px-4 py-3 text-[15px] text-ink outline-none transition duration-200 placeholder:text-muted/55 hover:border-brand/40 focus:border-brand focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--brand)_14%,transparent)] disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted";

export const labelClass = "block text-sm font-semibold text-ink";

const btnBase =
  "shine inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-semibold transition duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

export const primaryBtnClass = `${btnBase} bg-linear-to-br from-brand to-brand-deep text-white shadow-[0_12px_24px_-12px_var(--glow)] hover:-translate-y-0.5 hover:shadow-[0_18px_30px_-12px_var(--glow)]`;

export const accentBtnClass = `${btnBase} bg-linear-to-br from-accent to-[color-mix(in_oklab,var(--accent)_75%,black)] text-[#241a00] shadow-[0_12px_24px_-12px_rgba(201,162,39,0.7)] hover:-translate-y-0.5`;

export const ghostBtnClass = `${btnBase} border-[1.5px] border-line bg-surface text-ink hover:border-brand/40 hover:bg-brand-soft/60`;

export const outlineBtnClass = `${btnBase} border-[1.5px] border-brand/70 text-brand hover:bg-brand hover:text-white`;

export const dangerBtnClass = `${btnBase} bg-linear-to-br from-rose-500 to-rose-700 text-white shadow-[0_12px_24px_-12px_rgba(225,29,72,0.6)] hover:-translate-y-0.5`;

export const dangerGhostBtnClass = `${btnBase} border-[1.5px] border-rose-200 bg-rose-50/60 text-rose-700 hover:border-rose-300 hover:bg-rose-100`;

export const successBtnClass = `${btnBase} bg-linear-to-br from-emerald-500 to-emerald-700 text-white shadow-[0_12px_24px_-12px_rgba(16,185,129,0.6)] hover:-translate-y-0.5`;

/* ---------- HeroUI (modales, Input, Select, Button) ---------- */
export const heroModal = {
  backdrop: "bg-ink/45 backdrop-blur-md",
  base: "rounded-[2rem] bg-surface text-ink shadow-[0_40px_80px_-30px_rgba(10,20,40,0.55)] overflow-hidden",
  header:
    "border-b border-line text-ink font-display text-xl tracking-tight pt-6",
  body: "py-5",
  footer: "border-t border-line bg-canvas/60",
  closeButton: "hover:bg-brand-soft top-4 right-4 transition hover:rotate-90",
};

export const heroInput = {
  label: "text-ink font-semibold",
  description: "text-muted text-[12.5px] leading-snug",
  inputWrapper:
    "border-[1.5px] border-line rounded-2xl data-[hover=true]:border-brand/50 group-data-[focus=true]:border-brand group-data-[focus=true]:shadow-[0_0_0_4px_color-mix(in_oklab,var(--brand)_14%,transparent)]",
};

export const heroSelect = {
  label: "text-ink font-semibold",
  description: "text-muted text-[12.5px] leading-snug",
  trigger:
    "border-[1.5px] border-line rounded-2xl data-[hover=true]:border-brand/50 data-[open=true]:border-brand data-[focus=true]:border-brand",
  popoverContent: "bg-surface text-ink rounded-2xl",
};

export const heroPrimaryBtn =
  "shine rounded-2xl bg-linear-to-br from-brand to-brand-deep font-semibold text-white shadow-[0_12px_24px_-12px_var(--glow)] data-[hover=true]:opacity-95";

export const heroGhostBtn =
  "rounded-2xl border-[1.5px] border-line bg-surface font-medium text-ink data-[hover=true]:bg-brand-soft";
