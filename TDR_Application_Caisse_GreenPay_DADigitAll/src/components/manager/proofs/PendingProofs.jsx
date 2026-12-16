import ProofCard from "./ProofCard";
import { EmptyState, Panel } from "../../ui/Kit";

export default function PendingProofs({ preuves = [], onValidate, onReject, onView }) {
  return (
    <Panel
      emoji="🧾"
      title="Justificatifs à vérifier"
      description="Ouvrez chaque pièce, comparez le montant déclaré puis validez ou rejetez."
      count={preuves.length}
    >
      {preuves.length === 0 ? (
        <EmptyState
          compact
          emoji="🕵️"
          title="Aucun justificatif en attente"
          description="Quand un employé dépose un reçu ou une facture, il apparaît ici pour vérification."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {preuves.map((preuve, i) => (
            <ProofCard
              key={preuve.id}
              index={i}
              preuve={preuve}
              onValidate={onValidate}
              onReject={onReject}
              onView={onView}
            />
          ))}
        </div>
      )}
    </Panel>
  );
}
