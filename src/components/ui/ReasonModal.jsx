import { useEffect, useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@heroui/react";

import { EmojiBadge } from "./Kit";
import { Field } from "./Field";
import { heroGhostBtn, heroModal, heroPrimaryBtn, inputClass } from "./styles";

/* Demande la raison d'un refus, pour que l'employé sache quoi corriger */
export default function ReasonModal({ isOpen, title, description, confirmLabel, required = false, onClose, onConfirm }) {
  const [raison, setRaison] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setRaison("");
      setError("");
    }
  }, [isOpen]);

  async function handleSubmit() {
    if (required && !raison.trim()) {
      setError("Indiquez la raison du refus.");
      return;
    }

    setLoading(true);
    try {
      await onConfirm(raison.trim());
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onClose} placement="center" classNames={heroModal}>
      <ModalContent>
        <ModalHeader className="flex items-start gap-4">
          <EmojiBadge emoji="✋" size="md" />
          <div>
            <p className="font-display text-xl font-bold">{title}</p>
            <p className="mt-0.5 font-sans text-sm font-normal text-muted">{description}</p>
          </div>
        </ModalHeader>

        <ModalBody>
          <Field label="Raison du refus" emoji="💬" htmlFor="raison-refus" required={required} error={error}>
            <textarea
              id="raison-refus"
              rows={3}
              maxLength={1000}
              value={raison}
              onChange={(e) => setRaison(e.target.value)}
              placeholder="Ex. « La photo est floue », « Le montant ne correspond pas au reçu »…"
              className={`${inputClass} resize-none`}
            />
          </Field>
        </ModalBody>

        <ModalFooter>
          <Button variant="light" className={heroGhostBtn} onPress={onClose}>
            Annuler
          </Button>
          <Button className={heroPrimaryBtn} isLoading={loading} onPress={handleSubmit}>
            {confirmLabel}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
