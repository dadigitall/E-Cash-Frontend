import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Check, Download, X, XCircle } from "lucide-react";

import api from "../../../services/api";
import { fcfa } from "../../ui/DashboardKit";
import { Callout, EmojiBadge } from "../../ui/Kit";
import { dangerGhostBtnClass, primaryBtnClass, successBtnClass } from "../../ui/styles";

/*
  preuve  : l'objet preuve (avec id) ou null
  onClose : fermer la fenêtre
  onValidate(id) / onReject(id) : optionnels
*/
export default function ProofViewerModal({
  preuve,
  onClose,
  onValidate,
  onReject,
}) {
  const [url, setUrl] = useState(null);
  const [type, setType] = useState("");
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState(false);

  const id = preuve?.id;

  // Charge le fichier via l'API avec le token (pas de lien public nécessaire)
  useEffect(() => {
    if (!id) return;

    let annule = false;
    let objectUrl = null;

    setUrl(null);
    setType("");
    setErreur("");
    setLoading(true);

    api
      .get(`/preuves/${id}/fichier`, { responseType: "blob" })
      .then((res) => {
        if (annule) return;
        objectUrl = URL.createObjectURL(res.data);
        setType(res.data.type || "");
        setUrl(objectUrl);
      })
      .catch((err) => {
        if (annule) return;
        setErreur(
          err.response?.status === 404
            ? "Le fichier de ce justificatif est introuvable sur le serveur."
            : "Impossible de charger la preuve.",
        );
      })
      .finally(() => {
        if (!annule) setLoading(false);
      });

    return () => {
      annule = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  // Verrouille le défilement de la page et ferme avec Échap
  useEffect(() => {
    if (!id) return;

    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = precedent;
      document.removeEventListener("keydown", onKey);
    };
  }, [id, onClose]);

  if (!preuve) return null;

  async function agir(fn) {
    setAction(true);
    try {
      await fn?.(preuve.id);
      onClose();
    } finally {
      setAction(false);
    }
  }

  const estImage = type.startsWith("image/");
  const estPdf = type === "application/pdf";
  const demande = preuve.demande ?? {};

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-title"
      translate="no"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[2rem] bg-surface text-ink shadow-[0_40px_80px_-30px_rgba(10,20,40,0.6)]"
      >
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1.5 animate-gradient bg-linear-to-r from-brand via-accent to-brand bg-[length:200%_100%]"
        />

        {/* En-tête */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-5 pt-6 sm:px-7">
          <div className="flex min-w-0 items-start gap-4">
            <EmojiBadge emoji="🔎" size="md" />
            <div className="min-w-0">
              <h2 id="proof-title" className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                Justificatif de dépense
              </h2>
              <p className="mt-0.5 truncate text-sm text-muted">
                {demande.motif ? `🎯 ${demande.motif}` : "Vérifiez la pièce avant de valider."}
                {demande.user?.name ? ` · ${demande.user.name}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:rotate-90 hover:bg-brand-soft hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        {/* Repères de contrôle */}
        <div className="flex flex-wrap gap-2 border-b border-line bg-canvas/60 px-5 py-3 text-sm sm:px-7">
          <span className="rounded-full bg-surface px-3 py-1 font-semibold ring-1 ring-line">
            🧾 Déclaré : <span className="num">{fcfa(preuve.montant_declare)} FCFA</span>
          </span>
          {demande.montant_estime != null && (
            <span className="rounded-full bg-surface px-3 py-1 text-muted ring-1 ring-line">
              📝 Estimé : <span className="num">{fcfa(demande.montant_estime)} FCFA</span>
            </span>
          )}
          {onValidate && (
            <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-800 ring-1 ring-sky-200">
              ✔️ Vérifiez : date, montant total, nom du fournisseur
            </span>
          )}
        </div>

        {/* Contenu */}
        <div className="min-h-[220px] flex-1 overflow-y-auto bg-canvas p-4 sm:p-6">
          {loading && (
            <div className="grid place-items-center gap-3 py-16 text-muted">
              <motion.span
                aria-hidden
                className="text-4xl"
                animate={{ rotate: [0, 15, -15, 0], y: [0, -6, 0] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              >
                📄
              </motion.span>
              Chargement du justificatif…
            </div>
          )}

          {erreur && <Callout tone="danger">{erreur}</Callout>}

          {url && estImage && (
            <motion.img
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              src={url}
              alt="Justificatif de dépense"
              className="mx-auto max-h-[58dvh] w-auto max-w-full rounded-2xl object-contain shadow-lg ring-1 ring-black/5"
            />
          )}

          {url && estPdf && (
            <iframe src={url} title="Justificatif de dépense" className="h-[58dvh] w-full rounded-2xl border border-line bg-white" />
          )}

          {url && !estImage && !estPdf && (
            <div className="grid place-items-center gap-4 py-10 text-center">
              <span aria-hidden className="text-5xl">📦</span>
              <p className="text-sm text-muted">Ce format ne peut pas être affiché directement.</p>
              <a href={url} download className={primaryBtnClass}>
                <Download size={17} /> Télécharger le fichier
              </a>
            </div>
          )}
        </div>

        {/* Pied : actions */}
        {(onValidate || onReject) && (
          <div className="flex flex-col-reverse gap-3 border-t border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
            <p className="mr-auto hidden text-xs text-muted sm:block">⌨️ Échap pour fermer</p>
            {onReject && (
              <button type="button" disabled={action} onClick={() => agir(onReject)} className={dangerGhostBtnClass}>
                <XCircle size={17} />
                Rejeter
              </button>
            )}
            {onValidate && (
              <button type="button" disabled={action} onClick={() => agir(onValidate)} className={successBtnClass}>
                <Check size={18} strokeWidth={2.6} />
                Valider le justificatif
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>,
    document.body,
  );
}
