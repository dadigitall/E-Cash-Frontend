import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import { CalendarDays, ChevronDown, LogOut, Menu, X } from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useCompany } from "../../theme/CompanyThemeProvider";
import { COMPANIES } from "../../theme/companies";
import { CompanyLogo } from "../ui/DashboardKit";
import { Avatar, CoinMark } from "../ui/Kit";
import { ROLES, dateDuJour, salutation } from "../ui/meta";
import { MENUS, menuKey } from "./nav.config";

const EASE = [0.2, 0.8, 0.2, 1];

/* Astuces affichées en bas du menu, selon le rôle */
const ASTUCES = {
  manager: [
    ["💳", "Acceptez une demande puis choisissez la caisse qui la financera."],
    ["📸", "Justificatif illisible ? Rejetez-le : l'employé pourra en déposer un nouveau."],
    ["🔄", "Une caisse à sec ? Un emprunt intercaisses la renfloue en deux clics."],
    ["📊", "Le rapport du mois s'exporte en PDF ou Excel pour la direction."],
  ],
  supervisor: [
    ["📉", "La jauge du solde total compare les sorties aux entrées du mois."],
    ["🔍", "Filtrez les demandes par entreprise ou par employé pour un contrôle ciblé."],
    ["📊", "Exportez les mouvements d'une période précise depuis la page Rapport."],
    ["🔄", "Suivez les emprunts en cours entre caisses et leur remboursement."],
  ],
  requester: [
    ["⏳", "Une seule demande active à la fois : terminez-la pour en créer une nouvelle."],
    ["📸", "Photographiez votre reçu à plat et bien éclairé pour qu'il soit validé vite."],
    ["🧾", "Indiquez le montant réellement dépensé, même s'il diffère de l'estimation."],
  ],
};

