import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { KpiCard } from "../../components/ui/KpiCard";
import { FilterPills } from "../../components/ui/FilterPills";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { useToast } from "../../components/ui/Toast";
import { useAuth } from "../../lib/auth";
import { apiFetch, ApiError } from "../../lib/api";
import type { ApiActivityLog, ApiAgence, ApiUser, Paginated, UserRole } from "../../lib/types";
import { cn, initials } from "../../lib/utils";
import { PERMS } from "./data";

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "superadmin", label: "Super Administrateur" },
  { value: "admin", label: "Administrateur" },
  { value: "manager", label: "Manager" },
  { value: "agent", label: "Agent" },
  { value: "readonly", label: "Lecture seule" },
];

const ROLE_BADGE: Record<UserRole, "gold" | "info" | "prospect" | "muted" | "pending"> = {
  superadmin: "gold",
  admin: "info",
  manager: "prospect",
  agent: "muted",
  readonly: "pending",
};

const ROLE_META: Record<UserRole, { icon: string; color: string; desc: string }> = {
  superadmin: { icon: "fa-crown", color: "#F0A500", desc: "Accès total à la plateforme" },
  admin: { icon: "fa-user-shield", color: "#0F2B4C", desc: "Gestion des utilisateurs et agences" },
  manager: { icon: "fa-user-tie", color: "#00B4D8", desc: "Supervision des équipes" },
  agent: { icon: "fa-headset", color: "#7C3AED", desc: "Opérations quotidiennes" },
  readonly: { icon: "fa-eye", color: "#6B7C93", desc: "Consultation uniquement" },
};

const PERM_LABELS = ["Admin", "Manager", "Agent", "Lecture seule"];
const PERM_KEYS = ["admin", "manager", "agent", "readonly"] as const;

/** Rôles affichés dans les cartes et les filtres (la page est réservée à l'admin d'agence). */
const AGENCE_ROLES: UserRole[] = ["admin", "manager", "agent", "readonly"];

/** Rôles qu'un utilisateur peut attribuer, selon son propre rôle. */
function assignableRoles(actor: ApiUser | null): UserRole[] {
  if (!actor) return [];
  if (actor.role === "admin") return AGENCE_ROLES;
  return [];
}

function canManageUsers(actor: ApiUser | null): boolean {
  return !!actor && assignableRoles(actor).length > 0;
}

/** Un utilisateur peut-il modifier/supprimer ce compte cible ? */
function canTouchUser(actor: ApiUser | null, target: ApiUser): boolean {
  if (!actor || !canManageUsers(actor)) return false;
  if (target.id === actor.id) return true;
  return target.role !== "superadmin";
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `il y a ${d} j`;
  return new Date(iso).toLocaleDateString("fr-FR");
}

function activityStyle(action: string): { icon: string; color: string } {
  if (action.startsWith("user.")) return { icon: "fa-user", color: "#0F2B4C" };
  if (action.startsWith("agence.")) return { icon: "fa-building", color: "#00B4D8" };
  return { icon: "fa-bolt", color: "#F0A500" };
}

interface UserForm {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: UserRole;
  agence_id: string;
}

const emptyForm: UserForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "agent",
  agence_id: "",
};

