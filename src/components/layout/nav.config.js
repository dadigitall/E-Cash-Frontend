import {
  ArrowLeftRight,
  FileText,
  History,
  LayoutDashboard,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";

import { normaliser } from "../../theme/companies";

export const MENUS = {
  manager: [
    {
      to: "/dashboard",
      label: "Tableau de bord",
      emoji: "🏠",
      description: "Demandes à traiter, justificatifs à vérifier et soldes des caisses.",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/mes-demandes",
      label: "Mes demandes",
      emoji: "🧾",
      description: "Vos propres demandes de fonds et vos justificatifs.",
      icon: Receipt,
    },
    {
      to: "/dashboard/caisses",
      label: "Caisses",
      emoji: "💰",
      description: "Toutes les caisses des entreprises et leurs soldes.",
      icon: Wallet,
    },
    {
      to: "/dashboard/emprunts",
      label: "Emprunts intercaisses",
      emoji: "🔄",
      description: "Prêts d'argent entre caisses et leur remboursement.",
      icon: ArrowLeftRight,
    },
    {
      to: "/dashboard/utilisateurs",
      label: "Utilisateurs",
      emoji: "👥",
      description: "Les employés qui peuvent faire des demandes de dépenses.",
      icon: Users,
    },
    {
      to: "/dashboard/historique",
      label: "Historique",
      emoji: "🗂️",
      description: "Chaque demande, ses justificatifs et le journal complet.",
      icon: History,
    },
    {
      to: "/dashboard/rapport",
      label: "Rapport",
      emoji: "📊",
      description: "Entrées, sorties et exports PDF / Excel.",
      icon: FileText,
    },
  ],
  supervisor: [
    {
      to: "/dashboard/superviseur",
      label: "Tableau de bord",
      emoji: "🏠",
      description: "Vue consolidée de la trésorerie des deux entreprises.",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/superviseur/emprunts",
      label: "Emprunts intercaisses",
      emoji: "🔄",
      description: "Prêts d'argent entre caisses et leur remboursement.",
      icon: ArrowLeftRight,
    },
    {
      to: "/dashboard/utilisateurs",
      label: "Utilisateurs",
      emoji: "👥",
      description: "Les employés qui peuvent faire des demandes de dépenses.",
      icon: Users,
    },
    {
      to: "/dashboard/superviseur/historique",
      label: "Historique",
      emoji: "🗂️",
      description: "Chaque demande, ses justificatifs et le journal complet.",
      icon: History,
    },
    {
      to: "/dashboard/superviseur/rapport",
      label: "Rapport",
      emoji: "📊",
      description: "Entrées, sorties et exports PDF / Excel.",
      icon: FileText,
    },
  ],
  requester: [
    {
      to: "/dashboard",
      label: "Mes dépenses",
      emoji: "🧾",
      description: "Vos demandes de fonds et vos justificatifs.",
      icon: Receipt,
      end: true,
    },
  ],
};

// Rôles de la base : demandeur | gestionnaire (manager) | superviseur
const ROLES = ["gestionnaire", "superviseur", "demandeur"];

// Cherche un rôle connu dans l'objet d'authentification, quelle que soit sa forme
function trouverRole(ctx) {
  const candidats = [
    ctx?.role,
    ctx?.role?.nom,
    ctx?.user?.role,
    ctx?.user?.poste?.role,
    ctx?.user?.user?.role,
    ctx?.user?.user?.poste?.role,
    ctx?.poste?.role,
    ctx?.data?.role,
  ];
  for (const c of candidats) {
    const r = normaliser(String(c ?? ""));
    if (ROLES.includes(r)) return r;
  }
  return null;
}

// Retourne "manager" | "supervisor" | "requester" | null (rôle inconnu)
export function menuKey(ctx, roleApi) {
  const role = trouverRole(ctx) ?? normaliser(String(roleApi ?? ""));
  if (role === "superviseur") return "supervisor";
  if (role === "gestionnaire") return "manager";
  if (role === "demandeur") return "requester";
  return null;
}
