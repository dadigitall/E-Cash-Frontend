import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

import {
  BalanceCard,
  CompanyLogo,
  Reveal,
  StatCard,
  fcfa,
} from "../../ui/DashboardKit";
import { companyFromName } from "../../../theme/companies";

// Props inchangées : stats { solde_total, entrees_mois, sorties_mois } et caisses.
export default function KPIGrid({ stats = {}, caisses = [] }) {
  const solde = Number(stats.solde_total || 0);
  const entrees = Number(stats.entrees_mois || 0);
  const sorties = Number(stats.sorties_mois || 0);
  const ratio = entrees > 0 ? Math.round((sorties / entrees) * 100) : null;

  return (
    <section aria-label="Indicateurs du mois" className="space-y-4">
      <div className="grid gap-4 md:grid-cols-[1.25fr_1fr_1fr]">
        <Reveal>
          <BalanceCard
            label="Solde total"
            emoji="🏦"
            caption="Somme de toutes les caisses, toutes entreprises confondues"
            value={solde}
            ratio={ratio}
            ratioLabel={
              ratio != null
                ? `Les sorties représentent ${ratio} % des entrées du mois`
                : undefined
            }
          />
        </Reveal>
        <Reveal delay={0.08}>
          <StatCard
            label="Entrées du mois"
            value={entrees}
            unit="FCFA"
            icon={ArrowDownLeft}
            emoji="📥"
            tone="green"
            hint="Approvisionnements et remboursements reçus"
          />
        </Reveal>
        <Reveal delay={0.16}>
          <StatCard
            label="Sorties du mois"
            value={sorties}
            unit="FCFA"
            icon={ArrowUpRight}
            emoji="📤"
            tone="red"
            hint="Demandes payées et prêts accordés"
          />
        </Reveal>
      </div>

      {caisses.length > 0 && (
        <Reveal delay={0.24}>
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink">
            <span aria-hidden>🗃️</span> Détail par caisse
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {caisses.map((caisse) => {
              const key = companyFromName(caisse.entreprise?.nom ?? caisse.nom);
              return (
                <li
                  key={caisse.id ?? caisse.nom}
                  data-company={key ?? undefined}
                  className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-26px_var(--glow)]"
                >
                  {key ? (
                    <CompanyLogo companyKey={key} size={44} />
                  ) : (
                    <span aria-hidden className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-xl">🏦</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">
                      {caisse.nom}
                    </p>
                    <p className="text-sm text-muted">{Number(caisse.solde) > 0 ? "💳 Solde actuel" : "🪫 Caisse vide"}</p>
                  </div>
                  <p className="font-bold tabular-nums text-brand">
                    {fcfa(caisse.solde)}{" "}
                    <small className="font-semibold text-muted">FCFA</small>
                  </p>
                </li>
              );
            })}
          </ul>
        </Reveal>
      )}
    </section>
  );
}
