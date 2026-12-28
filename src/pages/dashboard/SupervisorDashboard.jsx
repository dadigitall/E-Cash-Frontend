import { useEffect, useRef, useState } from "react";

import api from "../../services/api";
import { Reveal } from "../../components/ui/DashboardKit";
import { useForceNeutralTheme } from "../../theme/CompanyThemeProvider";

import DashboardHeader from "../../components/Supervisor/dashboard/DashboardHeader";
import KPIGrid from "../../components/Supervisor/stats/KPIGrid";
import DashboardFilters from "../../components/Supervisor/filters/DashboardFilters";
import RequestsTable from "../../components/Supervisor/requests/RequestsTable";

// Libellés du filtre « Période » → valeur attendue par l'API
const PERIODES = {
  "Aujourd'hui": "jour",
  "Cette semaine": "semaine",
  "Ce mois": "mois",
  "Cette année": "annee",
  Toutes: "tout",
};

export default function SupervisorDashboard() {
  // Le superviseur voit les deux entreprises : thème neutre
  useForceNeutralTheme();

  const [caisses, setCaisses] = useState([]);
  const [stats, setStats] = useState({});
  const [demandes, setDemandes] = useState([]);

  const [entreprise, setEntreprise] = useState("Toutes");
  const [periode, setPeriode] = useState("Ce mois");
  const [employe, setEmploye] = useState("Tous");

  const entrepriseId = caisses.find((c) => c.entreprise?.nom === entreprise)?.entreprise_id;
  const dernierChargement = useRef(0); // ignore une réponse devancée par un autre filtre

  async function fetchDashboard() {
    const numero = ++dernierChargement.current;
    const params = { periode: PERIODES[periode] ?? "mois" };
    if (entrepriseId) params.entreprise_id = entrepriseId;

    try {
      const [caissesRes, demandesRes, mouvementsRes] = await Promise.all([
        api.get("/caisses"),

        api.get("/rapports", { params }),

        api.get("/rapports/mouvements", {
          params: { ...params, type_mouvement: "tout" },
        }),
      ]);

      if (numero !== dernierChargement.current) return;

      // CAISSES
      const caissesData = Array.isArray(caissesRes.data)
        ? caissesRes.data
        : (caissesRes.data?.data ?? []);

      setCaisses(caissesData);

      // KPI
      setStats({
        entrees: Number(mouvementsRes.data?.total_entrees || 0),
        sorties: Number(mouvementsRes.data?.total_sorties || 0),
      });

      // DEMANDES
      setDemandes(demandesRes.data?.demandes ?? []);
    } catch (error) {
      console.error(
        "Erreur lors du chargement du dashboard :",
        error.response?.data ?? error,
      );
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, [periode, entrepriseId]);

  const filteredCaisses = caisses.filter((caisse) => {
    if (entreprise === "Toutes") {
      return true;
    }

    return caisse?.entreprise?.nom === entreprise;
  });

  const filteredDemandes = demandes.filter((demande) => {
    if (entreprise !== "Toutes" && demande?.entreprise?.nom !== entreprise) {
      return false;
    }

    if (employe !== "Tous" && demande?.user?.name !== employe) {
      return false;
    }

    return true;
  });

  const demandesVisibles = filteredDemandes.slice(0, 5);

  return (
    <div className="space-y-8">
      <DashboardHeader />

          <KPIGrid
            stats={{
              ...stats,
              solde_total: filteredCaisses.reduce((total, c) => total + Number(c.solde || 0), 0),
            }}
            caisses={filteredCaisses}
            periode={periode}
            entreprise={entreprise}
          />

          <Reveal delay={0.3}>
            <DashboardFilters
              entreprise={entreprise}
              setEntreprise={setEntreprise}
              periode={periode}
              setPeriode={setPeriode}
              employe={employe}
              setEmploye={setEmploye}
              demandes={demandes}
              caisses={caisses}
            />
          </Reveal>

          <Reveal delay={0.36}>
            <RequestsTable demandes={demandesVisibles} />
          </Reveal>
    </div>
  );
}
