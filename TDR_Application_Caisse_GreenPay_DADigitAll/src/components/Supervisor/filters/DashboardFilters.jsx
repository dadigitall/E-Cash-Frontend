import { Select, SelectItem } from "@heroui/react";
import { RotateCcw } from "lucide-react";

import { Panel } from "../../ui/Kit";
import { heroSelect } from "../../ui/styles";

const Ico = ({ e }) => (
  <span aria-hidden className="text-base">
    {e}
  </span>
);

const EMOJI_PERIODE = {
  "Aujourd'hui": "☀️",
  "Cette semaine": "📆",
  "Ce mois": "🗓️",
  "Cette année": "📅",
  Toutes: "♾️",
};

export default function DashboardFilters({
  entreprise,
  setEntreprise,

  periode,
  setPeriode,

  employe,
  setEmploye,

  demandes,
  caisses,
}) {
  const entreprises = [
    "Toutes",
    ...new Set(caisses.filter((caisse) => caisse?.entreprise?.nom).map((caisse) => caisse.entreprise.nom)),
  ];

  const employes = [
    "Tous",
    ...new Set(demandes.filter((demande) => demande?.user?.name).map((demande) => demande.user.name)),
  ];

  const periodes = ["Aujourd'hui", "Cette semaine", "Ce mois", "Cette année", "Toutes"];

  const actifs = (entreprise !== "Toutes") + (employe !== "Tous") + (periode !== "Ce mois");

  return (
    <Panel
      emoji="🎛️"
      title="Filtres"
      description="Affinez les soldes et la liste des demandes par entreprise, période ou employé."
      actions={
        actifs > 0 && (
          <button
            type="button"
            onClick={() => {
              setEntreprise("Toutes");
              setPeriode("Ce mois");
              setEmploye("Tous");
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand-deep transition hover:bg-brand hover:text-white"
          >
            <RotateCcw size={13} /> Réinitialiser ({actifs})
          </button>
        )
      }
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Select
          label="Entreprise"
          placeholder="Toutes"
          description="Limite les caisses et demandes à une entreprise."
          variant="bordered"
          classNames={heroSelect}
          startContent={<Ico e="🏢" />}
          selectedKeys={[entreprise]}
          onSelectionChange={(keys) => setEntreprise(Array.from(keys)[0])}
        >
          {entreprises.map((item) => (
            <SelectItem key={item}>{item === "Toutes" ? "🌐 Toutes" : item}</SelectItem>
          ))}
        </Select>

        <Select
          label="Période"
          placeholder="Toutes"
          description="Fenêtre de temps à analyser."
          variant="bordered"
          classNames={heroSelect}
          startContent={<Ico e={EMOJI_PERIODE[periode] ?? "🗓️"} />}
          selectedKeys={[periode]}
          onSelectionChange={(keys) => setPeriode(Array.from(keys)[0])}
        >
          {periodes.map((item) => (
            <SelectItem key={item}>{`${EMOJI_PERIODE[item]} ${item}`}</SelectItem>
          ))}
        </Select>

        <Select
          label="Employé"
          placeholder="Tous"
          description="N'afficher que les demandes d'une personne."
          variant="bordered"
          classNames={heroSelect}
          startContent={<Ico e="🙋" />}
          selectedKeys={[employe]}
          onSelectionChange={(keys) => setEmploye(Array.from(keys)[0])}
        >
          {employes.map((item) => (
            <SelectItem key={item}>{item === "Tous" ? "👥 Tous" : item}</SelectItem>
          ))}
        </Select>
      </div>
    </Panel>
  );
}
