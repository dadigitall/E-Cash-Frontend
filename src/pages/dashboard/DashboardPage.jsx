import { motion } from "framer-motion";
import { Navigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import RequesterDashboard from "./RequesterDashboard";
import ManagerDashboard from "./ManagerDashboard";

export default function DashboardPage() {
  const { auth } = useAuth();

  switch (auth.role) {
    case "demandeur":
      return <RequesterDashboard />;

    case "gestionnaire":
      return <ManagerDashboard />;

    case "superviseur":
      return <Navigate to="/dashboard/superviseur" replace />;

    default:
      return (
        <div className="grid min-h-[50dvh] place-items-center text-center">
          <div>
            <motion.span
              aria-hidden
              className="inline-block text-5xl"
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              🪙
            </motion.span>
            <p className="mt-3 font-medium text-muted">Chargement de votre espace…</p>
          </div>
        </div>
      );
  }
}
