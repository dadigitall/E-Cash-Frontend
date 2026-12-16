import RequestRow from "./RequestRow";
import { EmptyState, Panel } from "../../ui/Kit";

export default function RequestsTable({
  demandes,
  emoji = "📋",
  title = "Dernières demandes",
  description = "Les 5 demandes les plus récentes correspondant à vos filtres.",
}) {
  return (
    <Panel
      emoji={emoji}
      title={title}
      description={description}
      count={demandes.length}
      bodyClassName="p-0"
    >
      {demandes.length === 0 ? (
        <EmptyState
          compact
          emoji="🔍"
          title="Aucune demande trouvée"
          description="Essayez d'élargir les filtres (entreprise, employé) pour voir plus de résultats."
        />
      ) : (
        <ul className="divide-y divide-line">
          {demandes.map((demande, i) => (
            <RequestRow key={demande.id} demande={demande} index={i} />
          ))}
        </ul>
      )}
    </Panel>
  );
}
