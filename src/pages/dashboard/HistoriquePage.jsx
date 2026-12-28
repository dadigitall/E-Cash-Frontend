import { useEffect, useRef, useState } from "react";

import api from "../../services/api";
import ProofViewerModal from "../../components/manager/proofs/ProofViewerModal";
import SuiviDemande from "../../components/ui/SuiviDemande";
import { fcfa, Pagination } from "../../components/ui/DashboardKit";
import { Amount, Avatar, Callout, CompanyChip, EmptyState, PageHeader, SkeletonRows, StatusPill } from "../../components/ui/Kit";
import { formatDate, formatDateHeure, preuvesDe, STATUTS } from "../../components/ui/meta";
import { ghostBtnClass, inputClass } from "../../components/ui/styles";
import { useForceNeutralTheme } from "../../theme/CompanyThemeProvider";

const ONGLETS = [
  ["demandes", "📋 Demandes et justificatifs"],
  ["journal", "📜 Journal complet"],
];

const CATEGORIES = [
  ["", "Tout"],
  ["demandes", "Demandes"],
  ["argent", "Caisses et emprunts"],
  ["comptes", "Comptes"],
];

const EMOJIS = {
  demande_creee: "📝",
  demande_acceptee: "✅",
  demande_refusee: "🚫",
  justificatif_envoye: "📤",
  justificatif_valide: "🏁",
  justificatif_refuse: "❌",
  cloture_sans_justificatif: "🛡️",
  approvisionnement: "💵",
  emprunt: "🔄",
  remboursement: "↩️",
  caisse_creee: "🏦",
  compte_cree: "👤",
  compte_retire: "🚪",
};

// Recharge la liste quand les filtres ou la page changent ; ignore une réponse dépassée
function useListe(url, filtres, page) {
  const [etat, setEtat] = useState({ data: [], last_page: 1, total: 0, loading: true, error: "" });
  const dernier = useRef(0);
  const cle = JSON.stringify(filtres);

  useEffect(() => {
    const numero = ++dernier.current;
    // Petite attente pour ne pas interroger le serveur à chaque touche
    const attente = setTimeout(async () => {
      const params = { page, ...Object.fromEntries(Object.entries(JSON.parse(cle)).filter(([, v]) => v)) };
      try {
        const { data } = await api.get(url, { params });
        if (numero === dernier.current) {
          setEtat({ data: data.data ?? [], last_page: data.last_page ?? 1, total: data.total ?? 0, loading: false, error: "" });
        }
      } catch (err) {
        if (numero === dernier.current) {
          setEtat({ data: [], last_page: 1, total: 0, loading: false, error: err.response?.data?.message || "Impossible de charger l'historique." });
        }
      }
    }, 250);

    return () => clearTimeout(attente);
  }, [url, cle, page]);

  return etat;
}