function UserModal({
  open,
  onClose,
  onSaved,
  agences,
  editing,
  actor,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  agences: ApiAgence[];
  editing: ApiUser | null;
  actor: ApiUser;
}) {
  const toast = useToast();
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isSuperAdmin = actor.role === "superadmin";
  const roles = assignableRoles(actor);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      editing
        ? {
            name: editing.name,
            email: editing.email,
            password: "",
            password_confirmation: "",
            role: editing.role,
            agence_id: String(editing.agence_id),
          }
        : {
            ...emptyForm,
            role: roles[0] ?? "agent",
            agence_id: isSuperAdmin ? (agences[0] ? String(agences[0].id) : "") : String(actor.agence_id),
          },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing, agences, actor]);

  const set = (key: keyof UserForm) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const isSelf = editing?.id === actor.id;
  const roleChoices = roles.filter((r) => !isSelf || isSuperAdmin || r !== "superadmin");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const body: Record<string, unknown> = {
      name: form.name,
      email: form.email,
      role: form.role,
    };
    if (isSuperAdmin) body.agence_id = Number(form.agence_id);
    if (form.password) {
      body.password = form.password;
      body.password_confirmation = form.password_confirmation;
    }
    if (!editing) {
      body.password = form.password;
      body.password_confirmation = form.password_confirmation;
      if (!isSuperAdmin) body.agence_id = actor.agence_id;
    }

    try {
      if (editing) {
        await apiFetch(`/users/${editing.id}`, { method: "PUT", body });
        toast.success("Utilisateur mis à jour.");
      } else {
        await apiFetch("/users", { method: "POST", body });
        toast.success("Utilisateur créé.");
      }
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        const flat: Record<string, string> = {};
        Object.entries(err.errors).forEach(([k, v]) => (flat[k] = v[0]));
        setErrors(flat);
      }
      toast.error(err instanceof Error ? err.message : "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
      icon={editing ? "fa-user-edit" : "fa-user-plus"}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button type="submit" form="user-form" icon="fa-save" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit}>
        <FormGrid>
          <Field label="Nom complet" required error={errors.name}>
            <Input value={form.name} onChange={set("name")} placeholder="Prénom Nom" required />
          </Field>
          <Field label="Email" required error={errors.email}>
            <Input type="email" value={form.email} onChange={set("email")} placeholder="email@dtscrm.tn" required />
          </Field>
          <Field
            label={editing ? "Nouveau mot de passe" : "Mot de passe"}
            required={!editing}
            hint={editing ? "Laisser vide pour ne pas changer" : undefined}
            error={errors.password}
          >
            <Input
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder={editing ? "••••••••" : "Min. 8 caractères"}
              required={!editing}
            />
          </Field>
          <Field label="Confirmer le mot de passe" required={!editing} error={errors.password_confirmation}>
            <Input
              type="password"
              value={form.password_confirmation}
              onChange={set("password_confirmation")}
              required={!editing}
            />
          </Field>
          <Field label="Rôle" required error={errors.role}>
            <Select value={form.role} onChange={set("role")} disabled={isSelf && !isSuperAdmin}>
              {roleChoices.map((r) => (
                <option key={r} value={r}>{ROLE_OPTIONS.find((o) => o.value === r)?.label}</option>
              ))}
            </Select>
          </Field>
          {isSuperAdmin ? (
            <Field label="Agence" required error={errors.agence_id}>
              <Select value={form.agence_id} onChange={set("agence_id")} required>
                {agences.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({a.code})</option>
                ))}
              </Select>
            </Field>
          ) : (
            <Field label="Agence">
              <Input value={actor.agence?.name ?? "—"} disabled readOnly />
            </Field>
          )}
        </FormGrid>
        {isSelf && (
          <p className="mt-3 text-[12px] text-muted">Vous ne pouvez pas modifier votre propre rôle.</p>
        )}
      </form>
    </Modal>
  );
}

