import { useState, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@heroui/react";
import { ShieldCheck } from "lucide-react";

import { Amount, Avatar, Callout, EmojiBadge } from "../../ui/Kit";
import { Field } from "../../ui/Field";
import { heroGhostBtn, heroModal, heroPrimaryBtn, inputClass } from "../../ui/styles";

const MAX = 1000;

export default function ValidateWithoutProofModal({ isOpen, onClose, demande, onConfirm }) {
  const [commentaire, setCommentaire] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCommentaire("");
      setError("");
    }
  }, [isOpen, demande]);

  async function handleSubmit() {
    setError("");

    if (!commentaire.trim()) {
      setError("Veuillez expliquer pourquoi vous validez sans preuve.");
      return;
    }

    setLoading(true);
    try {
      await onConfirm(demande.id, commentaire.trim());
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de la validation.");
    } finally {
      setLoading(false);
    }
  }

  if (!demande) return null;

  return (
    <Modal isOpen={isOpen} onOpenChange={onClose} placement="center" classNames={heroModal}>
      <ModalContent>
        <ModalHeader className="flex items-start gap-4">
          <EmojiBadge emoji="🛡️" size="md" />
          <div>
            <p className="font-display text-xl font-bold">Valider sans justificatif</p>
            <p className="mt-0.5 font-sans text-sm font-normal text-muted">
              À utiliser seulement si aucun reçu ne peut être fourni.
            </p>
          </div>
        </ModalHeader>

        <ModalBody className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3.5 ring-1 ring-line">
            <Avatar name={demande.user?.name} size={42} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{demande.user?.name}</p>
              <p className="truncate text-sm text-muted">🎯 {demande.motif}</p>
            </div>
            <Amount value={demande.montant_estime} className="font-display text-lg font-extrabold text-ink" />
          </div>

          <Callout tone="warning" emoji="📝">
            Votre explication sera conservée dans l'historique et visible lors des contrôles.
          </Callout>

          <Field
            label="Justification de la validation"
            emoji="💬"
            htmlFor="commentaire-validation"
            required
            hint="Expliquez pourquoi aucun justificatif n'est disponible (ex. « Paiement en espèces au marché, vendeur sans reçu »)."
            aside={<span className="num text-xs text-muted">{commentaire.length}/{MAX}</span>}
            error={error}
          >
            <textarea
              id="commentaire-validation"
              rows={4}
              maxLength={MAX}
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              placeholder="Expliquez pourquoi cette demande est validée sans justificatif…"
              className={`${inputClass} resize-none`}
            />
          </Field>
        </ModalBody>

        <ModalFooter>
          <Button variant="light" className={heroGhostBtn} onPress={onClose}>
            Annuler
          </Button>
          <Button
            className={heroPrimaryBtn}
            isLoading={loading}
            onPress={handleSubmit}
            startContent={!loading && <ShieldCheck size={16} />}
          >
            Valider la demande
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
