import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Plus, X } from "lucide-react";

import api from "../../../services/api";
import { CompanyLogo, fcfa } from "../../ui/DashboardKit";
import { Callout, EmojiBadge, SkeletonRows } from "../../ui/Kit";
import { Field } from "../../ui/Field";
import { ghostBtnClass, inputClass, primaryBtnClass } from "../../ui/styles";
import { companyFromName } from "../../../theme/companies";

const FORM_VIDE = { nom: "", entreprise_id: "", solde: "0" };

export default function AddCaisseModal({ isOpen, onClose, onSuccess }) {
  const [entreprises, setEntreprises] = useState([]);
  const [form, setForm] = useState(FORM_VIDE);

  const [loading, setLoading] = useState(false);
  const [loadingEntreprises, setLoadingEntreprises] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    fetchEntreprises();
  }, [isOpen]);

  async function fetchEntreprises() {
    setLoadingEntreprises(true);
    setError("");

    try {
      const response = await api.get("/entreprises");

      const data = Array.isArray(response.data)
        ? response.data
        : (response.data?.data ?? []);

      setEntreprises(data);
    } catch (err) {
      console.error("Erreur chargement entreprises :", err);

      setError(
        err.response?.data?.message || "Impossible de charger les entreprises.",
      );
    } finally {
      setLoadingEntreprises(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/caisses", {
        nom: form.nom,
        entreprise_id: form.entreprise_id,
        solde: Number(form.solde),
      });

      setSuccess("La caisse a été créée avec succès.");
      setForm(FORM_VIDE);

      if (onSuccess) {
        await onSuccess();
      }
    } catch (err) {
      console.error("Erreur création caisse :", err);

      if (err.response?.status === 422) {
        const errors = err.response.data?.errors;

        if (errors) {
          const firstError = Object.values(errors).flat()[0];
          setError(firstError || "Les informations saisies sont invalides.");
        } else {
          setError(
            err.response.data?.message ||
              "Les informations saisies sont invalides.",
          );
        }
      } else {
        setError(
          err.response?.data?.message || "Impossible de créer la caisse.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setError("");
    setSuccess("");
    setForm(FORM_VIDE);
    onClose();
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-caisse-title"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-[2rem] bg-surface text-ink shadow-[0_40px_80px_-30px_rgba(10,20,40,0.55)]"
      >
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1.5 animate-gradient bg-linear-to-r from-brand via-accent to-brand bg-[length:200%_100%]"
        />

        {/* HEADER */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-5 pt-6 sm:px-7">
          <div className="flex items-start gap-4">
            <EmojiBadge emoji="🏦" size="md" />
            <div>
              <h2 id="add-caisse-title" className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                Ajouter une caisse
              </h2>
              <p className="mt-1 text-sm text-muted">
                Une caisse finance les demandes des employés de son entreprise.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fermer"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:rotate-90 hover:bg-brand-soft hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {error && <Callout tone="danger" className="mb-5">{error}</Callout>}

          {success && (
            <Callout tone="success" emoji="🎉" className="mb-5">
              {success}
            </Callout>
          )}

          {loadingEntreprises ? (
            <SkeletonRows rows={3} label="Chargement des entreprises…" />
          ) : (
            <form id="form-add-caisse" onSubmit={handleSubmit} className="space-y-5">
              <Field
                label="Nom de la caisse"
                emoji="🏷️"
                htmlFor="caisse-nom"
                required
                hint="Un nom court et clair, visible par les gestionnaires (ex. « Caisse principale GreenPay »)."
              >
                <input
                  id="caisse-nom"
                  type="text"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Ex : Caisse principale"
                />
              </Field>

              <Field
                label="Entreprise propriétaire"
                emoji="🏢"
                required
                hint="La caisse paiera uniquement les demandes des employés de cette entreprise."
              >
                {/* Select natif conservé (requis + valeur envoyée à l'API) */}
                <select
                  name="entreprise_id"
                  value={form.entreprise_id}
                  onChange={handleChange}
                  required
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                >
                  <option value="">Sélectionner une entreprise</option>
                  {entreprises.map((entreprise) => (
                    <option key={entreprise.id} value={entreprise.id}>
                      {entreprise.nom}
                    </option>
                  ))}
                </select>
                <div role="radiogroup" aria-label="Entreprise" className="grid gap-3 sm:grid-cols-2">
                  {entreprises.map((entreprise) => {
                    const key = companyFromName(entreprise.nom);
                    const selected = String(form.entreprise_id) === String(entreprise.id);
                    return (
                      <button
                        key={entreprise.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-company={key ?? undefined}
                        onClick={() => setForm((prev) => ({ ...prev, entreprise_id: String(entreprise.id) }))}
                        className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
                          selected
                            ? "border-brand bg-brand-soft shadow-[0_12px_24px_-16px_var(--glow)]"
                            : "border-line bg-surface hover:-translate-y-0.5 hover:border-brand/40"
                        }`}
                      >
                        {key ? (
                          <CompanyLogo companyKey={key} size={36} />
                        ) : (
                          <span aria-hidden className="text-xl">🏢</span>
                        )}
                        <span className="font-semibold text-ink">{entreprise.nom}</span>
                        {selected && <span className="ml-auto text-brand">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </Field>

              <Field
                label="Solde initial"
                emoji="💵"
                htmlFor="caisse-solde"
                optional
                hint="L'argent déjà présent dans la caisse. Laissez 0 si elle sera approvisionnée plus tard."
              >
                <div className="relative">
                  <input
                    id="caisse-solde"
                    type="number"
                    name="solde"
                    value={form.solde}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className={`${inputClass} num pr-20`}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-deep">
                    FCFA
                  </span>
                </div>
                {Number(form.solde) > 0 && (
                  <p className="mt-2 text-sm font-medium text-emerald-700">
                    💰 La caisse démarrera avec {fcfa(form.solde)} FCFA.
                  </p>
                )}
              </Field>
            </form>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <button type="button" onClick={handleClose} className={ghostBtnClass}>
            Annuler
          </button>

          <button
            type="submit"
            form="form-add-caisse"
            disabled={loading || loadingEntreprises}
            className={primaryBtnClass}
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" /> Création…
              </>
            ) : (
              <>
                <Plus size={17} strokeWidth={2.6} /> Créer la caisse
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