function AgenceDetailModal({ agenceId, onClose }: { agenceId: number | null; onClose: () => void }) {
  const [agence, setAgence] = useState<ApiAgence | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (agenceId === null) {
      setAgence(null);
      return;
    }
    setLoading(true);
    apiFetch<{ agence: ApiAgence }>(`/agences/${agenceId}`)
      .then((res) => setAgence(res.agence))
      .catch(() => setAgence(null))
      .finally(() => setLoading(false));
  }, [agenceId]);

  const row = (label: string, value: React.ReactNode) => (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-line last:border-0">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className="text-[13px] font-medium text-ink text-right">{value ?? "—"}</span>
    </div>
  );

  return (
    <Modal
      open={agenceId !== null}
      onClose={onClose}
      title="Mon agence"
      icon="fa-building"
      size="md"
      footer={<Button variant="secondary" onClick={onClose}>Fermer</Button>}
    >
      {loading || !agence ? (
        <div className="text-center py-8 text-muted text-[13px]">Chargement…</div>
      ) : (
        <>
          <div className="flex items-center gap-3 pb-4 mb-2 border-b border-line">
            {agence.logo ? (
              <img src={agence.logo} alt={agence.name} className="w-12 h-12 rounded-xl object-cover border border-line" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal to-gold flex items-center justify-center text-white">
                <i className="fas fa-building" />
              </div>
            )}
            <div>
              <div className="font-display font-bold text-navy">{agence.name}</div>
              <div className="text-[12px] text-muted">{agence.code}</div>
            </div>
            <Badge tone={agence.is_active ? "success" : "muted"} className="ml-auto">
              {agence.is_active ? "Active" : "Inactive"}
            </Badge>
          </div>
          {row("Raison sociale", agence.legal_name)}
          {row("N° d'enregistrement", agence.registration_number)}
          {row("N° TVA", agence.tva_number)}
          {row("Taux TVA", agence.tva_rate ? `${agence.tva_rate} %` : null)}
          {row("Devise", agence.currency)}
          {row("Préfixe devis", agence.quote_prefix)}
          {row("Préfixe facture", agence.invoice_prefix)}
          {row("Adresse", agence.address)}
          {row("Téléphone", agence.phone)}
          {row("Email", agence.email)}
          {row("Membres", agence.users_count ?? "—")}
        </>
      )}
    </Modal>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-line last:border-0">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className="text-[13px] font-medium text-ink text-right">{children}</span>
    </div>
  );
}

function UserDetailModal({ user, onClose }: { user: ApiUser | null; onClose: () => void }) {
  if (!user) return null;
  return (
    <Modal open={!!user} onClose={onClose} title="Détail de l'utilisateur" icon="fa-user" size="sm"
      footer={<Button variant="secondary" onClick={onClose}>Fermer</Button>}>
      <div className="flex items-center gap-3 pb-4 mb-2 border-b border-line">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal to-gold flex items-center justify-center text-base font-bold text-white">
          {initials(user.name)}
        </div>
        <div>
          <div className="font-display font-bold text-navy">{user.name}</div>
          <div className="text-[12px] text-muted">{user.email}</div>
        </div>
        <Badge tone={ROLE_BADGE[user.role]} className="ml-auto">{user.role_label}</Badge>
      </div>
      <DetailRow label="ID">#{user.id}</DetailRow>
      <DetailRow label="Rôle">{user.role_label}</DetailRow>
      <DetailRow label="Agence">
        {user.agence ? `${user.agence.name} (${user.agence.code})` : "—"}
      </DetailRow>
      <DetailRow label="Date de création">
        {new Date(user.created_at).toLocaleString("fr-FR")}
      </DetailRow>
    </Modal>
  );
}

function DeleteModal({
  target,
  onClose,
  onDeleted,
}: {
  target: ApiUser | null;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const toast = useToast();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      await apiFetch(`/users/${target.id}`, { method: "DELETE" });
      toast.success("Utilisateur supprimé.");
      onDeleted();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur lors de la suppression");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={!!target}
      onClose={onClose}
      title="Supprimer l'utilisateur"
      icon="fa-user-times"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="danger" icon="fa-trash" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Suppression…" : "Supprimer"}
          </Button>
        </>
      }
    >
      <p className="text-[13.5px] text-ink">
        Voulez-vous vraiment supprimer <b>{target?.name}</b> ({target?.email}) ? Cette action est irréversible.
      </p>
    </Modal>
  );
}

