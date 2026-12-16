import { BalanceCard, Reveal } from "../ui/DashboardKit";
import { companyFromName } from "../../theme/companies";

// Props inchangées : caisses (GreenPay, DA Digit All) et totalCaisses.
export default function StatsCards({ caisses = [], totalCaisses = 0 }) {
  const total = caisses.reduce((t, c) => t + Number(c.solde || 0), 0);
  const pluriel = totalCaisses > 1 ? "s" : "";

  return (
    <section aria-label="Soldes des caisses" className="space-y-4" translate="no">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-ink">
          <span aria-hidden>💳</span> Soldes des caisses
        </h2>
        {/* Un seul nœud texte : plus de fragments qui apparaissent/disparaissent */}
        <p className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">
          {`🏦 ${totalCaisses} caisse${pluriel} enregistrée${pluriel}`}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Reveal>
          <BalanceCard
            label="Solde total"
            value={total}
            emoji="🏦"
            caption="Cumul des caisses principales GreenPay et DA Digit All"
          />
        </Reveal>

        {caisses.map((caisse, i) => (
          <Reveal key={caisse.id ?? caisse.nom} delay={0.08 * (i + 1)}>
            <BalanceCard
              label={caisse.nom}
              value={Number(caisse.solde || 0)}
              companyKey={companyFromName(caisse.nom) ?? undefined}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
