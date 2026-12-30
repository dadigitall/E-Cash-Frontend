import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useCompany } from "../../theme/CompanyThemeProvider";
import { useAcceptedCelebration } from "../../hooks/useAcceptedCelebration";

import NewRequestForm from "../../components/requester/NewRequestForm";
import RequestHistory from "../../components/requester/RequestHistory";
import MoneyFlow from "../../components/ui/MoneyFlow";
import {
  HeroBanner,
  Pagination,
  Reveal,
  StatCard,
} from "../../components/ui/DashboardKit";
import { Callout, EmptyState, Panel } from "../../components/ui/Kit";
import { primaryBtnClass } from "../../components/ui/styles";
import { salutation } from "../../components/ui/meta";

// Même liste que Demande::STATUTS_ACTIFS côté serveur
const ACTIVE_STATUSES = ["en_attente", "acceptee", "preuve_envoyee", "preuve_rejetee"];

/* Le parcours d'une demande, expliqué simplement */
const PARCOURS = [
  ["📝", "Je demande", "Motif + montant estimé"],
  ["🔍", "Le gestionnaire décide", "Accepte ou refuse"],
  ["💵", "Je retire les fonds", "Depuis la caisse choisie"],
  ["🧾", "Je justifie", "Photo du reçu + montant réel"],
  ["🏁", "C'est clôturé", "Après vérification"],
];

