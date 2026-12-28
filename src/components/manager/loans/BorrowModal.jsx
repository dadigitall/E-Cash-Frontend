import { useEffect, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Select,
  SelectItem,
  Input,
} from "@heroui/react";

import { motion } from "framer-motion";
import { ArrowLeftRight } from "lucide-react";

import { CompanyLogo, fcfa } from "../../ui/DashboardKit";
import { Callout, EmojiBadge } from "../../ui/Kit";
import {
  heroGhostBtn,
  heroInput,
  heroModal,
  heroPrimaryBtn,
  heroSelect,
} from "../../ui/styles";
import { companyFromName } from "../../../theme/companies";

const Ico = ({ e }) => (
  <span aria-hidden className="text-base">
    {e}
  </span>
);

/* Schéma « caisse A → caisse B » avec les soldes après transfert */
function Apercu({ preteuse, emprunteuse, montant }) {
  const m = Number(montant) || 0;
  const bloc = (caisse, signe, titre) => {
    const key = companyFromName(caisse.entreprise?.nom ?? caisse.nom);
    const apres = Number(caisse.solde) + signe * m;
    return (
      <div data-company={key ?? undefined} className="min-w-0 flex-1 rounded-2xl bg-surface p-3 text-center ring-1 ring-line">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{titre}</p>
        <div className="mt-2 flex justify-center">
          {key ? (
            <CompanyLogo companyKey={key} size={36} />
          ) : (
            <span aria-hidden className="text-2xl">🏦</span>
          )}
        </div>
        <p className="mt-1.5 truncate text-sm font-semibold text-ink">{caisse.nom}</p>
        {m > 0 && (
          <p className={`num mt-0.5 text-xs font-bold ${signe < 0 ? (apres < 0 ? "text-rose-600" : "text-amber-700") : "text-emerald-700"}`}>
            → {fcfa(apres)} FCFA
          </p>
        )}
      </div>
    );
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 rounded-3xl bg-linear-to-br from-brand-soft to-accent-soft/60 p-3"
    >
      {bloc(preteuse, -1, "Prête")}
      <div className="flex flex-col items-center">
        <motion.span
          aria-hidden
          className="text-2xl"
          animate={{ x: [-6, 6, -6] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          💸
        </motion.span>
        {m > 0 && <span className="num text-[11px] font-bold text-ink">{fcfa(m)}</span>}
      </div>
      {bloc(emprunteuse, 1, "Reçoit")}
    </motion.div>
  );
}

// onSuccess(data) doit renvoyer une promesse : si elle échoue, le message
// d'erreur s'affiche dans la modale et celle-ci reste ouverte.
export default function BorrowModal({ isOpen, onClose, caisses, onSuccess }) {
  const [caissePreteuseId, setCaissePreteuseId] = useState("");
  const [caisseEmprunteuseId, setCaisseEmprunteuseId] = useState("");
  const [montant, setMontant] = useState("");
  const [motif, setMotif] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Formulaire vierge à chaque ouverture (sans ancienne saisie ni ancienne erreur)
  useEffect(() => {
    if (isOpen) {
      setCaissePreteuseId("");
      setCaisseEmprunteuseId("");
      setMontant("");
      setMotif("");
      setError("");
    }
  }, [isOpen]);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (!caissePreteuseId || !caisseEmprunteuseId) {
      setError("Veuillez sélectionner les deux caisses.");
      return;
    }

    if (caissePreteuseId === caisseEmprunteuseId) {
      setError(
        "La caisse prêteuse et la caisse emprunteuse doivent être différentes.",
      );
      return;
    }

    if (!montant || Number(montant) <= 0) {
      setError("Veuillez saisir un montant valide.");
      return;
    }

    if (!motif.trim()) {
      setError("Veuillez indiquer le motif de l'emprunt.");
      return;
    }

    try {
      setLoading(true);

      await onSuccess({
        caisse_preteuse_id: Number(caissePreteuseId),
        caisse_emprunteuse_id: Number(caisseEmprunteuseId),
        montant: Number(montant),
        motif: motif.trim(),
      });

      setCaissePreteuseId("");
      setCaisseEmprunteuseId("");
      setMontant("");
      setMotif("");
      setError("");

      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Impossible d'effectuer l'emprunt.",
      );
    } finally {
      setLoading(false);
    }
  }

  const items = (libelleSolde) =>
    caisses.map((caisse) => {
      const nom = caisse.entreprise?.nom ?? caisse.nom;
      return (
        <SelectItem
          key={String(caisse.id)}
          textValue={`Caisse ${nom} — Solde ${fcfa(caisse.solde)} FCFA`}
        >
          <div className="flex flex-col">
            <span className="font-medium">Caisse {nom}</span>
            <span className="text-xs text-muted">
              {libelleSolde} : {fcfa(caisse.solde)} FCFA
            </span>
          </div>
        </SelectItem>
      );
    });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement="center"
      scrollBehavior="inside"
      size="lg"
      classNames={heroModal}
    >
      <ModalContent>
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <ModalHeader className="flex items-start gap-4">
            <EmojiBadge emoji="🔄" size="md" />
            <div>
              <p className="font-display text-xl font-bold">Nouvel emprunt intercaisses</p>
              <p className="mt-0.5 font-sans text-sm font-normal text-muted">
                Une caisse prête de l'argent à une autre. L'emprunt restera « en cours » jusqu'à son remboursement.
              </p>
            </div>
          </ModalHeader>

          <ModalBody className="gap-4">
            {error && <Callout tone="danger">{error}</Callout>}

            <Select
              label="Caisse prêteuse"
              placeholder="Sélectionner la caisse qui prête"
              description="La caisse qui avance l'argent : son solde va diminuer."
              startContent={<Ico e="📤" />}
              variant="bordered"
              classNames={heroSelect}
              selectedKeys={
                caissePreteuseId
                  ? new Set([String(caissePreteuseId)])
                  : new Set()
              }
              onSelectionChange={(keys) => {
                const value = Array.from(keys)[0];
                setCaissePreteuseId(value || "");
              }}
            >
              {items("Solde")}
            </Select>

            <Select
              label="Caisse emprunteuse"
              placeholder="Sélectionner la caisse à approvisionner"
              description="La caisse qui reçoit l'argent et devra le rembourser."
              startContent={<Ico e="📥" />}
              variant="bordered"
              classNames={heroSelect}
              selectedKeys={
                caisseEmprunteuseId
                  ? new Set([String(caisseEmprunteuseId)])
                  : new Set()
              }
              onSelectionChange={(keys) => {
                const value = Array.from(keys)[0];
                setCaisseEmprunteuseId(value || "");
              }}
            >
              {items("Solde actuel")}
            </Select>

            {caissePreteuseId &&
              caisseEmprunteuseId &&
              caissePreteuseId !== caisseEmprunteuseId &&
              (() => {
                const p = caisses.find((c) => String(c.id) === String(caissePreteuseId));
                const e = caisses.find((c) => String(c.id) === String(caisseEmprunteuseId));
                return p && e ? <Apercu preteuse={p} emprunteuse={e} montant={montant} /> : null;
              })()}

            <Input
              type="number"
              label="Montant prêté"
              placeholder="Ex : 50000"
              description="Somme transférée, en FCFA. Elle ne doit pas dépasser le solde de la caisse prêteuse."
              startContent={<Ico e="💵" />}
              endContent={<span className="text-xs font-bold text-muted">FCFA</span>}
              variant="bordered"
              classNames={heroInput}
              value={montant}
              onValueChange={setMontant}
              min="1"
            />

            <Input
              label="Motif de l'emprunt"
              placeholder="Ex : Paiement urgent d'une demande de carburant"
              description="Pourquoi la caisse emprunteuse a besoin de ces fonds."
              startContent={<Ico e="📝" />}
              variant="bordered"
              classNames={heroInput}
              value={motif}
              onValueChange={setMotif}
            />
          </ModalBody>

          <ModalFooter>
            <Button variant="light" className={heroGhostBtn} onPress={onClose} type="button">
              Annuler
            </Button>

            <Button
              className={heroPrimaryBtn}
              type="submit"
              isLoading={loading}
              startContent={!loading && <ArrowLeftRight size={16} />}
            >
              Enregistrer l'emprunt
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
