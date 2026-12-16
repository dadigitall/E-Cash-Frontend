import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { dismiss, subscribe } from "./toast";

const STYLES = {
  success: {
    emoji: "🎉",
    bar: "bg-emerald-500",
    ring: "ring-emerald-200",
  },
  error: { emoji: "🚫", bar: "bg-rose-500", ring: "ring-rose-200" },
  warning: { emoji: "⚠️", bar: "bg-amber-500", ring: "ring-amber-200" },
  info: { emoji: "💡", bar: "bg-sky-500", ring: "ring-sky-200" },
};

export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => subscribe(setItems), []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex flex-col items-center gap-2 px-3 sm:inset-x-auto sm:right-5 sm:top-5 sm:items-end"
    >
      <AnimatePresence initial={false}>
        {items.map((t) => {
          const s = STYLES[t.type] ?? STYLES.info;
          return (
            <motion.div
              key={t.id}
              layout
              role={t.type === "error" ? "alert" : "status"}
              initial={{ opacity: 0, y: -18, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className={`pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl bg-surface p-4 pr-10 text-ink shadow-2xl ring-1 ${s.ring}`}
            >
              <span className={`absolute inset-y-0 left-0 w-1.5 ${s.bar}`} />
              <motion.span
                aria-hidden
                initial={{ rotate: -30, scale: 0.4 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 14 }}
                className="text-2xl leading-none"
              >
                {s.emoji}
              </motion.span>
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-sm text-muted">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Fermer la notification"
                className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-lg text-muted transition hover:bg-brand-soft hover:text-ink"
              >
                <X size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
