import { useState, useEffect } from "react";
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
import { ArrowRight, Wallet } from "lucide-react";

import { CompanyLogo, fcfa } from "../../ui/DashboardKit";
import { Callout, EmojiBadge } from "../../ui/Kit";
import {
  heroGhostBtn,
  heroInput,
  heroModal,
  heroPrimaryBtn,
  heroSelect,
} from "../../ui/styles";

const Ico = ({ e }) => (
  <span aria-hidden className="text-base">
    {e}
  </span>
);
import { companyFromName } from "../../../theme/companies";

export default function SupplyCaisseModal({
  isOpen,
  onClose,
  caisses,
  onSuccess,
}) {
  const [selectedCaisseId, setSelectedCaisseId] = useState("");
  const [montant, setMontant] = useState("");
  const [motif, setMotif] = useState("");
  const [sourceType, setSourceType] = useState("");
  const [compteBancaire, setCompteBancaire] = useState("");
  const [modeReglement, setModeReglement] = useState("");
  const [numeroCheque, setNumeroCheque] = useState("");
  const [deposePar, setDeposePar] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedCaisseId("");
      setMontant("");
      setMotif("");
      setSourceType("");
      setCompteBancaire("");
      setModeReglement("");
      setNumeroCheque("");
      setDeposePar("");
      setError("");
    }
  }, [isOpen]);

  const selectedCaisse = caisses.find(
    (c) => String(c.id) === String(selectedCaisseId),
  );
  const selectedKey = selectedCaisse
    ? companyFromName(selectedCaisse.entreprise?.nom ?? selectedCaisse.nom)
    : null;

  async function handleSubmit() {
    setError("");

    if (!selectedCaisseId) {
      setError("Veuillez choisir une caisse.");
      return;
    }
    if (!montant || Number(montant) <= 0) {
      setError("Veuillez indiquer un montant valide.");
      return;
    }
    if (!sourceType) {
      setError("Veuillez préciser la nature de la source.");
      return;
    }
    if (sourceType === "directe" && !compteBancaire) {
      setError("Veuillez indiquer le compte bancaire.");
      return;
    }
    if (sourceType === "indirecte" && !modeReglement) {
      setError("Veuillez préciser le mode de règlement.");
      return;
    }
    if (modeReglement === "cheque" && !numeroCheque) {
      setError("Veuillez indiquer le numéro de chèque.");
      return;
    }
    if (modeReglement === "espece" && !deposePar) {
      setError("Veuillez indiquer le nom du déposant.");
      return;
    }

    const donnees = {
      montant: Number(montant),
      motif: motif || undefined,
      source_type: sourceType,
      ...(sourceType === "directe" && { compte_bancaire: compteBancaire }),
      ...(sourceType === "indirecte" && {
        mode_reglement: modeReglement,
        ...(modeReglement === "cheque" && { numero_cheque: numeroCheque }),
        ...(modeReglement === "espece" && { depose_par: deposePar }),
      }),
    };

    setLoading(true);
    try {
      await onSuccess(selectedCaisseId, donnees);
      setSelectedCaisseId("");
      setMontant("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors de l'approvisionnement.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onClose}
      placement="center"
      scrollBehavior="inside"
      classNames={heroModal}
    >
      <ModalContent>
        <ModalHeader className="flex items-start gap-4">
          <EmojiBadge emoji="💰" size="md" />
          <div>
            <p className="font-display text-xl font-bold">Approvisionner une caisse</p>
            <p className="mt-0.5 font-sans text-sm font-normal text-muted">
              Ajoutez des fonds et indiquez leur provenance : chaque entrée est tracée dans le rapport.
            </p>
          </div>
        </ModalHeader>

        <ModalBody className="gap-4">
          <Select
            label="Caisse à alimenter"
            placeholder="Choisir la caisse"
            description="La caisse qui recevra l'argent. Son solde augmentera immédiatement."
            startContent={<Ico e="🏦" />}
            variant="bordered"
            classNames={heroSelect}
            selectedKeys={selectedCaisseId ? [String(selectedCaisseId)] : []}
            onSelectionChange={(keys) =>
              setSelectedCaisseId(Array.from(keys)[0] ?? "")
            }
          >
            {caisses.map((caisse) => (
              <SelectItem key={String(caisse.id)} value={String(caisse.id)}>
                {caisse.nom}
              </SelectItem>
            ))}
          </Select>

          {selectedCaisse && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              data-company={selectedKey ?? undefined}
              className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-brand-soft to-surface p-3.5 ring-1 ring-brand/15"
            >
              {selectedKey && (
                <CompanyLogo companyKey={selectedKey} size={40} />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">
                  {selectedCaisse.nom}
                </p>
                <p className="text-sm text-muted">Solde actuel</p>
              </div>
              <p className="font-bold tabular-nums text-brand-deep">
                {fcfa(selectedCaisse.solde)} FCFA
              </p>
            </motion.div>
          )}

          <Input
            label="Montant à ajouter"
            placeholder="Ex : 150000"
            description="Somme versée dans la caisse, en FCFA."
            startContent={<Ico e="💵" />}
            endContent={<span className="text-xs font-bold text-muted">FCFA</span>}
            type="number"
            variant="bordered"
            classNames={heroInput}
            value={montant}
            onValueChange={setMontant}
          />

          <Input
            label="Motif (facultatif)"
            placeholder="Ex : Fonds de roulement de décembre"
            description="Pourquoi cet apport ? Utile pour relire le rapport plus tard."
            startContent={<Ico e="📝" />}
            variant="bordered"
            classNames={heroInput}
            value={motif}
            onValueChange={setMotif}
          />

          <Select
            label="Provenance des fonds"
            placeholder="D'où vient l'argent ?"
            description="Directe : retrait ou virement bancaire. Indirecte : argent remis par un membre du personnel."
            startContent={<Ico e="🧭" />}
            variant="bordered"
            classNames={heroSelect}
            selectedKeys={sourceType ? [sourceType] : []}
            onSelectionChange={(keys) => {
              setSourceType(Array.from(keys)[0] ?? "");
              setModeReglement("");
              setNumeroCheque("");
              setDeposePar("");
              setCompteBancaire("");
            }}
          >
            <SelectItem key="directe" value="directe">
              🏛️ Directe (depuis la banque)
            </SelectItem>
            <SelectItem key="indirecte" value="indirecte">
              🤝 Indirecte (venant du personnel)
            </SelectItem>
          </Select>

          {sourceType === "directe" && (
            <Input
              label="Compte bancaire"
              placeholder="Ex : BOA 0123 4567 8901"
              description="Banque et numéro (ou libellé) du compte d'où proviennent les fonds."
              startContent={<Ico e="🏛️" />}
              variant="bordered"
              classNames={heroInput}
              value={compteBancaire}
              onValueChange={setCompteBancaire}
            />
          )}

          {sourceType === "indirecte" && (
            <Select
              label="Mode de règlement"
              placeholder="Chèque ou espèces ?"
              description="Comment l'argent a été remis à la caisse."
              startContent={<Ico e="💳" />}
              variant="bordered"
              classNames={heroSelect}
              selectedKeys={modeReglement ? [modeReglement] : []}
              onSelectionChange={(keys) => {
                setModeReglement(Array.from(keys)[0] ?? "");
                setNumeroCheque("");
                setDeposePar("");
              }}
            >
              <SelectItem key="cheque" value="cheque">
                🧾 Chèque
              </SelectItem>
              <SelectItem key="espece" value="espece">
                💵 Espèces
              </SelectItem>
            </Select>
          )}

          {modeReglement === "cheque" && (
            <Input
              label="Numéro de chèque"
              placeholder="Ex : 0004521"
              description="Le numéro imprimé en bas du chèque."
              startContent={<Ico e="🔢" />}
              variant="bordered"
              classNames={heroInput}
              value={numeroCheque}
              onValueChange={setNumeroCheque}
            />
          )}

          {modeReglement === "espece" && (
            <Input
              label="Déposé par"
              placeholder="Ex : Moussa Diallo"
              description="Nom complet de la personne (généralement le DG) qui a remis les espèces."
              startContent={<Ico e="🙋" />}
              variant="bordered"
              classNames={heroInput}
              value={deposePar}
              onValueChange={setDeposePar}
            />
          )}

          {selectedCaisse && montant && Number(montant) > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-200"
            >
              <div>
                <p className="text-xs font-medium text-emerald-800/80">Solde actuel</p>
                <p className="num font-semibold text-ink">{fcfa(selectedCaisse.solde)} FCFA</p>
              </div>
              <ArrowRight className="text-emerald-600" />
              <div className="text-right">
                <p className="text-xs font-medium text-emerald-800/80">📈 Nouveau solde</p>
                <p className="num font-display text-lg font-extrabold text-emerald-700">
                  {fcfa(Number(selectedCaisse.solde) + Number(montant))} FCFA
                </p>
              </div>
            </motion.div>
          )}

          {error && <Callout tone="danger">{error}</Callout>}
        </ModalBody>

        <ModalFooter>
          <Button variant="light" className={heroGhostBtn} onPress={onClose}>
            Annuler
          </Button>
          <Button
            className={heroPrimaryBtn}
            isLoading={loading}
            onPress={handleSubmit}
            startContent={!loading && <Wallet size={16} />}
          >
            Approvisionner la caisse
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
