import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CalendarDays, Undo2 } from "lucide-react";

import { CompanyLogo, Pagination, Reveal, fcfa } from "../../ui/DashboardKit";
import { EmptyState, SkeletonRows } from "../../ui/Kit";
import { formatDate } from "../../ui/meta";
import { outlineBtnClass } from "../../ui/styles";
import { companyFromName } from "../../../theme/companies";

const PAR_PAGE = 10;

function Caisse({ caisse }) {
  const key = companyFromName(caisse?.entreprise?.nom ?? caisse?.nom);

  return (
    <span className="flex min-w-0 items-center gap-2">
      {key ? (
        <CompanyLogo companyKey={key} size={34} />
      ) : (
        <span aria-hidden className="grid size-[34px] place-items-center rounded-xl bg-brand-soft">🏦</span>
      )}
      <span className="truncate font-semibold text-ink">{caisse?.nom}</span>
    </span>
  );
}

export default function LoanList({ emprunts, onRepay, loading = false }) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(emprunts.length / PAR_PAGE));

  const empruntsPage = emprunts.slice((page - 1) * PAR_PAGE, page * PAR_PAGE);

  // Revenir à la page 1 si la liste change (ex : après un remboursement)
  useEffect(() => {
    setPage(1);
  }, [emprunts.length]);

  if (loading) {
    return <SkeletonRows rows={3} label="Chargement des emprunts…" />;
  }

  if (emprunts.length === 0) {
    return (
      <EmptyState
        compact
        emoji="🤝"
        title="Aucun emprunt enregistré"
        description="Les prêts entre caisses apparaîtront ici. Lancez-en un depuis le tableau de bord, bouton « Emprunt intercaisses »."
      />
    );
  }

  return (
    <div className="space-y-4">
      {empruntsPage.map((emprunt, i) => {
        const preteuse = emprunt.caisse_preteuse || emprunt.caissePreteuse;
        const emprunteuse =
          emprunt.caisse_emprunteuse || emprunt.caisseEmprunteuse;

        const estEnCours =
          emprunt.statut === "en_cours" || emprunt.statut === "en cours";

        const date = formatDate(emprunt.date_emprunt ?? emprunt.created_at, {
          day: "numeric",
          month: "long",
          year: "numeric",
        });

        return (
          <Reveal key={emprunt.id} delay={Math.min(i * 0.04, 0.3)}>
            <article
              className={`relative overflow-hidden rounded-3xl border bg-surface p-5 transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-26px_var(--glow)] ${
                estEnCours ? "border-amber-200" : "border-line"
              }`}
            >
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-1.5 ${estEnCours ? "bg-amber-400" : "bg-emerald-500"}`}
              />
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <Caisse caisse={preteuse} />
                    <span className="relative flex w-14 shrink-0 items-center" aria-label="prête à">
                      <span className="h-0.5 w-full rounded-full bg-linear-to-r from-line via-brand/40 to-line" />
                      {estEnCours && (
                        <motion.span
                          aria-hidden
                          className="absolute top-1/2 -translate-y-1/2 text-sm"
                          animate={{ left: ["0%", "80%"] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                        >
                          💸
                        </motion.span>
                      )}
                      <span aria-hidden className="absolute -right-1 top-1/2 -translate-y-1/2 text-xs text-brand">▶</span>
                    </span>
                    <Caisse caisse={emprunteuse} />
                  </div>

                  {emprunt.motif && (
                    <p className="mt-3 text-ink/85">
                      <span aria-hidden>📝</span> {emprunt.motif}
                    </p>
                  )}
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                    <CalendarDays size={14} /> {date}
                  </p>
                </div>

                <div className="text-right">
                  <p className="num font-display text-xl font-extrabold text-ink">
                    {fcfa(emprunt.montant)} <span className="text-sm font-semibold text-muted">FCFA</span>
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3.5 py-1 text-sm font-semibold ${
                      estEnCours
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {estEnCours ? "⏳ En cours" : "✅ Remboursé"}
                  </span>
                </div>
              </div>

              {estEnCours && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-amber-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-amber-900/80">
                    💡 Cliquez une fois l'argent rendu à la caisse prêteuse.
                  </p>
                  <button
                    type="button"
                    onClick={() => onRepay(emprunt.id)}
                    className={`${outlineBtnClass} shrink-0`}
                  >
                    <Undo2 size={16} /> Rembourser
                  </button>
                </div>
              )}
            </article>
          </Reveal>
        );
      })}

      <Pagination
        current={page}
        last={totalPages}
        total={emprunts.length}
        onChange={setPage}
      />
    </div>
  );
}