function Demandes({ onVoir }) {
  const [filtres, setFiltres] = useState({ recherche: "", statut: "", entreprise_id: "" });
  const [page, setPage] = useState(1);
  const [ouverte, setOuverte] = useState(null);
  const [entreprises, setEntreprises] = useState([]);
  const { data, last_page, total, loading, error } = useListe("/demandes/historique", filtres, page);

  useEffect(() => {
    api.get("/entreprises").then((res) => setEntreprises(res.data)).catch(() => {});
  }, []);

  const filtrer = (champ) => (e) => {
    setFiltres((f) => ({ ...f, [champ]: e.target.value }));
    setPage(1);
  };

  return (
    <section className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <input aria-label="Rechercher" value={filtres.recherche} onChange={filtrer("recherche")} placeholder="🔎 Motif ou employé…" className={inputClass} />
        <select aria-label="Statut" value={filtres.statut} onChange={filtrer("statut")} className={inputClass}>
          <option value="">Tous les statuts</option>
          {Object.entries(STATUTS).map(([cle, s]) => (
            <option key={cle} value={cle}>{s.label}</option>
          ))}
        </select>
        <select aria-label="Entreprise" value={filtres.entreprise_id} onChange={filtrer("entreprise_id")} className={inputClass}>
          <option value="">Toutes les entreprises</option>
          {entreprises.map((e) => (
            <option key={e.id} value={e.id}>{e.nom}</option>
          ))}
        </select>
      </div>

      {error && <Callout tone="danger">{error}</Callout>}
      {loading && <SkeletonRows rows={3} label="Chargement de l'historique…" />}
      {!loading && !error && data.length === 0 && (
        <div className="card">
          <EmptyState emoji="🗂️" title="Aucune demande" description="Aucune demande ne correspond à ces filtres." />
        </div>
      )}

      <ul className="space-y-3">
        {data.map((demande) => {
          const nombre = preuvesDe(demande).length;
          const deplie = ouverte === demande.id;
          return (
            <li key={demande.id} className="card p-4 sm:p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-start gap-4">
                  <Avatar name={demande.user?.name} size={44} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-ink">{demande.user?.name ?? "Employé"}</h3>
                      <CompanyChip nom={demande.entreprise?.nom} size={18} />
                    </div>
                    <p className="mt-1 break-words text-ink/85">🎯 {demande.motif}</p>
                    <p className="mt-1 text-xs text-muted">
                      {formatDate(demande.created_at)}
                      {nombre > 0 && ` · 📎 ${nombre} justificatif${nombre > 1 ? "s" : ""}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-end">
                  <Amount value={demande.montant_estime} className="font-display text-xl font-extrabold text-ink" />
                  <StatusPill statut={demande.statut} size="sm" />
                  <button type="button" aria-expanded={deplie} onClick={() => setOuverte(deplie ? null : demande.id)} className={`${ghostBtnClass} px-3 py-1.5 text-sm`}>
                    {deplie ? "Masquer le détail" : "Voir le détail"}
                  </button>
                </div>
              </div>

              {deplie && (
                <div className="mt-4 border-t border-line pt-4">
                  <SuiviDemande demande={demande} onVoir={(preuve) => onVoir({ ...preuve, demande })} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <Pagination current={page} last={last_page} total={total} onChange={setPage} />
    </section>
  );
}

function Journal({ onVoir }) {
  const [filtres, setFiltres] = useState({ recherche: "", categorie: "" });
  const [page, setPage] = useState(1);
  const { data, last_page, total, loading, error } = useListe("/journal", filtres, page);

  const filtrer = (champ, valeur) => {
    setFiltres((f) => ({ ...f, [champ]: valeur }));
    setPage(1);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Type d'événement">
          {CATEGORIES.map(([valeur, libelle]) => (
            <button
              key={libelle}
              type="button"
              aria-pressed={filtres.categorie === valeur}
              onClick={() => filtrer("categorie", valeur)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                filtres.categorie === valeur ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line hover:bg-brand-soft"
              }`}
            >
              {libelle}
            </button>
          ))}
        </div>
        <input aria-label="Rechercher dans le journal" value={filtres.recherche} onChange={(e) => filtrer("recherche", e.target.value)} placeholder="🔎 Nom, motif, caisse…" className={`${inputClass} lg:max-w-xs`} />
      </div>

      {error && <Callout tone="danger">{error}</Callout>}
      {loading && <SkeletonRows rows={4} label="Chargement du journal…" />}
      {!loading && !error && data.length === 0 && (
        <div className="card">
          <EmptyState emoji="📜" title="Rien à afficher" description="Aucun événement ne correspond à ces filtres." />
        </div>
      )}

      {data.length > 0 && (
        <ul className="card divide-y divide-line">
          {data.map((e) => (
            <li key={e.ref} className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex min-w-0 items-start gap-3">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas ring-1 ring-line">
                  {EMOJIS[e.type] ?? "•"}
                </span>
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-ink">{e.titre}</p>
                  <p className="text-xs text-muted">
                    {formatDateHeure(e.date)}
                    {e.acteur ? ` · ${e.acteur}` : ""}
                  </p>
                  {e.detail && <p className="break-words text-sm text-ink/70">{e.detail}</p>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3 pl-12 sm:pl-0">
                {e.montant != null && <span className="num font-bold text-ink">{fcfa(e.montant)} FCFA</span>}
                {e.preuve_id && (
                  <button
                    type="button"
                    onClick={() => onVoir({ id: e.preuve_id, montant_declare: e.montant, demande: e.demande })}
                    className={`${ghostBtnClass} px-3 py-1.5 text-sm`}
                  >
                    📎 Voir
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pagination current={page} last={last_page} total={total} onChange={setPage} />
    </section>
  );
}

export default function HistoriquePage() {
  // Gestionnaire et superviseur voient les deux entreprises : thème neutre
  useForceNeutralTheme();

  const [onglet, setOnglet] = useState("demandes");
  const [preuve, setPreuve] = useState(null);

  return (
    <div className="space-y-6">
      <PageHeader
        emoji="🗂️"
        eyebrow="Historique"
        title="Tout ce qui s'est passé"
        description="Chaque demande avec ses justificatifs, et le journal des caisses, des emprunts et des comptes."
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Vue de l'historique">
        {ONGLETS.map(([cle, libelle]) => (
          <button
            key={cle}
            type="button"
            role="tab"
            aria-selected={onglet === cle}
            onClick={() => setOnglet(cle)}
            className={`rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
              onglet === cle ? "bg-ink text-white" : "bg-surface text-ink ring-1 ring-line hover:bg-brand-soft"
            }`}
          >
            {libelle}
          </button>
        ))}
      </div>

      {onglet === "demandes" ? <Demandes onVoir={setPreuve} /> : <Journal onVoir={setPreuve} />}

      <ProofViewerModal preuve={preuve} onClose={() => setPreuve(null)} />
    </div>
  );
}
