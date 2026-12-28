import { PageHeader } from "../../ui/Kit";
import { dateDuJour } from "../../ui/meta";

export default function DashboardHeader({ historique = false }) {
  return historique ? (
    <PageHeader
      emoji="🗂️"
      eyebrow="Espace superviseur"
      title="Historique des demandes"
      description="Toutes les demandes traitées dans les deux entreprises, avec leur statut final."
    />
  ) : (
    <PageHeader
      emoji="👑"
      eyebrow={`Espace superviseur · ${dateDuJour()}`}
      title="Supervision financière"
      description="Vue consolidée de GreenPay et DA Digit All : soldes, flux de la période et dernières demandes."
    />
  );
}
