import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  FileDown,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  CalendarRange,
} from "lucide-react";

import { CompanyLogo } from "../../ui/DashboardKit";
import { Callout, EmptyState, PageHeader, Panel, SkeletonRows } from "../../ui/Kit";
import { Field } from "../../ui/Field";
import { inputClass, outlineBtnClass, primaryBtnClass } from "../../ui/styles";
import { companyFromName } from "../../../theme/companies";

const MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? `http://${window.location.hostname}:8000/api`;

export default function Rapport() {
  const [rapport, setRapport] = useState(null);
  const [entreprises, setEntreprises] = useState([]);

  const [periode, setPeriode] = useState("mois");
  const [dateDebutJour, setDateDebutJour] = useState("");
  const [dateDebutMois, setDateDebutMois] = useState("");
  const [dateDebutAnnee, setDateDebutAnnee] = useState("");
  const [dateFinJour, setDateFinJour] = useState("");
  const [dateFinMois, setDateFinMois] = useState("");
  const [dateFinAnnee, setDateFinAnnee] = useState("");

  const dateDebut =
    dateDebutJour && dateDebutMois && dateDebutAnnee
      ? `${dateDebutAnnee}-${String(dateDebutMois).padStart(2, "0")}-${String(dateDebutJour).padStart(2, "0")}`
      : "";

  const dateFin =
    dateFinJour && dateFinMois && dateFinAnnee
      ? `${dateFinAnnee}-${String(dateFinMois).padStart(2, "0")}-${String(dateFinJour).padStart(2, "0")}`
      : "";

  const [entrepriseId, setEntrepriseId] = useState("");
  const [type, setType] = useState("tout");

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const token = useMemo(() => localStorage.getItem("token"), []);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    }),
    [token],
  );

  useEffect(() => {
    if (!token) {
      setError("Session expirée, veuillez vous reconnecter.");
      return;
    }

    const chargerEntreprises = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/entreprises`, {
          headers,
        });
        setEntreprises(response.data);
      } catch (err) {
        console.error("Erreur chargement entreprises :", err);
        setError("Impossible de charger les entreprises.");
      }
    };

    chargerEntreprises();
  }, [headers, token]);

  const chargerRapport = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const params = {
        periode,
        type_mouvement: type,
      };

      if (entrepriseId) {
        params.entreprise_id = entrepriseId;
      }

      if (periode === "personnalise") {
        params.date_debut = dateDebut;
        params.date_fin = dateFin;
      }

      const response = await axios.get(`${API_BASE_URL}/rapports/mouvements`, {
        headers,
        params,
      });

      setRapport(response.data);
    } catch (err) {
      console.error("Erreur chargement rapport :", err);
      setError(
        err.response?.data?.message || "Impossible de générer le rapport.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerRapport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatMontant = (montant) => {
    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(Number(montant || 0));
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    chargerRapport();
  };

  // Le solde cumulé n'est fiable que si on affiche entrées ET sorties.
  // Filtré sur un seul type, on le masque pour éviter d'afficher un solde faux.
  const soldeFiable = type === "tout";

  const mouvementsParCaisse = useMemo(() => {
    if (!rapport?.mouvements) return {};

    const groupes = {};

    const tries = [...rapport.mouvements].sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );

    tries.forEach((mvt) => {
      if (!groupes[mvt.caisse]) {
        groupes[mvt.caisse] = {
          solde: Number(mvt.solde_avant ?? 0),
          lignes: [],
        };
      }

      const signe = mvt.type === "entree" ? 1 : -1;
      groupes[mvt.caisse].solde += signe * Number(mvt.montant);

      groupes[mvt.caisse].lignes.push({
        ...mvt,
        solde_apres: soldeFiable ? groupes[mvt.caisse].solde : null,
      });
    });

    return groupes;
  }, [rapport, soldeFiable]);

  const exporter = async (format) => {
    if (!token) return;

    setExporting(true);
    setError("");

    try {
      const params = {
        periode,
        type_mouvement: type,
      };

      if (entrepriseId) {
        params.entreprise_id = entrepriseId;
      }

      if (periode === "personnalise") {
        params.date_debut = dateDebut;
        params.date_fin = dateFin;
      }

      const url =
        format === "pdf"
          ? `${API_BASE_URL}/rapports/export/pdf`
          : `${API_BASE_URL}/rapports/export/excel`;

      const response = await axios.get(url, {
        headers,
        params,
        responseType: "blob",
      });

      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));

      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute(
        "download",
        format === "pdf" ? "rapport.pdf" : "rapport.xlsx",
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Erreur export :", err);
      setError("Impossible d'exporter le rapport.");
    } finally {
      setExporting(false);
    }
  };

  const soldeNet = rapport
    ? Number(rapport.total_entrees) - Number(rapport.total_sorties)
    : 0;

  const annees = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);
  const selectDate = `${inputClass} appearance-none px-3 text-center`;

  // Sélecteur jour / mois / année (mêmes états qu'avant)
  const champDate = ({ prefixe, jour, setJour, mois, setMois, annee, setAnnee }) => (
    <div className="flex gap-2">
      <select aria-label={`Jour de ${prefixe}`} value={jour} onChange={(e) => setJour(e.target.value)} className={selectDate} required>
        <option value="">Jour</option>
        {Array.from({ length: 31 }, (_, i) => i + 1).map((j) => (
          <option key={j} value={j}>
            {j}
          </option>
        ))}
      </select>
      <select aria-label={`Mois de ${prefixe}`} value={mois} onChange={(e) => setMois(e.target.value)} className={selectDate} required>
        <option value="">Mois</option>
        {MOIS.map((m, i) => (
          <option key={m} value={i + 1}>
            {m}
          </option>
        ))}
      </select>
      <select aria-label={`Année de ${prefixe}`} value={annee} onChange={(e) => setAnnee(e.target.value)} className={selectDate} required>
        <option value="">Année</option>
        {annees.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>
    </div>
  );

  const kpis = rapport
    ? [
        {
          libelle: "Total des entrées",
          emoji: "📥",
          aide: "Approvisionnements et remboursements reçus",
          valeur: rapport.total_entrees,
          Icone: TrendingUp,
          couleur: "text-emerald-600",
          fond: "from-emerald-50",
          barre: "bg-emerald-500",
        },
        {
          libelle: "Total des sorties",
          emoji: "📤",
          aide: "Demandes payées et prêts accordés",
          valeur: rapport.total_sorties,
          Icone: TrendingDown,
          couleur: "text-rose-600",
          fond: "from-rose-50",
          barre: "bg-rose-500",
        },
        {
          libelle: "Solde net de la période",
          emoji: soldeNet > 0 ? "📈" : soldeNet < 0 ? "📉" : "⚖️",
          aide:
            soldeNet > 0
              ? "Plus d'argent est entré qu'il n'en est sorti"
              : soldeNet < 0
                ? "Plus d'argent est sorti qu'il n'en est entré"
                : "Entrées et sorties s'équilibrent sur la période",
          valeur: soldeNet,
          Icone: Wallet,
          couleur: soldeNet >= 0 ? "text-brand-deep" : "text-rose-600",
          fond: "from-brand-soft",
          barre: soldeNet >= 0 ? "bg-brand" : "bg-rose-500",
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        emoji="📊"
        eyebrow="Analyse"
        title="Rapport financier"
        description="Suivez chaque mouvement d'argent des caisses (entrées et sorties) par entreprise et par période, puis exportez-le en Excel ou PDF."
      />

      <Panel
        emoji="⚙️"
        title="Paramètres du rapport"
        description="Choisissez ce que vous voulez analyser, puis cliquez sur « Générer le rapport »."
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <Field label="Période" emoji="🗓️" htmlFor="periode" hint="Fenêtre de temps couverte par le rapport.">
            <select id="periode" value={periode} onChange={(e) => setPeriode(e.target.value)} className={`${inputClass} appearance-none`}>
              <option value="jour">☀️ Aujourd'hui</option>
              <option value="semaine">📆 Cette semaine</option>
              <option value="mois">🗓️ Ce mois</option>
              <option value="personnalise">🎯 Personnalisée</option>
            </select>
          </Field>

          <Field label="Entreprise" emoji="🏢" htmlFor="entreprise" hint="Laissez « Toutes » pour une vue consolidée.">
            <select id="entreprise" value={entrepriseId} onChange={(e) => setEntrepriseId(e.target.value)} className={`${inputClass} appearance-none`}>
              <option value="">🌐 Toutes les entreprises</option>
              {entreprises.map((entreprise) => (
                <option key={entreprise.id} value={entreprise.id}>
                  {entreprise.nom}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Mouvements" emoji="🔀" htmlFor="type-mouvement" hint="Entrées = argent reçu · Sorties = argent dépensé.">
            <select id="type-mouvement" value={type} onChange={(e) => setType(e.target.value)} className={`${inputClass} appearance-none`}>
              <option value="tout">↕️ Entrées et sorties</option>
              <option value="entrees">📥 Entrées uniquement</option>
              <option value="sorties">📤 Sorties uniquement</option>
            </select>
          </Field>

          <div className="flex items-start lg:pt-[1.85rem]">
            <button type="submit" disabled={loading} className={`${primaryBtnClass} w-full`}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? "Génération…" : "Générer le rapport"}
            </button>
          </div>

          <AnimatePresence>
            {periode === "personnalise" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="grid gap-5 overflow-hidden md:col-span-2 md:grid-cols-2 lg:col-span-4"
              >
                <Field label="Date de début" emoji="🛫" required hint="Premier jour inclus dans le rapport.">
                  {champDate({ prefixe: "début", jour: dateDebutJour, setJour: setDateDebutJour, mois: dateDebutMois, setMois: setDateDebutMois, annee: dateDebutAnnee, setAnnee: setDateDebutAnnee })}
                </Field>
                <Field label="Date de fin" emoji="🛬" required hint="Dernier jour inclus dans le rapport.">
                  {champDate({ prefixe: "fin", jour: dateFinJour, setJour: setDateFinJour, mois: dateFinMois, setMois: setDateFinMois, annee: dateFinAnnee, setAnnee: setDateFinAnnee })}
                </Field>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </Panel>

      {error && <Callout tone="danger">{error}</Callout>}

      {loading && !rapport && <SkeletonRows rows={4} label="Génération du rapport…" />}

      {rapport && (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {kpis.map(({ libelle, emoji, aide, valeur, Icone, couleur, fond, barre }, i) => (
              <motion.div
                key={libelle}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className={`card relative overflow-hidden bg-linear-to-br ${fond} to-surface p-5`}
              >
                <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${barre}`} />
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                    <span aria-hidden className="text-lg">
                      {emoji}
                    </span>
                    {libelle}
                  </p>
                  <span className="grid size-9 place-items-center rounded-xl bg-surface shadow-sm ring-1 ring-line">
                    <Icone className={`h-4 w-4 ${couleur}`} />
                  </span>
                </div>
                <p className={`num mt-3 font-display text-3xl font-extrabold ${couleur}`}>
                  {formatMontant(valeur)}
                  <span className="ml-1 text-base font-semibold text-muted">FCFA</span>
                </p>
                <p className="mt-1 text-xs text-muted">{aide}</p>
              </motion.div>
            ))}
          </div>

          <div className="card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <span className="flex items-center gap-2 text-sm text-muted">
              <CalendarRange className="h-4 w-4 text-brand" />
              <span className="font-semibold text-ink">Période :</span>
              <span className="num">
                {formatDate(rapport.periode?.debut)} → {formatDate(rapport.periode?.fin)}
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden text-xs text-muted sm:inline">⬇️ Télécharger :</span>
              <button type="button" onClick={() => exporter("excel")} disabled={exporting} className={outlineBtnClass}>
                {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4 text-emerald-600" />}
                Excel
              </button>
              <button type="button" onClick={() => exporter("pdf")} disabled={exporting} className={primaryBtnClass}>
                {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                PDF
              </button>
            </div>
          </div>

          {!soldeFiable && (
            <Callout tone="warning" emoji="ℹ️">
              Le solde cumulé n'est pas affiché car un filtre « entrées uniquement » ou « sorties uniquement » est
              actif : il ne refléterait pas le vrai solde de caisse.
            </Callout>
          )}

          {Object.keys(mouvementsParCaisse).length === 0 ? (
            <div className="card">
              <EmptyState
                emoji="🍃"
                title="Aucun mouvement sur cette période"
                description="Essayez une période plus large ou une autre entreprise."
              />
            </div>
          ) : (
            Object.entries(mouvementsParCaisse).map(([nomCaisse, { lignes }], idx) => {
              const key = companyFromName(nomCaisse);
              return (
                <motion.section
                  key={nomCaisse}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.08, 0.3) }}
                  data-company={key ?? undefined}
                  className="card overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-line bg-linear-to-r from-brand-soft/70 to-surface px-5 py-4">
                    <h2 className="flex items-center gap-3 font-display text-lg font-bold text-ink">
                      {key ? (
                        <CompanyLogo companyKey={key} size={34} />
                      ) : (
                        <span aria-hidden className="text-xl">
                          🏦
                        </span>
                      )}
                      {nomCaisse}
                    </h2>
                    <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted ring-1 ring-line">
                      🧾 {lignes.length} mouvement{lignes.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-line bg-canvas/60">
                          {[
                            ["📅 Date", "text-left"],
                            ["🔀 Type", "text-left"],
                            ["📝 Libellé", "text-left"],
                            ["🔎 Détail source", "text-left"],
                            ["💵 Montant", "text-right"],
                            ["💰 Solde", "text-right"],
                          ].map(([t, align]) => (
                            <th
                              key={t}
                              className={`${align} whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted`}
                            >
                              {t}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {lignes.map((mvt) => (
                          <tr
                            key={mvt.id ?? `${mvt.caisse}-${mvt.date}-${mvt.montant}`}
                            className="border-b border-line/60 transition-colors last:border-0 hover:bg-brand-soft/40"
                          >
                            <td className="num whitespace-nowrap px-5 py-3 text-muted">{formatDate(mvt.date)}</td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  mvt.type === "entree" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                                }`}
                              >
                                {mvt.type === "entree" ? "📥 Entrée" : "📤 Sortie"}
                              </span>
                            </td>
                            <td className="px-5 py-3 font-medium text-ink">{mvt.libelle}</td>
                            <td className="px-5 py-3 text-xs italic text-muted">{mvt.detail_source ?? "—"}</td>
                            <td
                              className={`num whitespace-nowrap px-5 py-3 text-right font-semibold ${
                                mvt.type === "entree" ? "text-emerald-600" : "text-rose-600"
                              }`}
                            >
                              {mvt.type === "entree" ? "+ " : "− "}
                              {formatMontant(mvt.montant)} FCFA
                            </td>
                            <td className="num whitespace-nowrap px-5 py-3 text-right font-semibold text-ink">
                              {mvt.solde_apres === null ? "—" : `${formatMontant(mvt.solde_apres)} FCFA`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.section>
              );
            })
          )}
        </>
      )}
    </div>
  );
}
