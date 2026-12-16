import RequestHistory from "../requests/RequestHistory";
import { EmptyState } from "../../ui/Kit";

export default function HistorySection({ demandes }) {
  return (
    <section className="space-y-4">
      {demandes.length === 0 ? (
        <div className="card">
          <EmptyState
            emoji="🗂️"
            title="L'historique est vide"
            description="Les demandes apparaîtront ici dès qu'elles auront été traitées."
          />
        </div>
      ) : (
        <RequestHistory demandes={demandes} />
      )}
    </section>
  );
}
