import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "../context/AuthContext";
import { COMPANIES, normaliser, resolveCompany } from "./companies";

const CompanyContext = createContext({
  key: "neutral",
  company: null,
  setForced: () => {},
});

// Rôles qui voient les deux entreprises : thème neutre sur toutes leurs pages
const ROLES_TRANSVERSES = ["gestionnaire", "superviseur"];

// À placer DANS <AuthProvider>.
export function CompanyThemeProvider({ children }) {
  const ctx = useAuth();
  // Le contexte expose { auth: { user, role… } } (ancienne forme : { user })
  const user = ctx?.auth?.user ?? ctx?.user ?? null;
  const role = normaliser(ctx?.auth?.role ?? user?.role ?? user?.poste?.role ?? "");

  const [forced, setForced] = useState(null);

  const key =
    forced ??
    (ROLES_TRANSVERSES.includes(role) ? "neutral" : resolveCompany(user));

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.company = key;
    return () => {
      delete root.dataset.company;
    };
  }, [key]);

  const value = useMemo(
    () => ({ key, company: COMPANIES[key] ?? null, setForced }),
    [key],
  );

  return (
    <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>
  );
}

export const useCompany = () => useContext(CompanyContext);

// À appeler dans les pages qui voient les deux entreprises.
export function useForceNeutralTheme() {
  const { setForced } = useContext(CompanyContext);

  useLayoutEffect(() => {
    setForced("neutral");
    return () => setForced(null);
  }, [setForced]);
}
