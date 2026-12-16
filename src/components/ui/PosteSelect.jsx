import { AnimatePresence, motion } from "framer-motion";

import { Field } from "./Field";
import { inputClass } from "./styles";
import { emojiPoste } from "./meta";

// Conservé pour compatibilité avec d'éventuels anciens imports
export const POSTE_AUTRE = "autre";

/*
  Liste déroulante des postes. « Autre » vient de l'API (slug "autre") ;
  le champ « Précisez le poste » s'affiche quand il est sélectionné.
  onChange reçoit { poste_id, poste_autre }.
*/
export default function PosteSelect({ postes = [], posteId, posteAutre, onChange, error, errorAutre }) {
  const choisi = postes.find((p) => String(p.id) === String(posteId));
  const estAutre = choisi?.slug === "autre";

  return (
    <div className="space-y-5">
      <Field
        label="Poste occupé"
        emoji="💼"
        required
        hint="Le poste détermine les droits : un Directeur supervise, l'Assistante de direction gère les caisses, les autres postes font des demandes."
        error={error}
      >
        <div className="relative">
          <span aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg">
            {choisi ? emojiPoste(choisi.nom) : "🧭"}
          </span>
          <select
            value={posteId ?? ""}
            onChange={(e) => onChange({ poste_id: e.target.value, poste_autre: "" })}
            className={`${inputClass} appearance-none pl-11`}
          >
            <option value="">Choisir un poste…</option>
            {postes.map((p) => (
              <option key={p.id} value={p.id}>
                {`${emojiPoste(p.nom)}  ${p.nom}`}
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
            ▾
          </span>
        </div>
      </Field>

      {/* Conteneur toujours présent : évite les erreurs de DOM */}
      <div>
        <AnimatePresence>
          {estAutre && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Field
                label="Précisez le poste"
                emoji="✍️"
                required
                hint="Intitulé exact du poste, 100 caractères maximum."
                error={errorAutre}
              >
                <input
                  value={posteAutre ?? ""}
                  maxLength={100}
                  placeholder="Ex : Chauffeur, Agent de liaison…"
                  onChange={(e) => onChange({ poste_id: posteId, poste_autre: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
