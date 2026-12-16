import { AnimatePresence, motion } from "framer-motion";

import { fieldItem, labelClass } from "./styles";

/*
  Champ de formulaire :
  - label   : libellé
  - emoji   : petit pictogramme devant le libellé
  - hint    : description explicite de ce qu'il faut saisir
  - required: ajoute la mention « obligatoire »
  - optional: ajoute la mention « facultatif »
  - aside   : contenu aligné à droite du libellé (compteur, lien…)
  - error   : message d'erreur (chaîne ou tableau Laravel)

  Utilisable dans un parent animé (AuthShell) ou seul.
*/
export function Field({
  label,
  emoji,
  hint,
  required,
  optional,
  aside,
  error,
  htmlFor,
  children,
  className = "",
}) {
  const message = Array.isArray(error) ? error[0] : error;

  return (
    <motion.div variants={fieldItem} className={className}>
      {label && (
        <div className="mb-1.5 flex items-end justify-between gap-3">
          <label htmlFor={htmlFor} className={labelClass}>
            {emoji && (
              <span aria-hidden className="mr-1.5 inline-block text-base">
                {emoji}
              </span>
            )}
            {label}
            {required && (
              <span className="ml-1.5 rounded-md bg-accent-soft px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-ink/70">
                obligatoire
              </span>
            )}
            {optional && (
              <span className="ml-1.5 align-middle text-xs font-normal text-muted">
                (facultatif)
              </span>
            )}
          </label>
          {aside}
        </div>
      )}
      {hint && (
        <p className="-mt-0.5 mb-2 text-[13px] leading-snug text-muted">{hint}</p>
      )}
      {children}
      <AnimatePresence>
        {message && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: -4, x: 0 }}
            animate={{ opacity: 1, y: 0, x: [0, -5, 5, -3, 3, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-rose-600"
          >
            <span aria-hidden>⚠️</span>
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default Field;
