import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import api from "../../services/api";
import AddCaisseModal from "../../components/manager/caisses/AddCaisseModal";
import { BalanceCard, Reveal, fcfa } from "../../components/ui/DashboardKit";
import { EmptyState, PageHeader, SkeletonCards } from "../../components/ui/Kit";
import { primaryBtnClass } from "../../components/ui/styles";
import { companyFromName } from "../../theme/companies";

export default function CashboxesPage() {
  const [caisses, setCaisses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCaisseModalOpen, setIsCaisseModalOpen] = useState(false);

  async function fetchCaisses() {
    try {
      setLoading(true);

      const response = await api.get("/caisses");

      const data = Array.isArray(response.data) ? response.data : response.data?.data ?? [];

      setCaisses(data);
    } catch (error) {
      console.error("Erreur récupération des caisses :", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCaisses();
  }, []);

  const total = caisses.reduce((t, c) => t + Number(c.solde || 0), 0);
  const aSec = caisses.filter((c) => Number(c.solde || 0) <= 0).length;

  return (
    <div className="space-y-8">
      <PageHeader
        emoji="🏦"
        eyebrow="Trésorerie"
        title="Caisses"
        description="Toutes les caisses des entreprises, avec leur solde en temps réel. Une caisse paie les demandes des employés de son entreprise."
        actions={
          <button type="button" onClick={() => setIsCaisseModalOpen(true)} className={primaryBtnClass}>
            <Plus size={18} strokeWidth={2.6} />
            Ajouter une caisse
          </button>
        }
      />

      {!loading && caisses.length > 0 && (
        <Reveal>
          <div className="flex flex-wrap gap-3">
            <span className="card flex items-center gap-2 px-4 py-2.5 text-sm">
              <span aria-hidden>💰</span>
              <span className="text-muted">Trésorerie totale</span>
              <span className="num font-display font-extrabold text-ink">{fcfa(total)} FCFA</span>
            </span>
            <span className="card flex items-center gap-2 px-4 py-2.5 text-sm">
              <span aria-hidden>🗃️</span>
              <span className="num font-bold text-ink">{caisses.length}</span>
              <span className="text-muted">{caisses.length > 1 ? "caisses actives" : "caisse active"}</span>
            </span>
            {aSec > 0 && (
              <span className="flex items-center gap-2 rounded-3xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
                🪫 {aSec} {aSec > 1 ? "caisses vides" : "caisse vide"} : pensez à approvisionner
              </span>
            )}
          </div>
        </Reveal>
      )}

      {loading ? (
        <SkeletonCards count={3} />
      ) : caisses.length === 0 ? (
        <div className="card">
          <EmptyState
            emoji="🏦"
            title="Aucune caisse pour le moment"
            description="Créez une caisse par entreprise pour commencer à financer les demandes de dépenses."
            action={
              <button type="button" onClick={() => setIsCaisseModalOpen(true)} className={primaryBtnClass}>
                <Plus size={18} strokeWidth={2.6} /> Créer la première caisse
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {caisses.map((caisse, i) => {
            const solde = Number(caisse.solde || 0);
            return (
              <Reveal key={caisse.id} delay={Math.min(i * 0.07, 0.4)}>
                <BalanceCard
                  label={caisse.nom}
                  value={solde}
                  companyKey={companyFromName(caisse.entreprise?.nom ?? caisse.nom) ?? undefined}
                  caption={`🏢 ${caisse.entreprise?.nom || "Entreprise non définie"}`}
                  ratio={total > 0 ? Math.round((solde / total) * 100) : undefined}
                  ratioLabel={total > 0 ? "📊 Part de la trésorerie totale" : undefined}
                />
              </Reveal>
            );
          })}
        </div>
      )}

      <AddCaisseModal
        isOpen={isCaisseModalOpen}
        onClose={() => setIsCaisseModalOpen(false)}
        onSuccess={async () => {
          await fetchCaisses();
          setIsCaisseModalOpen(false);
        }}
      />
    </div>
  );
}
