import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus, Wallet } from "lucide-react";

import StatsCards from "../../components/manager/StatsCards";
import AlertSoldeInsuffisant from "../../components/manager/AlertSoldeInsuffisant";
import PendingRequests from "../../components/manager/requests/PendingRequests";
import HistorySection from "../../components/manager/history/HistorySection";
import QuickActions from "../../components/manager/actions/QuickActions";
import PendingProofs from "../../components/manager/proofs/PendingProofs";
import ProofViewerModal from "../../components/manager/proofs/ProofViewerModal";
import BorrowModal from "../../components/manager/loans/BorrowModal";
import AddRequesterModal from "../../components/users/AddRequesterModal";
import ChooseCaisseModal from "../../components/manager/requests/ChooseCaisseModal";
import SupplyCaisseModal from "../../components/manager/caisses/SupplyCaisseModal";
import MoneyFlow from "../../components/ui/MoneyFlow";
import { Pagination, Reveal } from "../../components/ui/DashboardKit";
import { useForceNeutralTheme } from "../../theme/CompanyThemeProvider";
import { useAuth } from "../../context/AuthContext";
import { PageHeader } from "../../components/ui/Kit";
import { toast } from "../../components/ui/toast";
import { accentBtnClass, primaryBtnClass } from "../../components/ui/styles";
import { dateDuJour, salutation } from "../../components/ui/meta";
import api from "../../services/api";

