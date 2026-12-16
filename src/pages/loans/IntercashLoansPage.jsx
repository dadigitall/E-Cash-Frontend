import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import api from "../../services/api";

import LoanList from "../../components/manager/loans/LoanList";
import { Reveal, fcfa } from "../../components/ui/DashboardKit";
import { Callout, PageHeader, Panel } from "../../components/ui/Kit";
import { toast } from "../../components/ui/toast";
import { dangerBtnClass } from "../../components/ui/styles";

const enCours = (e) => e.statut === "en_cours" || e.statut === "en cours";

export default function IntercashLoansPage() {
  const [emprunts, setEmprunts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchEmprunts() {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/emprunts");

      const data = Array.isArray(response.data) ? response.data : response.data?.data ?? [];

      setEmprunts(data);
    } catch (error) {
      console.error("Erreur récupération emprunts intercaisses :", error.response?.data ?? error);

      setError("Impossible de charger les emprunts intercaisses.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRepay(id) {
    try {
      await api.post(`/emprunts/${id}/rembourser`);

      await fetchEmprunts();
      toast.success("Emprunt remboursé", "Les fonds sont revenus dans la caisse prêteuse.");
    } catch (error) {
      console.error("Erreur remboursement emprunt :", error.response?.data ?? error);

      toast.error(
        "Remboursement impossible",
        error.response?.data?.message || "Impossible de régulariser cet emprunt.",
      );
    }
  }

  useEffect(() => {
    fetchEmprunts();
  }, []);

  const ouverts = emprunts.filter(enCours);
  const du = ouverts.reduce((t, e) => t + Number(e.montant || 0), 0);
  const resume = [
    { emoji: "⏳", valeur: ouverts.length, libelle: ouverts.length > 1 ? "emprunts en cours" : "emprunt en cours" },
    { emoji: "💸", valeur: `${fcfa(du)} FCFA`, libelle: "restant à rembourser" },
    { emoji: "✅", valeur: emprunts.length - ouverts.length, libelle: "déjà remboursés" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        emoji="🔄"
        eyebrow="Trésorerie"
        title="Emprunts intercaisses"
        description="Quand une caisse manque de fonds, une autre peut lui prêter de l'argent. Suivez ici les prêts en cours et régularisez-les une fois remboursés."
      />

      {!loading && !error && emprunts.length > 0 && (
        <Reveal>
          <div className="grid gap-3 sm:grid-cols-3">
            {resume.map((r) => (
              <div key={r.libelle} className="card flex items-center gap-4 p-4">
                <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-2xl">
                  {r.emoji}
                </span>
                <div>
                  <p className="num font-display text-2xl font-extrabold leading-tight text-ink">{r.valeur}</p>
                  <p className="text-sm text-muted">{r.libelle}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      )}

      {!loading && error && (
        <Callout tone="danger" title="Chargement impossible">
          <p>{error}</p>
          <button type="button" onClick={fetchEmprunts} className={`${dangerBtnClass} mt-3`}>
            <RefreshCw size={16} /> Réessayer
          </button>
        </Callout>
      )}

      {!error && (
        <Panel
          emoji="📒"
          title="Registre des emprunts"
          description="Du plus récent au plus ancien. « Rembourser » rend l'argent à la caisse prêteuse."
          count={loading ? undefined : emprunts.length}
        >
          <LoanList emprunts={emprunts} onRepay={handleRepay} loading={loading} />
        </Panel>
      )}
    </div>
  );
}