/* ------------------------------------------------------------------ */
/* Astuce tournante                                                    */
/* ------------------------------------------------------------------ */
function Astuce({ role }) {
  const liste = ASTUCES[role] ?? ASTUCES.requester;
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % liste.length), 9000);
    return () => clearInterval(t);
  }, [liste.length, reduce]);

  const [emoji, texte] = liste[i % liste.length];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-current/[0.06] p-4 ring-1 ring-current/10">
      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-side-title/80">
        <span aria-hidden>💡</span> Astuce
      </p>
      <AnimatePresence mode="wait">
        <motion.p
          key={i}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
          className="flex gap-2 text-[13px] leading-snug"
        >
          <span aria-hidden className="text-base">
            {emoji}
          </span>
          <span>{texte}</span>
        </motion.p>
      </AnimatePresence>
      <div className="mt-3 flex gap-1">
        {liste.map((_, k) => (
          <button
            key={k}
            type="button"
            aria-label={`Astuce ${k + 1}`}
            onClick={() => setI(k)}
            className={`h-1 rounded-full transition-all ${k === i % liste.length ? "w-5 bg-side-active" : "w-1.5 bg-current/25"}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Menu latéral                                                        */
/* ------------------------------------------------------------------ */
function SidebarContent({ menu, role, companyKey, groupId, onNavigate, onClose, onLogout }) {
  const entreprise = COMPANIES[companyKey];
  const roleMeta = ROLES[role];

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-side text-side-ink">
      {/* Décor : halo + grain */}
      <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-side-active/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07]" />

      <div className="relative px-5 pb-4 pt-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CoinMark size={46} />
            <div>
              <p className="font-display text-[1.6rem] font-extrabold leading-none tracking-tight text-side-title">
                E-Cash
              </p>
              <p className="mt-1 text-xs opacity-70">Caisse de dépenses</p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le menu"
              className="grid size-9 place-items-center rounded-xl transition hover:rotate-90 hover:bg-current/10 lg:hidden"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-current/[0.06] p-3 ring-1 ring-current/10">
          {entreprise ? (
            <>
              <CompanyLogo companyKey={companyKey} size={40} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-side-title">{entreprise.nom}</p>
                <p className="text-xs opacity-70">Votre caisse de dépenses</p>
              </div>
            </>
          ) : (
            <>
              <div className="flex -space-x-2.5">
                <CompanyLogo companyKey="gp" size={36} className="rounded-full outline-2 outline-side" />
                <CompanyLogo companyKey="da" size={36} className="rounded-full outline-2 outline-side" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight text-side-title">GreenPay · DA Digit All</p>
                <p className="text-xs opacity-70">Vue des deux entreprises</p>
              </div>
            </>
          )}
        </div>

        {roleMeta && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-side-active px-3 py-1 text-xs font-bold text-side-active-ink shadow-sm">
            <span aria-hidden>{roleMeta.emoji}</span>
            {roleMeta.label}
          </p>
        )}
      </div>

      <nav aria-label="Navigation principale" className="relative flex-1 overflow-y-auto px-3 pb-4">
        <p className="mb-2 px-4 text-[11px] font-bold uppercase tracking-[0.16em] opacity-50">Menu</p>

        <LayoutGroup id={groupId}>
          <ul className="space-y-1">
            {menu.map((item, i) => (
              <motion.li
                key={item.to}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 + i * 0.05, duration: 0.45, ease: EASE }}
              >
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  title={item.description}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold transition-colors ${
                      isActive ? "text-side-active-ink" : "hover:bg-current/[0.07]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 rounded-2xl bg-side-active shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)]"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span
                        aria-hidden
                        className={`relative grid size-9 shrink-0 place-items-center rounded-xl text-lg transition ${
                          isActive ? "bg-white/30" : "bg-current/[0.07] group-hover:bg-current/[0.12]"
                        }`}
                      >
                        <span className="transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-12">
                          {item.emoji}
                        </span>
                      </span>
                      <span className="relative min-w-0 flex-1 truncate">{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="nav-dot"
                          className="relative size-1.5 rounded-full bg-current"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </motion.li>
            ))}
          </ul>
        </LayoutGroup>
      </nav>

      <div className="relative space-y-3 px-4 pb-5">
        <Astuce role={role} />
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold opacity-80 transition hover:bg-rose-500/15 hover:text-rose-400 hover:opacity-100"
        >
          <LogOut size={17} />
          Se déconnecter
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Menu utilisateur                                                    */
/* ------------------------------------------------------------------ */
function UserMenu({ user, sousTitre, roleMeta, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const nomComplet = user?.name ?? user?.nom ?? user?.full_name ?? user?.prenom ?? "";
  const prenom = nomComplet.trim().split(/\s+/)[0] || "Utilisateur";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 rounded-2xl py-1.5 pl-1.5 pr-3 transition hover:bg-brand-soft"
      >
        <span className="relative">
          <Avatar name={nomComplet || prenom} size={40} />
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-500 ring-2 ring-surface" />
        </span>

        <span className="hidden text-left sm:block">
          <span className="block max-w-44 truncate text-sm font-bold leading-tight text-ink">{prenom}</span>
          {sousTitre && <span className="block max-w-44 truncate text-xs text-muted">{sousTitre}</span>}
        </span>

        <ChevronDown size={16} className={`text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute right-0 z-30 mt-2 w-72 origin-top-right overflow-hidden rounded-3xl bg-surface p-2 shadow-2xl ring-1 ring-black/5"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-brand-soft to-accent-soft/60 p-3">
              <Avatar name={nomComplet || prenom} size={44} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{nomComplet || prenom}</p>
                {user?.email && <p className="truncate text-xs text-muted">{user.email}</p>}
                {roleMeta && (
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold text-ink">
                    <span aria-hidden>{roleMeta.emoji}</span>
                    {roleMeta.label}
                  </p>
                )}
              </div>
            </div>

            {roleMeta && (
              <p className="px-3 pb-1 pt-3 text-xs leading-relaxed text-muted">{roleMeta.description}</p>
            )}

            <div className="my-1.5 h-px bg-line" />

            <button
              type="button"
              role="menuitem"
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut size={17} />
              Se déconnecter
              <span aria-hidden className="ml-auto">👋</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fond d'ambiance animé                                               */
/* ------------------------------------------------------------------ */
function Ambiance() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -right-40 -top-40 size-[34rem] rounded-full bg-brand/[0.07] blur-3xl"
        animate={reduce ? undefined : { x: [0, -60, 0], y: [0, 40, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-48 left-1/4 size-[30rem] rounded-full bg-accent/[0.08] blur-3xl"
        animate={reduce ? undefined : { x: [0, 70, 0], y: [0, -30, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-dots opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */
export default function AppLayout({ children }) {
  const ctx = useAuth();
  const { logout } = ctx;
  // Le contexte expose { auth: { user, role… } }
  const user = ctx?.auth?.user ?? ctx?.user?.user ?? ctx?.user ?? null;
  const { key: companyKey } = useCompany();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [roleApi, setRoleApi] = useState(null);

  // Rôle connu dans le contexte, sinon on le demande à l'API
  const cle = menuKey(ctx?.auth ?? ctx, roleApi);

  useEffect(() => {
    if (cle) return;
    api
      .get("/me")
      .then((res) => setRoleApi(res.data?.role ?? res.data?.user?.poste?.role ?? ""))
      .catch(() => {});
  }, [cle]);

  const pret = cle !== null;
  const menu = MENUS[cle ?? "requester"];
  const roleMeta = ROLES[cle];

  // Page courante (route la plus précise)
  const courante = [...menu]
    .sort((a, b) => b.to.length - a.to.length)
    .find((i) => pathname === i.to || pathname.startsWith(`${i.to}/`));

  // Page autorisée pour ce rôle ? (rien n'est bloqué tant que le rôle est inconnu)
  // « /dashboard » est l'accueil de tout le monde ; ses sous-pages ne sont
  // ouvertes qu'aux rôles qui les ont dans leur menu.
  const chemin = pathname.replace(/\/+$/, "") || "/";
  const autorise =
    !pret ||
    chemin === "/dashboard" ||
    menu.some((i) => i.to !== "/dashboard" && (chemin === i.to || chemin.startsWith(`${i.to}/`)));

  useEffect(() => {
    if (pret && !autorise) navigate("/dashboard", { replace: true });
  }, [pret, autorise, navigate]);

  // Sous-titre de l'utilisateur : son entreprise, sinon son email
  const e = user?.entreprise;
  const nomEntreprise = typeof e === "string" ? e : (e?.nom ?? user?.entreprise_nom);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (ev) => ev.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function handleLogout() {
    logout?.();
    navigate("/", { replace: true });
  }

  const salut = salutation();
  const prenom = (user?.name ?? "").trim().split(/\s+/)[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh overflow-hidden bg-canvas text-ink">
        <aside className="hidden w-[290px] shrink-0 shadow-[8px_0_30px_-20px_rgba(0,0,0,0.25)] lg:block">
          <SidebarContent
            menu={menu}
            role={cle}
            companyKey={companyKey}
            groupId="desktop"
            onLogout={handleLogout}
          />
        </aside>

        <AnimatePresence>
          {drawerOpen && (
            <>
              <motion.div
                key="overlay"
                className="fixed inset-0 z-30 bg-ink/50 backdrop-blur-sm lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawerOpen(false)}
              />
              <motion.aside
                key="drawer"
                className="fixed inset-y-0 left-0 z-40 w-[290px] shadow-2xl lg:hidden"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 340, damping: 34 }}
              >
                <SidebarContent
                  menu={menu}
                  role={cle}
                  companyKey={companyKey}
                  groupId="mobile"
                  onNavigate={() => setDrawerOpen(false)}
                  onClose={() => setDrawerOpen(false)}
                  onLogout={handleLogout}
                />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="relative flex min-w-0 flex-1 flex-col">
          <Ambiance />

          <header className="glass sticky top-0 z-20 flex h-[76px] shrink-0 items-center justify-between gap-4 px-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Ouvrir le menu"
                className="grid size-11 place-items-center rounded-2xl text-ink transition hover:bg-brand-soft lg:hidden"
              >
                <Menu size={22} />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={courante?.to ?? "accueil"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="flex min-w-0 items-center gap-3"
                >
                  <span aria-hidden className="hidden text-2xl sm:block">
                    {courante?.emoji ?? "🏠"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-bold leading-tight text-ink">
                      {courante?.label ?? "Tableau de bord"}
                    </p>
                    <p className="hidden truncate text-xs text-muted md:block">
                      {courante?.description ?? (prenom ? `${salut.emoji} ${salut.texte}, ${prenom}` : "")}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 rounded-2xl border border-line bg-surface/70 px-3.5 py-2 text-sm text-muted xl:flex">
                <CalendarDays size={16} className="text-brand" />
                {dateDuJour()}
              </span>
              {prenom && (
                <span className="hidden items-center gap-1.5 text-sm font-medium text-ink 2xl:flex">
                  <span aria-hidden className="animate-wiggle">
                    {salut.emoji}
                  </span>
                  {salut.texte}
                </span>
              )}
              <UserMenu
                user={user}
                sousTitre={nomEntreprise ?? user?.email}
                roleMeta={roleMeta}
                onLogout={handleLogout}
              />
            </div>
          </header>

          <main id="contenu" className="relative flex-1 overflow-y-auto">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-8 sm:pt-8"
            >
              {pret && autorise ? (
                (children ?? <Outlet />)
              ) : (
                <div className="grid place-items-center py-24">
                  <span className="text-4xl animate-float" aria-hidden>
                    🪙
                  </span>
                  <p className="mt-3 text-sm text-muted">Préparation de votre espace…</p>
                </div>
              )}
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
