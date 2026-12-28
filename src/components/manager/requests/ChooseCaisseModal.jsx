import { useState, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@heroui/react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

import { CompanyLogo, fcfa } from "../../ui/DashboardKit";
import { Amount, Avatar, EmojiBadge, EmptyState } from "../../ui/Kit";
import { heroGhostBtn, heroModal, heroPrimaryBtn } from "../../ui/styles";
import { companyFromName } from "../../../theme/companies";

export default function ChooseCaisseModal({ isOpen, onClose, demande, caisses, onConfirm }) {
  const [selectedCaisseId, setSelectedCaisseId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Réinitialise la sélection à chaque nouvelle demande / ouverture
  useEffect(() => {
    if (isOpen) {
      setSelectedCaisseId(null);
    }
  }, [isOpen, demande]);

  async function handleConfirm() {
    if (!selectedCaisseId) return;

    setLoading(true);
    try {
      await onConfirm(demande.id, selectedCaisseId);
    } catch {
      // le message d'erreur est déjà affiché par le tableau de bord
    } finally {
      setLoading(false);
    }
  }

  if (!demande) return null;

  const montant = Number(demande.montant_estime);
  // Seules les caisses de l'entreprise du demandeur peuvent payer (règle du serveur)
  const caissesEntreprise = caisses.filter((c) => c.entreprise_id === demande.entreprise_id);

  return (
    <Modal isOpen={isOpen} onOpenChange={onClose} placement="center" scrollBehavior="inside" size="lg" classNames={heroModal}>
      <ModalContent>
        <ModalHeader className="flex items-start gap-4">
          <EmojiBadge emoji="💳" size="md" />
          <div>
            <p className="font-display text-xl font-bold">Quelle caisse paie cette demande ?</p>
            <p className="mt-0.5 font-sans text-sm font-normal text-muted">
              Le montant sera retiré de la caisse choisie dès la confirmation.
            </p>
          </div>
        </ModalHeader>

        <ModalBody className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-brand-soft to-accent-soft/50 p-4">
            <Avatar name={demande.user?.name} size={42} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{demande.user?.name}</p>
              <p className="truncate text-sm text-muted">🎯 {demande.motif}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-muted">Montant demandé</p>
              <Amount value={montant} className="font-display text-xl font-extrabold text-ink" />
            </div>
          </div>

          <p className="text-sm font-semibold text-ink">
            <span aria-hidden>🏦</span> Choisissez la caisse
            <span className="ml-1 font-normal text-muted">— les caisses au solde insuffisant sont grisées.</span>
          </p>

          {caissesEntreprise.length === 0 ? (
            <EmptyState compact emoji="🏦" title="Aucune caisse pour cette entreprise" description="Créez une caisse pour l'entreprise du demandeur avant d'accepter." />
          ) : (
            <div role="radiogroup" aria-label="Caisse" className="space-y-2.5">
              {caissesEntreprise.map((caisse, i) => {
                const insuffisant = Number(caisse.solde) < montant;
                const choisi = selectedCaisseId === Number(caisse.id);
                const key = companyFromName(caisse.entreprise?.nom ?? caisse.nom);
                const apres = Number(caisse.solde) - montant;

                return (
                  <motion.button
                    key={caisse.id}
                    type="button"
                    role="radio"
                    aria-checked={choisi}
                    disabled={insuffisant}
                    onClick={() => setSelectedCaisseId(Number(caisse.id))}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileTap={insuffisant ? undefined : { scale: 0.98 }}
                    data-company={key ?? undefined}
                    className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                      insuffisant
                        ? "cursor-not-allowed border-line bg-canvas opacity-55"
                        : choisi
                          ? "border-brand bg-brand-soft shadow-[0_12px_24px_-16px_var(--glow)]"
                          : "border-line bg-surface hover:border-brand/40"
                    }`}
                  >
                    {key ? (
                      <CompanyLogo companyKey={key} size={42} />
                    ) : (
                      <span aria-hidden className="grid size-[42px] place-items-center rounded-2xl bg-brand-soft text-xl">🏦</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{caisse.nom}</span>
                      <span className="num block text-sm text-muted">
                        Solde : {fcfa(caisse.solde)} FCFA
                        {!insuffisant && (
                          <span className="text-brand"> → {fcfa(apres)} FCFA après paiement</span>
                        )}
                      </span>
                      {insuffisant && (
                        <span className="mt-0.5 block text-xs font-semibold text-rose-600">🪫 Solde insuffisant</span>
                      )}
                    </span>
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition ${
                        choisi ? "border-brand bg-brand text-white" : "border-line"
                      }`}
                    >
                      {choisi && <Check size={15} strokeWidth={3} />}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </ModalBody>

        <ModalFooter>
          <Button variant="light" className={heroGhostBtn} onPress={onClose}>
            Annuler
          </Button>
          <Button
            className={heroPrimaryBtn}
            isDisabled={!selectedCaisseId}
            isLoading={loading}
            onPress={handleConfirm}
            startContent={!loading && <Check size={16} strokeWidth={3} />}
          >
            Accepter et débloquer les fonds
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
