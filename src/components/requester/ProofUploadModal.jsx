import { useEffect, useMemo, useRef, useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@heroui/react";
import { AnimatePresence, motion } from "framer-motion";
import { CloudUpload, FileText, RefreshCw, Send } from "lucide-react";

import api from "../../services/api";
import { fcfa } from "../ui/DashboardKit";
import { Callout, EmojiBadge } from "../ui/Kit";
import { Field } from "../ui/Field";
import { heroGhostBtn, heroModal, heroPrimaryBtn, inputClass } from "../ui/styles";

const TAILLE_MAX = 5 * 1024 * 1024; // limite du serveur
// Beaucoup de serveurs refusent au-delà de 1 Mo (Nginx) ou 2 Mo (PHP) : les photos sont ramenées sous 900 Ko
const TAILLE_PHOTO = 900 * 1024;
// [plus grand côté en pixels, qualité JPEG], du plus net au plus léger
const ESSAIS = [[2200, 0.85], [2000, 0.72], [1700, 0.65], [1400, 0.55]];

// Les photos de téléphone dépassent souvent 5 Mo et le serveur ne lit pas le WEBP :
// les images sont converties en JPEG allégé avant l'envoi. Les PDF partent tels quels.
async function preparerFichier(fichier) {
  if (fichier.type === "application/pdf" || /\.pdf$/i.test(fichier.name)) {
    if (fichier.size > TAILLE_MAX) {
      throw new Error("Ce PDF dépasse 5 Mo. Envoyez une version plus légère ou une photo du reçu.");
    }
    return fichier;
  }

  if (["image/jpeg", "image/png"].includes(fichier.type) && fichier.size <= TAILLE_PHOTO) {
    return fichier;
  }

  let image;
  try {
    image = await createImageBitmap(fichier);
  } catch {
    throw new Error("Ce format n'est pas pris en charge (HEIC par exemple). Choisissez une photo JPG ou PNG, ou un PDF.");
  }

  let blob = null;
  for (const [cote, qualite] of ESSAIS) {
    const echelle = Math.min(1, cote / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * echelle);
    canvas.height = Math.round(image.height * echelle);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; // fond blanc pour les images transparentes
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", qualite));
    if (blob && blob.size <= TAILLE_PHOTO) break;
  }
  image.close();

  if (!blob || blob.size > TAILLE_MAX) {
    throw new Error("Impossible d'alléger cette image. Reprenez la photo ou envoyez un PDF.");
  }
  return new File([blob], `${fichier.name.replace(/\.[^.]*$/, "")}.jpg`, { type: "image/jpeg" });
}

const tailleLisible = (o) =>
  o > 1024 * 1024 ? `${(o / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(o / 1024))} Ko`;

export default function ProofUploadModal({ isOpen, onClose, request, onSuccess }) {
  const [montant, setMontant] = useState("");
  const [preuve, setPreuve] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [survol, setSurvol] = useState(false);
  const [preparation, setPreparation] = useState(false);
  const choix = useRef(0); // ignore le résultat d'un fichier remplacé entre-temps

  useEffect(() => {
    if (!isOpen) {
      choix.current += 1;
      setPreparation(false);
      setMontant("");
      setPreuve(null);
      setError("");
    }
  }, [isOpen]);

  // Aperçu de l'image choisie
  const apercu = useMemo(
    () => (preuve && preuve.type?.startsWith("image/") ? URL.createObjectURL(preuve) : null),
    [preuve],
  );
  useEffect(() => () => apercu && URL.revokeObjectURL(apercu), [apercu]);

  async function handleSubmit() {
    if (!montant) {
      setError("Veuillez saisir le montant réel.");
      return;
    }

    if (!preuve) {
      setError("Veuillez choisir un justificatif.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();

      formData.append("montant_reel", montant);
      formData.append("preuve", preuve);

      await api.post(`/demandes/${request.id}/preuve`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      onSuccess();
    } catch (err) {
      console.error(err);

      const statut = err.response?.status;
      if (statut === 413 || !err.response) {
        // Un serveur qui refuse un fichier trop lourd coupe souvent sans explication
        setError("L'envoi a été interrompu. Vérifiez votre connexion ; avec un PDF, essayez plutôt une photo du reçu.");
      } else {
        const details = Object.values(err.response.data?.errors ?? {}).flat()[0];
        setError(details ?? err.response.data?.message ?? `Une erreur est survenue (code ${statut}).`);
      }
    } finally {
      setLoading(false);
    }
  }

  async function choisir(fichier) {
    if (!fichier) return;
    const numero = ++choix.current;
    setError("");
    setPreparation(true);
    try {
      const pret = await preparerFichier(fichier);
      if (numero === choix.current) setPreuve(pret);
    } catch (err) {
      if (numero === choix.current) {
        setPreuve(null);
        setError(err.message);
      }
    } finally {
      if (numero === choix.current) setPreparation(false);
    }
  }

  const estime = Number(request?.montant_estime ?? 0);
  const reel = Number(montant) || 0;
  const ecart = reel - estime;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement="center"
      backdrop="blur"
      size="lg"
      scrollBehavior="inside"
      classNames={heroModal}
    >
      <ModalContent>
        <ModalHeader className="flex items-start gap-4">
          <EmojiBadge emoji="🧾" size="md" />
          <div className="min-w-0">
            <p className="font-display text-xl font-bold">Déposer mon justificatif</p>
            <p className="mt-0.5 truncate font-sans text-sm font-normal text-muted">
              {request?.motif} · estimé à {fcfa(estime)} FCFA
            </p>
          </div>
        </ModalHeader>

        <ModalBody className="space-y-5">
          {request?.statut === "preuve_rejetee" && (
            <Callout tone="warning" title="Nouvel envoi après un refus">
              {request.preuve?.commentaire ? `Raison du refus : ${request.preuve.commentaire}` : "Envoyez une pièce lisible et complète."}
            </Callout>
          )}

          <Field
            label="Montant réellement dépensé"
            emoji="💵"
            htmlFor="montant-reel"
            required
            hint="Le total exact indiqué sur la facture ou le reçu, en FCFA."
          >
            <div className="relative">
              <input
                id="montant-reel"
                type="number"
                inputMode="numeric"
                min="0"
                value={montant}
                onChange={(e) => setMontant(e.target.value)}
                placeholder={estime ? String(estime) : "0"}
                className={`${inputClass} num pr-20 text-lg font-semibold`}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-deep">
                FCFA
              </span>
            </div>
            <AnimatePresence>
              {reel > 0 && estime > 0 && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`mt-2 text-sm font-medium ${ecart > 0 ? "text-amber-700" : ecart < 0 ? "text-emerald-700" : "text-muted"}`}
                >
                  {ecart === 0 && "🎯 Pile le montant estimé."}
                  {ecart < 0 && `👍 ${fcfa(-ecart)} FCFA de moins que prévu.`}
                  {ecart > 0 && `⚠️ ${fcfa(ecart)} FCFA de plus que prévu : le gestionnaire vérifiera l'écart.`}
                </motion.p>
              )}
            </AnimatePresence>
          </Field>

          <Field
            label="Pièce justificative"
            emoji="📎"
            required
            hint="Photo nette de la facture ou du reçu (les grandes photos sont allégées automatiquement), ou PDF de 5 Mo maximum."
          >
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setSurvol(true);
              }}
              onDragLeave={() => setSurvol(false)}
              onDrop={(e) => {
                e.preventDefault();
                setSurvol(false);
                choisir(e.dataTransfer.files?.[0]);
              }}
              className={`group relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl border-2 border-dashed px-4 py-7 text-center transition ${
                survol
                  ? "scale-[1.01] border-brand bg-brand-soft"
                  : preuve
                    ? "border-emerald-300 bg-emerald-50/60"
                    : "border-line bg-canvas hover:border-brand/50 hover:bg-brand-soft/40"
              }`}
            >
              <input
                type="file"
                accept="image/*,.pdf"
                className="sr-only"
                onChange={(e) => {
                  if (e.target.files.length > 0) {
                    choisir(e.target.files[0]);
                  }
                }}
              />

              {preuve ? (
                <div className="flex w-full items-center gap-4 text-left">
                  {apercu ? (
                    <img src={apercu} alt="Aperçu du justificatif" className="size-20 shrink-0 rounded-2xl object-cover shadow-md ring-2 ring-white" />
                  ) : (
                    <span className="grid size-20 shrink-0 place-items-center rounded-2xl bg-white text-rose-500 shadow-md">
                      <FileText size={34} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">✅ {preuve.name}</p>
                    <p className="text-sm text-muted">{tailleLisible(preuve.size)}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                      <RefreshCw size={12} /> Cliquez pour changer de fichier
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <motion.span
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    className="grid size-14 place-items-center rounded-2xl bg-surface text-brand shadow-md ring-1 ring-line"
                  >
                    <CloudUpload size={28} />
                  </motion.span>
                  <p className="font-semibold text-ink">
                    Glissez votre fichier ici <span className="text-muted">ou</span>{" "}
                    <span className="text-brand underline underline-offset-4">parcourez</span>
                  </p>
                  <p className="text-xs text-muted">📷 Photo · 🖼️ Image · 📄 PDF</p>
                </>
              )}
            </label>
          </Field>

          {error && <Callout tone="danger">{error}</Callout>}
        </ModalBody>

        <ModalFooter>
          <Button variant="light" className={heroGhostBtn} onPress={onClose}>
            Annuler
          </Button>

          <Button
            className={heroPrimaryBtn}
            isLoading={loading || preparation}
            onPress={handleSubmit}
            startContent={!loading && <Send size={16} />}
          >
            Envoyer le justificatif
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
