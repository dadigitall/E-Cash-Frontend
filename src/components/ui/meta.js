/*
  Métadonnées d'affichage partagées : statuts, rôles, salutations.
  Aucune logique métier ici — uniquement des libellés, emojis et couleurs.
*/

/* ------------------------------------------------------------------ */
/* Statuts des demandes                                                */
/* ------------------------------------------------------------------ */
export const STATUTS = {
  en_attente: {
    label: "En attente",
    emoji: "⏳",
    tone: "amber",
    hint: "La demande attend la décision du gestionnaire.",
    requester: "Votre demande est entre les mains du gestionnaire. Vous serez notifié dès sa décision.",
  },
  acceptee: {
    label: "Acceptée",
    emoji: "✅",
    tone: "brand",
    hint: "Fonds accordés : le justificatif est attendu.",
    requester: "Bonne nouvelle : les fonds sont accordés. Retirez l'argent puis déposez votre justificatif (facture, reçu…).",
  },
  preuve_envoyee: {
    label: "Justificatif envoyé",
    emoji: "📤",
    tone: "sky",
    hint: "Le justificatif est en cours de vérification.",
    requester: "Votre justificatif est en cours de vérification par le gestionnaire.",
  },
  preuve_rejetee: {
    label: "Justificatif refusé",
    emoji: "⚠️",
    tone: "orange",
    hint: "Le justificatif a été refusé, un nouveau dépôt est attendu.",
    requester: "Le justificatif n'a pas été accepté. Déposez une pièce lisible et complète.",
  },
  terminee: {
    label: "Terminée",
    emoji: "🏁",
    tone: "emerald",
    hint: "Dépense justifiée et clôturée.",
    requester: "Mission terminée : la dépense est justifiée et clôturée.",
  },
  rejetee: {
    label: "Refusée",
    emoji: "⛔",
    tone: "rose",
    hint: "La demande a été refusée par le gestionnaire.",
    requester: "Votre demande a été refusée. Vous pouvez en soumettre une nouvelle.",
  },
  validee: {
    label: "Validée",
    emoji: "✅",
    tone: "emerald",
    hint: "Demande validée.",
    requester: "Demande validée.",
  },
  justifiee: {
    label: "Justifiée",
    emoji: "🧾",
    tone: "sky",
    hint: "Dépense justifiée.",
    requester: "Dépense justifiée.",
  },
};

export const TONES = {
  amber: "bg-amber-100 text-amber-800 ring-amber-200",
  brand: "bg-brand-soft text-brand-deep ring-brand/20",
  sky: "bg-sky-100 text-sky-800 ring-sky-200",
  orange: "bg-orange-100 text-orange-800 ring-orange-200",
  emerald: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  rose: "bg-rose-100 text-rose-800 ring-rose-200",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function statutMeta(statut) {
  return (
    STATUTS[statut] ?? {
      label: String(statut ?? "Inconnu").replace(/_/g, " "),
      emoji: "❔",
      tone: "slate",
      hint: "Statut inconnu.",
      requester: "Statut inconnu.",
    }
  );
}

/* Parcours d'une demande, de l'envoi à la clôture */
export const ETAPES = [
  { emoji: "📝", label: "Demande" },
  { emoji: "🔍", label: "Décision" },
  { emoji: "🧾", label: "Justificatif" },
  { emoji: "🕵️", label: "Vérification" },
  { emoji: "🏁", label: "Clôture" },
];

// Étape courante et état de la demande dans le parcours
export function etapeDe(statut) {
  switch (statut) {
    case "en_attente":
      return { index: 1, etat: "en_cours" };
    case "acceptee":
      return { index: 2, etat: "en_cours" };
    case "preuve_rejetee":
      return { index: 2, etat: "alerte" };
    case "preuve_envoyee":
      return { index: 3, etat: "en_cours" };
    case "terminee":
    case "validee":
    case "justifiee":
      return { index: 5, etat: "fini" };
    case "rejetee":
      return { index: 1, etat: "refus" };
    default:
      return { index: 0, etat: "en_cours" };
  }
}

/* ------------------------------------------------------------------ */
/* Rôles                                                               */
/* ------------------------------------------------------------------ */
export const ROLES = {
  manager: {
    emoji: "🧮",
    label: "Gestionnaire",
    description: "Vous validez les demandes, vérifiez les justificatifs et alimentez les caisses.",
  },
  supervisor: {
    emoji: "👑",
    label: "Superviseur",
    description: "Vous pilotez la trésorerie consolidée de GreenPay et DA Digit All.",
  },
  requester: {
    emoji: "🙋",
    label: "Employé",
    description: "Vous demandez des fonds pour vos missions et justifiez vos dépenses.",
  },
};

/* ------------------------------------------------------------------ */
/* Salutation selon l'heure                                            */
/* ------------------------------------------------------------------ */
export function salutation(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return { emoji: "🌙", texte: "Bonsoir" };
  if (h < 12) return { emoji: "☀️", texte: "Bonjour" };
  if (h < 18) return { emoji: "🌤️", texte: "Bon après-midi" };
  return { emoji: "🌆", texte: "Bonsoir" };
}

export function dateDuJour(date = new Date()) {
  const s = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* Emoji associé à un poste (affichage seulement) */
export function emojiPoste(nom) {
  const n = String(nom ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  if (n.includes("directeur")) return "👑";
  if (n.includes("assistant")) return "🗂️";
  if (n.includes("comptable")) return "🧮";
  if (n.includes("commercial")) return "🤝";
  if (n.includes("technicien")) return "🛠️";
  if (n.includes("frontend")) return "🎨";
  if (n.includes("fullstack") || n.includes("backend") || n.includes("develop"))
    return "💻";
  if (n.includes("chauffeur")) return "🚗";
  return "💼";
}

/* Initiales d'un nom */
export function initiales(nom) {
  if (!nom) return "?";
  const parts = String(nom).trim().split(/\s+/);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (a + b).toUpperCase();
}

export const formatDate = (d, opts) =>
  d
    ? new Date(d).toLocaleDateString(
        "fr-FR",
        opts ?? { day: "numeric", month: "short", year: "numeric" },
      )
    : "—";

export const formatDateHeure = (d) =>
  d
    ? new Date(d).toLocaleString("fr-FR", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

// Tous les justificatifs d'une demande (refusés compris)
export const preuvesDe = (demande) => demande.preuves ?? (demande.preuve ? [demande.preuve] : []);