export default function RequesterDashboard() {
  const ctx = useAuth();
  // Le contexte expose { auth: { user } } (ancienne forme : { user })
  const user = ctx?.auth?.user ?? ctx?.user?.user ?? ctx?.user;
  const { company } = useCompany();

  const [showForm, setShowForm] = useState(false);
  const [requests, setRequests] = useState([]);
  const [chargement, setChargement] = useState(true);
  // Donné par le serveur : une demande en cours par personne, par entreprise pour la secrétaire
  const [enCours, setEnCours] = useState(null);
  const [requestsPagination, setRequestsPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  // Billets qui entrent quand une demande acceptée n'a pas encore été fêtée
  const [moneyEvent, clearMoneyEvent] = useAcceptedCelebration(requests, user?.id);

  const prenom = user?.name?.split(" ")[0];
  const activeCount = enCours?.nombre ?? requests.filter((r) => ACTIVE_STATUSES.includes(r.statut)).length;
  const peutCreer = enCours?.peutCreer ?? activeCount === 0;
  const terminees = requests.filter((r) => r.statut === "terminee").length;
  const salut = salutation();

  // =====================================================
  // DEMANDES (seules données chargées côté employé)
  // =====================================================

  async function fetchRequests(page = 1) {
    try {
      const response = await api.get(`/demandes/mes-demandes?page=${page}`);

      setRequests(Array.isArray(response.data) ? response.data : (response.data.data ?? []));

      if (response.data.peut_creer !== undefined) {
        setEnCours({
          nombre: response.data.en_cours,
          entreprises: response.data.entreprises_en_cours,
          peutCreer: response.data.peut_creer,
        });
      }

      if (response.data.data) {
        setRequestsPagination({
          current_page: response.data.current_page ?? 1,
          last_page: response.data.last_page ?? 1,
          per_page: response.data.per_page ?? 10,
          total: response.data.total ?? 0,
        });
      }
    } catch (error) {
      console.error("Erreur récupération demandes :", error.response?.data || error);
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  async function addRequest() {
    await fetchRequests(1);
    setShowForm(false);
  }

  function changerPage(page) {
    if (page < 1 || page > requestsPagination.last_page) return;
    fetchRequests(page);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Reveal>
        <HeroBanner
          companyKey={company?.key}
          emoji="🧾"
          title={prenom ? `${salut.texte}, ${prenom} ${salut.emoji}` : "Mes dépenses"}
          subtitle={
            company
              ? `${company.nom} · Demandez des fonds et justifiez vos dépenses`
              : "Demandez des fonds et justifiez vos dépenses"
          }
        >
          {peutCreer && !showForm && (
            <motion.button
              type="button"
              onClick={() => setShowForm(true)}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="shine group inline-flex items-center gap-2.5 rounded-2xl bg-white px-6 py-3.5 font-bold text-brand-deep shadow-[0_18px_30px_-14px_rgba(0,0,0,0.45)]"
            >
              <span className="grid size-7 place-items-center rounded-lg bg-brand text-white transition-transform group-hover:rotate-90">
                <Plus size={17} strokeWidth={3} />
              </span>
              Nouvelle demande
            </motion.button>
          )}
        </HeroBanner>
      </Reveal>

      {/* ---------- Indicateurs personnels ---------- */}
      <Reveal delay={0.1}>
        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="En cours"
            hint="Jusqu'à la clôture ou au refus de la demande"
            value={activeCount}
            emoji="⏳"
            tone="amber"
          />
          <StatCard
            label="Clôturées"
            hint="Sur cette page de l'historique"
            value={terminees}
            emoji="🏁"
            tone="green"
          />
          <StatCard
            label="Au total"
            hint="Toutes vos demandes depuis le début"
            value={requestsPagination.total || requests.length}
            emoji="📚"
          />
        </section>
      </Reveal>

      <AnimatePresence>
        {showForm && (
          <motion.div
            key="formulaire"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <NewRequestForm
              entreprisesEnCours={enCours?.entreprises}
              onClose={() => setShowForm(false)}
              onAddRequest={addRequest}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!peutCreer && !showForm && (
        <Reveal delay={0.15}>
          <Callout
            tone="warning"
            emoji="⏳"
            title={enCours?.entreprises?.length > 1 ? "Une demande est en cours pour chaque entreprise" : "Une demande est déjà en cours"}
          >
            {enCours?.entreprises?.length > 1
              ? "Vous pourrez en créer une nouvelle dès que l'une d'elles sera terminée ou refusée."
              : "Vous pourrez créer une nouvelle demande lorsque celle-ci sera terminée ou refusée. Suivez sa progression ci-dessous."}
          </Callout>
        </Reveal>
      )}

      {/* ---------- Comment ça marche ---------- */}
      {!showForm && (
        <Reveal delay={0.18}>
          <section aria-label="Comment ça marche" className="card overflow-hidden p-5 sm:p-6">
            <p className="mb-4 flex items-center gap-2 font-display text-base font-bold text-ink">
              <span aria-hidden>🗺️</span> Comment ça marche ?
            </p>
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {PARCOURS.map(([e, titre, texte], i) => (
                <motion.li
                  key={titre}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.07 }}
                  className="group relative rounded-2xl bg-canvas/80 p-3.5 ring-1 ring-line/70 transition hover:-translate-y-1 hover:bg-brand-soft/60"
                >
                  <span className="absolute right-3 top-2.5 font-display text-xs font-extrabold text-brand/40">
                    {i + 1}
                  </span>
                  <span aria-hidden className="block text-2xl transition-transform group-hover:scale-125">
                    {e}
                  </span>
                  <p className="mt-2 text-sm font-bold leading-tight text-ink">{titre}</p>
                  <p className="mt-0.5 text-xs text-muted">{texte}</p>
                </motion.li>
              ))}
            </ol>
          </section>
        </Reveal>
      )}

      {/* ---------- Historique ---------- */}
      <Reveal delay={0.22}>
        <Panel
          emoji="📂"
          title="Mes demandes"
          description="Suivez chaque demande, de l'envoi à la clôture."
          count={requestsPagination.total || requests.length || undefined}
        >
          {!chargement && requests.length === 0 ? (
            <EmptyState
              emoji="🌱"
              title="Aucune demande pour l'instant"
              description="Besoin d'argent pour une mission, un achat ou un déplacement ? Créez votre première demande : le gestionnaire sera prévenu immédiatement."
              action={
                !showForm && (
                  <button type="button" onClick={() => setShowForm(true)} className={primaryBtnClass}>
                    <Plus size={18} /> Créer ma première demande
                  </button>
                )
              }
            />
          ) : (
            <RequestHistory
              requests={requests}
              loading={chargement}
              onProofUploaded={() => fetchRequests(requestsPagination.current_page)}
            />
          )}

          <Pagination
            current={requestsPagination.current_page}
            last={requestsPagination.last_page}
            total={requestsPagination.total}
            onChange={changerPage}
          />
        </Panel>
      </Reveal>

      <MoneyFlow event={moneyEvent} onDone={clearMoneyEvent} />
    </div>
  );
}
