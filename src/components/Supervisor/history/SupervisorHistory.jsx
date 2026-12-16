import RequestsTable from "../requests/RequestsTable";
import { Pagination } from "../../ui/DashboardKit";
import { EmptyState } from "../../ui/Kit";

export default function SupervisorHistory({ demandes, pagination, currentPage, onPageChange }) {
  return (
    <section className="space-y-6">
      {demandes.length === 0 ? (
        <div className="card">
          <EmptyState
            emoji="🗂️"
            title="Aucune demande dans l'historique"
            description="Les demandes des employés des deux entreprises apparaîtront ici au fil de l'eau."
          />
        </div>
      ) : (
        <>
          <RequestsTable
            demandes={demandes}
            emoji="📚"
            title="Toutes les demandes"
            description={`Page ${currentPage} — ${pagination.total} demande${pagination.total > 1 ? "s" : ""} au total.`}
          />

          <Pagination
            current={currentPage}
            last={pagination.last_page}
            total={pagination.total}
            onChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}