export default function ManagerDashboard() {
  // Le manager voit les deux entreprises : thème neutre
  useForceNeutralTheme();

  const { auth } = useAuth();
  const user = auth?.user;

  const location = useLocation();
  const isHistorique = location.pathname === "/dashboard/historique";

  const [caisses, setCaisses] = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [preuves, setPreuves] = useState([]);
  const [historique, setHistorique] = useState([]);
  const [historiquePage, setHistoriquePage] = useState(1);

  const [historiquePagination, setHistoriquePagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [isRequesterModalOpen, setIsRequesterModalOpen] = useState(false);
  const [isCaisseChoiceModalOpen, setIsCaisseChoiceModalOpen] = useState(false);
  const [isSupplyModalOpen, setIsSupplyModalOpen] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState(null);

  // Preuve affichée dans la fenêtre
  const [selectedProof, setSelectedProof] = useState(null);

  // Animation des billets : { id, direction: "in" | "out", amount, label }
  const [moneyFlow, setMoneyFlow] = useState(null);

  // =====================================================
  // CHARGEMENT DES DONNÉES
  // =====================================================

  useEffect(() => {
    if (isHistorique) {
      fetchHistorique();
    } else {
      fetchDashboard();
    }
  }, [isHistorique]);

  const toList = (data) => (Array.isArray(data) ? data : (data?.data ?? []));

  // La liste est paginée côté serveur : sans lire toutes les pages, les demandes
  // au-delà des 20 plus récentes restaient invisibles.
  async function chargerDemandes() {
    const premiere = await api.get("/demandes/en-attente");
    const suivantes = await Promise.all(
      Array.from({ length: (premiere.data?.last_page ?? 1) - 1 }, (_, i) =>
        api.get(`/demandes/en-attente?page=${i + 2}`),
      ),
    );
    return { data: [premiere, ...suivantes].flatMap((res) => toList(res.data)) };
  }

  async function fetchDashboard() {
    // allSettled : une route qui échoue ne bloque plus les deux autres
    const [caissesRes, demandesRes, preuvesRes] = await Promise.allSettled([
      api.get("/caisses"),
      chargerDemandes(),
      api.get("/preuves/en-attente"),
    ]);

    const lire = (res, route) => {
      if (res.status === "fulfilled") return toList(res.value.data);

      console.error(
        `Erreur ${route} :`,
        res.reason?.response?.status,
        res.reason?.response?.data ?? res.reason,
      );
      return [];
    };

    setCaisses(lire(caissesRes, "/caisses"));
    setDemandes(lire(demandesRes, "/demandes/en-attente"));
    setPreuves(lire(preuvesRes, "/preuves/en-attente"));
  }

  // =====================================================
  // HISTORIQUE
  // =====================================================

  async function fetchHistorique(page = 1) {
    try {
      const response = await api.get(`/demandes/historique?page=${page}`);

      setHistorique(toList(response.data));

      setHistoriquePagination({
        current_page: response.data.current_page ?? 1,
        last_page: response.data.last_page ?? 1,
        per_page: response.data.per_page ?? 10,
        total: response.data.total ?? 0,
      });

      setHistoriquePage(response.data.current_page ?? 1);
    } catch (error) {
      console.error("Erreur récupération historique :", error);
    }
  }

  // =====================================================
  // DEMANDES
  // =====================================================

  async function handleValidateWithoutProof(id, commentaire) {
    try {
      await api.post(`/demandes/${id}/valider-sans-preuve`, {
        commentaire_validation: commentaire,
      });

      await fetchDashboard();
      toast.success("Demande validée sans justificatif", "Votre commentaire a été enregistré.");
    } catch (error) {
      console.error(error);
      console.error(error.response?.data);

      toast.error(
        "Validation impossible",
        error.response?.data?.message ||
          "Impossible de valider cette demande sans preuve.",
      );
      throw error; // pour que la modal affiche l'erreur et arrête le loading
    }
  }

  function handleAccept(id) {
    const demande = demandes.find((d) => d.id === id);
    if (!demande) return;

    setSelectedDemande(demande);
    setIsCaisseChoiceModalOpen(true);
  }

  async function handleConfirmAccept(id, caisseId) {
    // Montant gardé avant que selectedDemande soit remis à null
    const montant = Number(
      selectedDemande?.montant ??
        selectedDemande?.montant_estime ??
        demandes.find((d) => d.id === id)?.montant_estime ??
        0,
    );

    try {
      await api.post(`/demandes/${id}/accepter`, { caisse_id: caisseId });

      await fetchDashboard();

      setIsCaisseChoiceModalOpen(false);
      setSelectedDemande(null);

      // Billets qui sortent de la caisse
      setMoneyFlow({
        id: Date.now(),
        direction: "out",
        amount: montant,
        label: "Demande acceptée",
      });
    } catch (error) {
      console.error("Erreur :", error);
      toast.error(
        "Acceptation impossible",
        error.response?.data?.message || "La demande n'a pas pu être acceptée.",
      );

      throw error; // pour que le loading de la modal s'arrête proprement
    }
  }

  async function handleReject(id) {
    try {
      await api.post(`/demandes/${id}/rejeter`);

      await fetchDashboard();
      toast.info("Demande refusée", "L'employé sera informé de votre décision.");
    } catch (error) {
      console.error(error);
      toast.error("Refus impossible", error.response?.data?.message || "Réessayez dans un instant.");
    }
  }

  // =====================================================
  // PREUVES
  // =====================================================

  async function handleValidateProof(id) {
    try {
      await api.post(`/preuves/${id}/valider`);

      await fetchDashboard();
      toast.success("Justificatif validé", "La dépense est clôturée.");
    } catch (error) {
      console.error(error);
      toast.error("Validation impossible", error.response?.data?.message || "Réessayez dans un instant.");
    }
  }

  async function handleRejectProof(id) {
    try {
      await api.post(`/preuves/${id}/rejeter`);

      await fetchDashboard();
      toast.info("Justificatif rejeté", "L'employé devra en déposer un nouveau.");
    } catch (error) {
      console.error(error);
      toast.error("Rejet impossible", error.response?.data?.message || "Réessayez dans un instant.");
    }
  }

  // =====================================================
  // EMPRUNT
  // =====================================================

  async function handleBorrow(data) {
    try {
      await api.post("/emprunts", data);

      await fetchDashboard();

      toast.success("Emprunt enregistré", "Les fonds ont été transférés entre les caisses.");
    } catch (error) {
      console.error("Erreur emprunt :", error);
      console.error(error.response?.data);

      throw error;
    }
  }

  // =====================================================
  // APPROVISIONNEMENT
  // =====================================================

  async function handleSupply(caisseId, donneesApprovisionnement) {
    try {
      await api.post(
        `/caisses/${caisseId}/approvisionner`,
        donneesApprovisionnement,
      );

      await fetchDashboard();
      setIsSupplyModalOpen(false);

      // Billets qui entrent dans la caisse (pas d'alert : elle bloquerait l'animation).
      // Adaptez "montant" au nom exact du champ envoyé par SupplyCaisseModal.
      setMoneyFlow({
        id: Date.now(),
        direction: "in",
        amount: Number(
          donneesApprovisionnement?.montant ??
            donneesApprovisionnement?.amount ??
            0,
        ),
        label: "Caisse approvisionnée",
      });
      toast.success("Caisse approvisionnée", "Le nouveau solde est déjà à jour.");
    } catch (error) {
      console.error("Erreur approvisionnement :", error);
      console.error(error.response?.data);
      throw error;
    }
  }

  // =====================================================
  // AFFICHAGE
  // =====================================================

  const salut = salutation();
  const prenom = (user?.name ?? "").trim().split(/\s+/)[0];

  // Raccourcis « à faire » : défilent jusqu'à la section concernée
  const aFaire = [
    {
      id: "demandes-a-traiter",
      emoji: "⏳",
      valeur: demandes.length,
      libelle: demandes.length > 1 ? "demandes à traiter" : "demande à traiter",
      urgent: demandes.length > 0,
    },
    {
      id: "preuves-a-verifier",
      emoji: "🧾",
      valeur: preuves.length,
      libelle: preuves.length > 1 ? "justificatifs à vérifier" : "justificatif à vérifier",
      urgent: preuves.length > 0,
    },
    {
      id: "soldes-caisses",
      emoji: "💰",
      valeur: caisses.length,
      libelle: caisses.length > 1 ? "caisses suivies" : "caisse suivie",
      urgent: false,
    },
  ];

  const allerA = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="space-y-8">
      {isHistorique ? (
        // ==========================================
        // PAGE HISTORIQUE
        // ==========================================

        <section className="space-y-6">
          <PageHeader
            emoji="🗂️"
            eyebrow="Espace gestionnaire"
            title="Historique des demandes"
            description="Toutes les demandes déjà traitées par l'équipe, des plus récentes aux plus anciennes."
          />

          <Reveal delay={0.08}>
            <HistorySection demandes={historique} />
          </Reveal>

          <Pagination
            current={historiquePage}
            last={historiquePagination.last_page}
            total={historiquePagination.total}
            onChange={fetchHistorique}
          />
        </section>
      ) : (
        // ==========================================
        // DASHBOARD PRINCIPAL
        // ==========================================

        <>
          <PageHeader
            emoji="🧮"
            eyebrow={`Espace gestionnaire · ${dateDuJour()}`}
            title={prenom ? `${salut.texte}, ${prenom} ${salut.emoji}` : "Tableau de bord"}
            description="Validez les demandes, vérifiez les justificatifs et gardez les caisses bien remplies."
            actions={
              <>
                <button
                  type="button"
                  onClick={() => setIsSupplyModalOpen(true)}
                  className={accentBtnClass}
                >
                  <Wallet size={18} />
                  Approvisionner
                </button>
                <button
                  type="button"
                  onClick={() => setIsRequesterModalOpen(true)}
                  className={primaryBtnClass}
                >
                  <UserPlus size={18} />
                  Ajouter un utilisateur
                </button>
              </>
            }
          />

          {/* ---------- À faire aujourd'hui ---------- */}
          <Reveal delay={0.05}>
            <nav aria-label="À faire aujourd'hui" className="grid gap-3 sm:grid-cols-3">
              {aFaire.map((t, i) => (
                <motion.button
                  key={t.id}
                  type="button"
                  onClick={() => allerA(t.id)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className={`group flex items-center gap-4 rounded-3xl p-4 text-left transition ${
                    t.urgent
                      ? "bg-linear-to-br from-accent-soft to-surface ring-2 ring-accent/40"
                      : "card"
                  }`}
                >
                  <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-2xl shadow-sm ring-1 ring-line">
                    {t.urgent && (
                      <span className="absolute -right-1 -top-1 size-3 rounded-full bg-rose-500 ring-2 ring-surface">
                        <span className="absolute inset-0 animate-ping rounded-full bg-rose-400" />
                      </span>
                    )}
                    <span aria-hidden className="transition-transform group-hover:scale-125">
                      {t.emoji}
                    </span>
                  </span>
                  <span>
                    <span className="num block font-display text-3xl font-extrabold leading-none text-ink">
                      {t.valeur}
                    </span>
                    <span className="text-sm font-medium text-muted">{t.libelle}</span>
                  </span>
                  <span aria-hidden className="ml-auto text-muted transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </motion.button>
              ))}
            </nav>
          </Reveal>

          <div id="soldes-caisses" className="scroll-mt-28">
            <StatsCards caisses={caisses} totalCaisses={caisses.length} />
          </div>

          <Reveal delay={0.1}>
            <AlertSoldeInsuffisant />
          </Reveal>

          <Reveal delay={0.15}>
            <div id="demandes-a-traiter" className="scroll-mt-28">
              <PendingRequests
                demandes={demandes}
                onAccept={handleAccept}
                onValidateWithoutProof={handleValidateWithoutProof}
                onReject={handleReject}
              />
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div id="preuves-a-verifier" className="scroll-mt-28">
              <PendingProofs
                preuves={preuves}
                onValidate={handleValidateProof}
                onReject={handleRejectProof}
                onView={setSelectedProof}
              />
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <QuickActions
              onBorrow={() => setIsBorrowModalOpen(true)}
              onSupply={() => setIsSupplyModalOpen(true)}
            />
          </Reveal>

          <SupplyCaisseModal
            isOpen={isSupplyModalOpen}
            onClose={() => setIsSupplyModalOpen(false)}
            caisses={caisses}
            onSuccess={handleSupply}
          />

          <BorrowModal
            isOpen={isBorrowModalOpen}
            onClose={() => setIsBorrowModalOpen(false)}
            caisses={caisses}
            onSuccess={handleBorrow}
          />

          <AddRequesterModal
            isOpen={isRequesterModalOpen}
            onClose={() => setIsRequesterModalOpen(false)}
          />

          <ChooseCaisseModal
            isOpen={isCaisseChoiceModalOpen}
            onClose={() => {
              setIsCaisseChoiceModalOpen(false);
              setSelectedDemande(null);
            }}
            demande={selectedDemande}
            caisses={caisses}
            onConfirm={handleConfirmAccept}
          />

          <ProofViewerModal
            preuve={selectedProof}
            onClose={() => setSelectedProof(null)}
            onValidate={handleValidateProof}
            onReject={handleRejectProof}
          />
        </>
      )}

      <MoneyFlow event={moneyFlow} onDone={() => setMoneyFlow(null)} />
    </div>
  );
}
