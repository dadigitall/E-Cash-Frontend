import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Loader2, Mail, Pencil, Phone, Search, Trash2, UserPlus, X } from "lucide-react";

import api from "../../../services/api";
import AddRequesterModal from "../../users/AddRequesterModal";
import EditEmployeeModal from "../../users/EditEmployeeModal";
import { Pagination, Reveal } from "../../ui/DashboardKit";
import { Avatar, Callout, CompanyChip, EmptyState, ModalShell, PageHeader, Panel, SkeletonRows } from "../../ui/Kit";
import { emojiPoste } from "../../ui/meta";
import { dangerBtnClass, ghostBtnClass, inputClass, primaryBtnClass } from "../../ui/styles";

const PAR_PAGE = 10;

export default function Employee() {

    const [employees, setEmployees] = useState([]);
    const [entreprises, setEntreprises] = useState([]);

    const [entreprise, setEntreprise] = useState("Toutes");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [isRequesterModalOpen, setIsRequesterModalOpen] = useState(false);

    const [editingEmployee, setEditingEmployee] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const [deletingEmployee, setDeletingEmployee] = useState(null);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");


    // =========================
    // CHARGEMENT DES EMPLOYÉS
    // =========================

    async function fetchEmployees() {

        try {

            setLoading(true);
            setError("");

            const response = await api.get("/users");

            const users =
                response.data?.users ??
                response.data?.data ??
                [];

            setEmployees(users);

        } catch (error) {

            console.error(
                "Erreur chargement employés :",
                error.response?.data ?? error
            );

            setError(
                "Impossible de charger les employés."
            );

        } finally {

            setLoading(false);

        }

    }


    // =========================
    // CHARGEMENT DES ENTREPRISES
    // =========================

    async function fetchEntreprises() {

        try {

            const response = await api.get("/entreprises");

            const data =
                Array.isArray(response.data)
                    ? response.data
                    : response.data?.data ?? [];

            setEntreprises(data);

        } catch (error) {

            console.error(
                "Erreur chargement entreprises :",
                error.response?.data ?? error
            );

        }

    }


    useEffect(() => {

        fetchEmployees();
        fetchEntreprises();

    }, []);


    // =========================
    // FILTRAGE
    // =========================

    const filteredEmployees =
        employees.filter((employee) => {

            const matchEntreprise =
                entreprise === "Toutes" ||
                employee?.entreprise?.nom === entreprise;

            const term = search.trim().toLowerCase();

            const matchSearch =
                term === "" ||
                employee?.name?.toLowerCase().includes(term) ||
                employee?.email?.toLowerCase().includes(term);

            return matchEntreprise && matchSearch;

        });


    // =========================
    // PAGINATION (frontend)
    // =========================

    const totalPages = Math.max(
        1,
        Math.ceil(filteredEmployees.length / PAR_PAGE)
    );

    const employeesPage = filteredEmployees.slice(
        (page - 1) * PAR_PAGE,
        page * PAR_PAGE
    );

    // Revenir à la page 1 quand le filtre change
    useEffect(() => {

        setPage(1);

    }, [entreprise, search]);


    // =========================
    // AJOUT EMPLOYÉ
    // =========================

    // La fenêtre reste ouverte : elle affiche la confirmation (email envoyé)
    async function handleEmployeeCreated() {
        await fetchEmployees();
    }


    // =========================
    // MODIFICATION EMPLOYÉ
    // =========================

    function openEditModal(employee) {

        setEditingEmployee(employee);
        setIsEditModalOpen(true);

    }

    async function handleEmployeeUpdated() {

        setIsEditModalOpen(false);
        setEditingEmployee(null);

        await fetchEmployees();

    }


    // =========================
    // SUPPRESSION EMPLOYÉ
    // =========================

    function openDeleteConfirm(employee) {

        setDeletingEmployee(employee);
        setDeleteError("");
        setIsDeleteConfirmOpen(true);

    }

    async function handleConfirmDelete() {

        setDeleting(true);
        setDeleteError("");

        try {

            await api.delete(`/users/${deletingEmployee.id}`);

            setIsDeleteConfirmOpen(false);
            setDeletingEmployee(null);

            await fetchEmployees();

        } catch (error) {

            console.error(
                "Erreur suppression employé :",
                error.response?.data ?? error
            );

            setDeleteError(
                error.response?.data?.message ??
                "Impossible de supprimer cet employé."
            );

        } finally {

            setDeleting(false);

        }

    }


    const reduce = useReducedMotion();
    const nomsEntreprises = entreprises.map((e) => e.nom);
    const compte = (nom) => employees.filter((e) => e?.entreprise?.nom === nom).length;

    return (
        <div className="space-y-8">
            <PageHeader
                emoji="👥"
                eyebrow="Équipe"
                title="Employés"
                description="Tous les utilisateurs de GreenPay et DA Digit All : coordonnées, poste et entreprise. Modifiez ou retirez un compte en un clic."
                actions={
                    <button type="button" onClick={() => setIsRequesterModalOpen(true)} className={primaryBtnClass}>
                        <UserPlus size={18} />
                        Ajouter un utilisateur
                    </button>
                }
            />

            {/* FILTRES */}
            <Reveal>
                <div className="card flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center">
                    <label className="relative flex-1">
                        <span className="sr-only">Rechercher un employé</span>
                        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Rechercher par nom ou email…"
                            className={`${inputClass} pl-11 pr-10`}
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Effacer la recherche"
                                className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-brand-soft hover:text-ink"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </label>

                    <div role="radiogroup" aria-label="Filtrer par entreprise" className="flex flex-wrap gap-2">
                        {["Toutes", ...nomsEntreprises].map((nom) => {
                            const actif = entreprise === nom;
                            return (
                                <button
                                    key={nom}
                                    type="button"
                                    role="radio"
                                    aria-checked={actif}
                                    onClick={() => setEntreprise(nom)}
                                    className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                                        actif ? "text-white" : "bg-canvas text-ink/80 ring-1 ring-line hover:ring-brand/40"
                                    }`}
                                >
                                    {actif && (
                                        <motion.span
                                            layoutId="filtre-entreprise"
                                            className="absolute inset-0 rounded-full bg-linear-to-r from-brand to-brand-deep shadow-[0_10px_20px_-12px_var(--glow)]"
                                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative">{nom === "Toutes" ? "🌐 Toutes" : nom}</span>
                                    <span className={`num relative rounded-full px-1.5 text-xs ${actif ? "bg-white/20" : "bg-surface"}`}>
                                        {nom === "Toutes" ? employees.length : compte(nom)}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </Reveal>

            {/* LISTE */}
            {error ? (
                <Callout tone="danger" title="Chargement impossible">
                    <p>{error}</p>
                    <button type="button" onClick={fetchEmployees} className={`${dangerBtnClass} mt-3`}>
                        Réessayer
                    </button>
                </Callout>
            ) : (
                <Panel
                    emoji="📇"
                    title="Annuaire"
                    description={
                        search || entreprise !== "Toutes"
                            ? `${filteredEmployees.length} résultat${filteredEmployees.length > 1 ? "s" : ""} pour vos filtres.`
                            : "Cliquez sur ✏️ pour modifier un employé ou 🗑️ pour le retirer."
                    }
                    count={loading ? undefined : filteredEmployees.length}
                    bodyClassName="p-0"
                >
                    {loading ? (
                        <div className="p-5 sm:p-6">
                            <SkeletonRows rows={5} label="Chargement des employés…" />
                        </div>
                    ) : filteredEmployees.length === 0 ? (
                        <EmptyState
                            compact
                            emoji={search ? "🔍" : "🧑‍🤝‍🧑"}
                            title={search ? "Aucun employé ne correspond" : "Aucun employé pour le moment"}
                            description={
                                search
                                    ? "Vérifiez l'orthographe ou essayez avec l'email."
                                    : "Ajoutez un premier utilisateur : il recevra un email pour activer son compte."
                            }
                            action={
                                search ? (
                                    <button type="button" onClick={() => setSearch("")} className={ghostBtnClass}>
                                        Effacer la recherche
                                    </button>
                                ) : (
                                    <button type="button" onClick={() => setIsRequesterModalOpen(true)} className={primaryBtnClass}>
                                        <UserPlus size={17} /> Ajouter un utilisateur
                                    </button>
                                )
                            }
                        />
                    ) : (
                        <>
                            {/* En-têtes (desktop) */}
                            <div className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] gap-4 border-b border-line bg-canvas/60 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted lg:grid">
                                <span>🙋 Employé</span>
                                <span>💬 WhatsApp</span>
                                <span>💼 Poste</span>
                                <span>🏢 Entreprise</span>
                                <span className="w-[84px] text-right">Actions</span>
                            </div>

                            <ul className="divide-y divide-line">
                                {employeesPage.map((employee, i) => (
                                    <motion.li
                                        key={employee.id}
                                        initial={reduce ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: Math.min(i * 0.035, 0.3) }}
                                        className="group grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-brand-soft/35 sm:px-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-4"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <Avatar name={employee.name} size={42} />
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-ink">{employee.name}</p>
                                                <p className="flex items-center gap-1.5 truncate text-sm text-muted">
                                                    <Mail size={13} className="shrink-0" />
                                                    <span className="truncate">{employee.email}</span>
                                                </p>
                                            </div>
                                        </div>

                                        <p className="num flex items-center gap-1.5 text-sm text-ink/80">
                                            <Phone size={13} className="shrink-0 text-muted lg:hidden" />
                                            {employee.telephone_whatsapp ?? "—"}
                                        </p>

                                        <p className="text-sm text-ink/85">
                                            {employee.poste?.nom ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 ring-1 ring-line">
                                                    <span aria-hidden>{emojiPoste(employee.poste.nom)}</span>
                                                    {employee.poste.nom}
                                                </span>
                                            ) : (
                                                "—"
                                            )}
                                        </p>

                                        <div>
                                            {employee.entreprise?.nom ? (
                                                <CompanyChip nom={employee.entreprise.nom} size={20} />
                                            ) : (
                                                <span className="text-sm text-muted">—</span>
                                            )}
                                        </div>

                                        <div className="flex gap-1.5 lg:w-[84px] lg:justify-end">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(employee)}
                                                title="Modifier"
                                                aria-label={`Modifier ${employee.name}`}
                                                className="grid size-9 place-items-center rounded-xl text-muted ring-1 ring-line transition hover:-translate-y-0.5 hover:bg-brand-soft hover:text-brand hover:ring-brand/30"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openDeleteConfirm(employee)}
                                                title="Supprimer"
                                                aria-label={`Supprimer ${employee.name}`}
                                                className="grid size-9 place-items-center rounded-xl text-muted ring-1 ring-line transition hover:-translate-y-0.5 hover:bg-rose-50 hover:text-rose-600 hover:ring-rose-200"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </motion.li>
                                ))}
                            </ul>

                            <div className="px-5 pb-5">
                                <Pagination current={page} last={totalPages} total={filteredEmployees.length} onChange={setPage} />
                            </div>
                        </>
                    )}
                </Panel>
            )}

            {/* MODAL AJOUT */}
            <AddRequesterModal
                isOpen={isRequesterModalOpen}
                onClose={() => setIsRequesterModalOpen(false)}
                onSuccess={handleEmployeeCreated}
            />

            {/* MODAL MODIFICATION */}
            <EditEmployeeModal
                isOpen={isEditModalOpen}
                employee={editingEmployee}
                entreprises={entreprises}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={handleEmployeeUpdated}
            />

            {/* MODAL CONFIRMATION SUPPRESSION */}
            <ModalShell
                open={isDeleteConfirmOpen}
                manageKeyboard
                onClose={() => setIsDeleteConfirmOpen(false)}
                emoji="🗑️"
                title="Supprimer cet employé ?"
                description="L'employé n'aura plus accès à E-Cash et ne pourra plus faire de demandes."
                size="sm"
                footer={
                    <>
                        <button type="button" onClick={() => setIsDeleteConfirmOpen(false)} className={ghostBtnClass}>
                            Annuler
                        </button>
                        <button type="button" onClick={handleConfirmDelete} disabled={deleting} className={dangerBtnClass}>
                            {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                            {deleting ? "Suppression…" : "Supprimer le compte"}
                        </button>
                    </>
                }
            >
                <div className="space-y-4 px-5 py-6 sm:px-7">
                    {deletingEmployee && (
                        <div className="flex items-center gap-3 rounded-2xl bg-rose-50/70 p-3.5 ring-1 ring-rose-100">
                            <Avatar name={deletingEmployee.name} size={42} />
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-ink">{deletingEmployee.name}</p>
                                <p className="truncate text-sm text-muted">{deletingEmployee.email}</p>
                            </div>
                        </div>
                    )}
                    <Callout tone="warning" emoji="⚠️">
                        Ses demandes et dépenses restent dans l'historique. Pour lui redonner accès, ajoutez-le à nouveau avec la même adresse.
                    </Callout>
                    {deleteError && <Callout tone="danger">{deleteError}</Callout>}
                </div>
            </ModalShell>
        </div>
    );
}
