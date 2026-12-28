import { Eye } from "lucide-react";

import { fcfa } from "./DashboardKit";
import { formatDateHeure, preuvesDe } from "./meta";
import { ghostBtnClass } from "./styles";

const ATTENTE = {
  en_attente: "En attente de la décision du gestionnaire",
  acceptee: "En attente du justificatif",
  preuve_envoyee: "Justificatif en cours de vérification",
  preuve_rejetee: "Un nouveau justificatif est attendu",
};

// Toutes les étapes d'une demande, justificatifs refusés compris
function etapes(demande) {
  const auteur = demande.user?.name;
  const preuves = preuvesDe(demande);
  const liste = [
    {
      cle: "creation",
      emoji: "📝",
      titre: "Demande envoyée",
      date: demande.created_at,
      par: auteur,
      detail: `${fcfa(demande.montant_estime)} FCFA estimés`,
    },
  ];

  if (demande.depense) {
    liste.push({
      cle: "acceptation",
      emoji: "✅",
      titre: "Demande acceptée",
      date: demande.depense.date_depense ?? demande.depense.created_at,
      par: demande.depense.enregistre_par?.name,
      detail: demande.depense.caisse?.nom && `Fonds sortis de la ${demande.depense.caisse.nom}`,
    });
  }

  preuves.forEach((preuve, i) => {
    liste.push({
      cle: `envoi-${preuve.id}`,
      emoji: "📤",
      titre: preuves.length > 1 ? `Justificatif envoyé (envoi ${i + 1})` : "Justificatif envoyé",
      date: preuve.soumis_at,
      par: auteur,
      detail: `${fcfa(preuve.montant_declare)} FCFA déclarés`,
      preuve,
    });

    if (preuve.statut === "rejete") {
      liste.push({
        cle: `refus-${preuve.id}`,
        emoji: "❌",
        titre: "Justificatif refusé",
        date: preuve.verifie_at,
        par: preuve.verifie_par?.name,
        detail: preuve.commentaire && `Raison : ${preuve.commentaire}`,
      });
    }

    if (preuve.statut === "valide") {
      liste.push({
        cle: `validation-${preuve.id}`,
        emoji: "🏁",
        titre: "Justificatif validé, dépense clôturée",
        date: preuve.verifie_at,
        par: preuve.verifie_par?.name,
        detail: demande.depense && `Montant final : ${fcfa(demande.depense.montant_reel)} FCFA`,
      });
    }
  });

  const sansJustificatif = demande.statut === "terminee" && !preuves.some((p) => p.statut === "valide");

  if (demande.statut === "rejetee" || sansJustificatif) {
    liste.push({
      cle: "decision",
      emoji: sansJustificatif ? "🛡️" : "🚫",
      titre: sansJustificatif ? "Clôturée sans justificatif" : "Demande refusée",
      date: demande.decide_at ?? demande.updated_at,
      par: demande.decide_par?.name,
      detail: demande.commentaire_validation && `Raison : ${demande.commentaire_validation}`,
    });
  }

  if (ATTENTE[demande.statut]) {
    liste.push({ cle: "attente", emoji: "⏳", titre: ATTENTE[demande.statut] });
  }

  return liste;
}

export default function SuiviDemande({ demande, onVoir }) {
  return (
    <ol aria-label="Suivi de la demande" className="space-y-0">
      {etapes(demande).map((etape, i, toutes) => (
        <li key={etape.cle} className="relative flex gap-3 pb-4 last:pb-0">
          {i < toutes.length - 1 && <span aria-hidden className="absolute left-4 top-9 bottom-1 w-px bg-line" />}
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas ring-1 ring-line">
            {etape.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">{etape.titre}</p>
            {etape.date && (
              <p className="text-xs text-muted">
                {formatDateHeure(etape.date)}
                {etape.par ? ` · ${etape.par}` : ""}
              </p>
            )}
            {etape.detail && <p className="mt-0.5 break-words text-sm text-ink/75">{etape.detail}</p>}
            {etape.preuve && onVoir && (
              <button type="button" onClick={() => onVoir(etape.preuve)} className={`${ghostBtnClass} mt-1.5 px-3 py-1.5 text-sm`}>
                <Eye size={15} /> Voir le justificatif
              </button>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