export default function UtilisateursPage() {
  const { user: me } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState<ApiUser[]>([]);
  const [statsUsers, setStatsUsers] = useState<ApiUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [agences, setAgences] = useState<ApiAgence[]>([]);
  const [activities, setActivities] = useState<ApiActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiUser | null>(null);
  const [deleting, setDeleting] = useState<ApiUser | null>(null);
  const [viewing, setViewing] = useState<ApiUser | null>(null);
  const [agenceModalId, setAgenceModalId] = useState<number | null>(null);

  const canManage = canManageUsers(me);
  const isSuperAdmin = me?.role === "superadmin";

  const load = useCallback(async () => {
    if (!me) return;
    setLoading(true);
    try {
      const [uRes, statsRes, actRes, aRes] = await Promise.all([
        apiFetch<Paginated<ApiUser>>("/users", {
          params: { per_page: 100, search: search || undefined, role: roleFilter === "all" ? undefined : roleFilter },
        }),
        apiFetch<Paginated<ApiUser>>("/users", { params: { per_page: 500 } }),
        apiFetch<Paginated<ApiActivityLog>>("/activity-logs", { params: { per_page: 20 } }),
        isSuperAdmin
          ? apiFetch<Paginated<ApiAgence>>("/agences", { params: { per_page: 100 } })
          : Promise.resolve(null),
      ]);
      setUsers(uRes.data);
      setUsersTotal(uRes.total);
      setStatsUsers(statsRes.data);
      setActivities(actRes.data);
      if (aRes) setAgences(aRes.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [me, search, roleFilter, isSuperAdmin, toast]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (u: ApiUser) => {
    setEditing(u);
    setModalOpen(true);
  };

  useTopbarActions(
    canManage ? (
      <Button size="md" icon="fa-user-plus" onClick={openCreate}>Nouvel utilisateur</Button>
    ) : me ? (
      <Button size="md" variant="secondary" icon="fa-building" onClick={() => setAgenceModalId(me.agence_id)}>Mon agence</Button>
    ) : null,
  );

  // ---- Stats réelles (scopées à l'agence par l'API) ----
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const newThisMonth = statsUsers.filter((u) => new Date(u.created_at).getTime() > monthAgo).length;
  const roleCounts: Record<UserRole, number> = {
    superadmin: 0, admin: 0, manager: 0, agent: 0, readonly: 0,
  };
  statsUsers.forEach((u) => { roleCounts[u.role] = (roleCounts[u.role] ?? 0) + 1; });

  const KPIS = [
    { label: "Membres de l'équipe", value: String(usersTotal || statsUsers.length), icon: "fa-users", tone: "blue" as const, trend: { text: me?.agence?.name ?? "", direction: "flat" as const } },
    { label: "Nouveaux ce mois", value: String(newThisMonth), icon: "fa-user-plus", tone: "gold" as const, trend: { text: "30 derniers jours", direction: "up" as const } },
    { label: "Agents", value: String(roleCounts.agent), icon: "fa-headset", tone: "teal" as const, trend: { text: "opérations quotidiennes", direction: "flat" as const } },
    { label: "Admins & managers", value: String(roleCounts.admin + roleCounts.manager), icon: "fa-user-shield", tone: "purple" as const, trend: { text: "gestion de l'agence", direction: "flat" as const } },
  ];

  // Page réservée à l'administrateur de l'agence
  if (!me || me.role !== "admin") return <Navigate to="/" replace />;

  return (
    <>
      {/* KPIs réels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* Cartes rôles — compteurs réels */}
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-layer-group text-teal" /> Rôles de l'équipe</span>} className="mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {AGENCE_ROLES.map((role) => {
            const meta = ROLE_META[role];
            const count = roleCounts[role];
            return (
              <div key={role} className="border border-line rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm" style={{ background: `${meta.color}20`, color: meta.color }}>
                  <i className={cn("fas", meta.icon)} />
                </div>
                <div>
                  <div className="font-bold text-sm text-navy">{ROLE_OPTIONS.find((r) => r.value === role)?.label}</div>
                  <div className="text-[11.5px] text-muted">{count} membre{count > 1 ? "s" : ""} · {meta.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-5">
        <Panel
          className="xl:col-span-2"
          title={<span className="flex items-center gap-2"><i className="fas fa-users text-teal" /> Membres de l'équipe</span>}
          flush
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" icon="fa-building" onClick={() => setAgenceModalId(me.agence_id)}>
                Mon agence
              </Button>
              {canManage && (
                <Button size="sm" icon="fa-user-plus" onClick={openCreate}>
                  Nouvel utilisateur
                </Button>
              )}
            </div>
          }
        >
          <div className="px-5 py-3.5 border-b border-line flex flex-wrap items-center gap-3">
            <FilterPills
              options={[
                { key: "all", label: "Tous", count: usersTotal || undefined },
                ...ROLE_OPTIONS.filter((r) => AGENCE_ROLES.includes(r.value)).map((r) => ({
                  key: r.value,
                  label: r.label,
                  count: roleCounts[r.value] || undefined,
                })),
              ]}
              value={roleFilter}
              onChange={setRoleFilter}
            />
            <Input
              placeholder="Nom ou email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!w-64 ml-auto"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
                  <th className="px-5 py-3 font-semibold">Utilisateur</th>
                  <th className="px-3 py-3 font-semibold">Rôle</th>
                  <th className="px-3 py-3 font-semibold">Créé le</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="text-center py-10 text-muted">Chargement…</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-10 text-muted">Aucun utilisateur trouvé</td></tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="border-b border-line last:border-0 hover:bg-sand/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-teal to-gold flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                            {initials(u.name)}
                          </div>
                          <div>
                            <div className="font-semibold text-navy text-[13.5px]">{u.name}</div>
                            <div className="text-[11.5px] text-muted">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={ROLE_BADGE[u.role]}>{u.role_label}</Badge>
                      </td>
                      <td className="px-3 py-3 text-[12.5px] text-muted">
                        {new Date(u.created_at).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1 justify-end">
                          <Button
                            variant="ghost" size="sm" icon="fa-eye" className="!px-2"
                            title="Voir le détail"
                            onClick={() => setViewing(u)}
                          />
                          {canTouchUser(me, u) && (
                            <Button
                              variant="ghost" size="sm" icon="fa-edit" className="!px-2"
                              title="Modifier"
                              onClick={() => openEdit(u)}
                            />
                          )}
                          {canTouchUser(me, u) && u.role !== "superadmin" && (
                            <Button
                              variant="ghost" size="sm" icon="fa-trash" className="!px-2 text-danger"
                              title="Supprimer"
                              onClick={() => setDeleting(u)}
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        {/* Journal d'activité réel (scopé à l'agence) */}
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-history text-teal" /> Journal d'activité</span>} flush>
          <div className="px-5 py-2">
            {activities.length === 0 ? (
              <div className="text-center py-8 text-muted text-[13px]">Aucune activité enregistrée</div>
            ) : (
              activities.map((a) => {
                const style = activityStyle(a.action);
                return (
                  <div key={a.id} className="flex gap-2.5 py-3 border-b border-line last:border-0">
                    <div
                      className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[11px] shrink-0"
                      style={{ background: `${style.color}20`, color: style.color }}
                    >
                      <i className={cn("fas", style.icon)} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12.5px] text-navy">
                        <b>{a.causer?.name ?? "Système"}</b> {a.description}
                      </div>
                      <div className="text-[10.5px] text-muted mt-0.5">{timeAgo(a.created_at)}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Panel>
      </div>

      {/* Matrice des permissions — statique pour le moment */}
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-table text-teal" /> Matrice des permissions par rôle</span>} flush>
        <div className="overflow-x-auto px-5 pb-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left py-3 font-semibold text-[12.5px] text-navy">Permission</th>
                {PERM_LABELS.map((l) => <th key={l} className="text-center py-3 font-semibold text-[12.5px] text-navy">{l}</th>)}
              </tr>
            </thead>
            <tbody>
              {PERMS.map((p) => (
                <tr key={p.label} className="border-b border-line last:border-0">
                  <td className="py-3 text-[13px] text-navy">{p.label}</td>
                  {PERM_KEYS.map((k) => (
                    <td key={k} className="text-center py-3">
                      <span className={cn("inline-flex w-6 h-6 rounded-full items-center justify-center text-[10px]", p[k] ? "bg-success/10 text-success-dark" : "bg-sand text-muted")}>
                        <i className={cn("fas", p[k] ? "fa-check" : "fa-minus")} />
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {canManage && (
        <UserModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={load}
          agences={agences}
          editing={editing}
          actor={me}
        />
      )}
      <UserDetailModal user={viewing} onClose={() => setViewing(null)} />
      <DeleteModal target={deleting} onClose={() => setDeleting(null)} onDeleted={load} />
      <AgenceDetailModal agenceId={agenceModalId} onClose={() => setAgenceModalId(null)} />
    </>
  );
}
