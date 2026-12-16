import { useEffect, useState } from "react";
import { Loader2, Mail, Save, User } from "lucide-react";

import api from "../../services/api";
import TelephoneField from "./TelephoneField";
import { CompanyLogo } from "../ui/DashboardKit";
import { Avatar, Callout, ModalShell } from "../ui/Kit";
import { Field } from "../ui/Field";
import { ghostBtnClass, inputClass, primaryBtnClass } from "../ui/styles";
import { companyFromName } from "../../theme/companies";

export default function EditEmployeeModal({ isOpen, employee, entreprises, onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [entrepriseId, setEntrepriseId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (employee) {
      setName(employee.name ?? "");
      setEmail(employee.email ?? "");
      setTelephone(employee.telephone_whatsapp ?? "");
      setEntrepriseId(employee.entreprise?.id ? String(employee.entreprise.id) : "");
      setError("");
    }
  }, [employee]);

  if (!isOpen || !employee) return null;

  async function handleSubmit() {
    setError("");

    if (!name || !email) {
      setError("Le nom et l'email sont obligatoires.");
      return;
    }

    setSaving(true);
    try {
      await api.put(`/users/${employee.id}`, {
        name,
        email,
        telephone_whatsapp: telephone,
        entreprise_id: entrepriseId,
      });
      onSuccess();
    } catch (err) {
      console.error("Erreur modification employé :", err.response?.data ?? err);
      setError(err.response?.data?.message ?? "Impossible de modifier cet employé.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell
      open
      manageKeyboard
      onClose={onClose}
      emoji="✏️"
      title="Modifier l'employé"
      description="Mettez à jour les coordonnées et l'entreprise de rattachement. Le poste et le rôle ne changent pas."
      size="lg"
      footer={
        <>
          <button type="button" onClick={onClose} className={ghostBtnClass}>
            Annuler
          </button>
          <button type="button" onClick={handleSubmit} disabled={saving} className={primaryBtnClass}>
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" /> Enregistrement…
              </>
            ) : (
              <>
                <Save size={17} /> Enregistrer les modifications
              </>
            )}
          </button>
        </>
      }
    >
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-7">
        <div className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-brand-soft to-accent-soft/50 p-3.5">
          <Avatar name={name || employee.name} size={46} />
          <div className="min-w-0">
            <p className="truncate font-bold text-ink">{name || employee.name}</p>
            <p className="truncate text-sm text-muted">{employee.poste?.nom ?? "Poste non renseigné"}</p>
          </div>
        </div>

        {error && <Callout tone="danger">{error}</Callout>}

        <Field label="Nom complet" emoji="🪪" htmlFor="edit-name" required hint="Prénom et nom affichés dans les demandes et rapports.">
          <div className="relative">
            <User size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input id="edit-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={`${inputClass} pl-10`} />
          </div>
        </Field>

        <Field label="Email professionnel" emoji="📧" htmlFor="edit-email" required hint="Sert d'identifiant de connexion : prévenez l'employé si vous le changez.">
          <div className="relative">
            <Mail size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input id="edit-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} pl-10`} />
          </div>
        </Field>

        <Field label="Téléphone WhatsApp" emoji="💬" hint="Numéro international : choisissez le pays avec le drapeau puis saisissez le numéro.">
          <TelephoneField value={telephone} onChange={setTelephone} label={null} />
        </Field>

        <Field label="Entreprise" emoji="🏢" hint="La caisse de cette entreprise financera ses demandes.">
          <div role="radiogroup" aria-label="Entreprise" className="grid gap-3 sm:grid-cols-2">
            {entreprises.map((ent) => {
              const key = companyFromName(ent.nom);
              const selected = String(ent.id) === String(entrepriseId);
              return (
                <button
                  key={ent.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  data-company={key ?? undefined}
                  onClick={() => setEntrepriseId(String(ent.id))}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
                    selected ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-brand/40"
                  }`}
                >
                  {key ? (
                    <CompanyLogo companyKey={key} size={36} />
                  ) : (
                    <span aria-hidden className="text-xl">
                      🏢
                    </span>
                  )}
                  <span className="font-semibold text-ink">{ent.nom}</span>
                  {selected && <span className="ml-auto text-brand">✓</span>}
                </button>
              );
            })}
          </div>
        </Field>
      </div>
    </ModalShell>
  );
}
