import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { KpiCard } from "../../components/ui/KpiCard";
import { useToast } from "../../components/ui/Toast";
import { useAuth } from "../../lib/auth";
import { apiFetch, ApiError } from "../../lib/api";
import type { ApiActivityLog, ApiAgence, ApiUser, Paginated, UserRole } from "../../lib/types";
import { cn, initials } from "../../lib/utils";
import { PERMS } from "../../features/utilisateurs/data";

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
  currentUserId,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  agences: ApiAgence[];
  editing: ApiUser | null;
  currentUserId?: number;
}) {
  const toast = useToast();
  const { user: me } = useAuth();
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
        : { ...emptyForm, agence_id: agences[0] ? String(agences[0].id) : "" },
    );
  }, [open, editing, agences]);

  const set = (key: keyof UserForm) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const isSelf = editing?.id === currentUserId;
  const isSuperAdminTarget = editing?.role === "superadmin";
  const canTouchSuperAdmin = me?.role === "superadmin";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const body: Record<string, unknown> = {
      name: form.name,
      email: form.email,
      role: form.role,
      agence_id: Number(form.agence_id),
    };
    if (form.password) {
      body.password = form.password;
      body.password_confirmation = form.password_confirmation;
    }
    if (!editing) {
      body.password = form.password;
      body.password_confirmation = form.password_confirmation;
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

  const roleChoices = ROLE_OPTIONS.filter((r) => r.value !== "superadmin" || canTouchSuperAdmin);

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
            <Select value={form.role} onChange={set("role")} disabled={isSelf || (isSuperAdminTarget && !canTouchSuperAdmin)}>
              {roleChoices.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Agence" required error={errors.agence_id}>
            <Select value={form.agence_id} onChange={set("agence_id")} required>
              {agences.map((a) => (
                <option key={a.id} value={a.id}>{a.name} ({a.code})</option>
              ))}
            </Select>
          </Field>
        </FormGrid>
        {isSelf && (
          <p className="mt-3 text-[12px] text-muted">Vous ne pouvez pas modifier votre propre rôle.</p>
        )}
      </form>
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

export default function SuperAdminUtilisateursPage() {
  const { user: me } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState<ApiUser[]>([]);
  const [statsUsers, setStatsUsers] = useState<ApiUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [agences, setAgences] = useState<ApiAgence[]>([]);
  const [agencesTotal, setAgencesTotal] = useState(0);
  const [activities, setActivities] = useState<ApiActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiUser | null>(null);
  const [deleting, setDeleting] = useState<ApiUser | null>(null);
  const [viewing, setViewing] = useState<ApiUser | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, aRes, actRes, statsRes] = await Promise.all([
        apiFetch<Paginated<ApiUser>>("/users", { params: { per_page: 100, search: search || undefined, role: roleFilter || undefined } }),
        apiFetch<Paginated<ApiAgence>>("/agences", { params: { per_page: 100 } }),
        apiFetch<Paginated<ApiActivityLog>>("/activity-logs", { params: { per_page: 20 } }),
        apiFetch<Paginated<ApiUser>>("/users", { params: { per_page: 500 } }),
      ]);
      setUsers(uRes.data);
      setUsersTotal(uRes.total);
      setAgences(aRes.data);
      setAgencesTotal(aRes.total);
      setActivities(actRes.data);
      setStatsUsers(statsRes.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, toast]);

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

  // ---- Stats réelles ----
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const newThisMonth = statsUsers.filter((u) => new Date(u.created_at).getTime() > monthAgo).length;
  const roleCounts: Record<UserRole, number> = {
    superadmin: 0, admin: 0, manager: 0, agent: 0, readonly: 0,
  };
  statsUsers.forEach((u) => { roleCounts[u.role] = (roleCounts[u.role] ?? 0) + 1; });

  const KPIS = [
    { label: "Total utilisateurs", value: String(usersTotal || statsUsers.length), icon: "fa-users", tone: "blue" as const, trend: { text: `${roleCounts.agent} agents`, direction: "flat" as const } },
    { label: "Nouveaux ce mois", value: String(newThisMonth), icon: "fa-user-plus", tone: "gold" as const, trend: { text: "30 derniers jours", direction: "up" as const } },
    { label: "Agences", value: String(agencesTotal || agences.length), icon: "fa-building", tone: "teal" as const, trend: { text: "actives et inactives", direction: "flat" as const } },
    { label: "Super administrateurs", value: String(roleCounts.superadmin), icon: "fa-crown", tone: "rose" as const, trend: { text: "accès total", direction: "flat" as const } },
  ];

  return (
    <>
      {/* KPIs réels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* Cartes rôles — compteurs réels */}
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-layer-group text-teal" /> Rôles de l'équipe</span>} className="mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {(Object.keys(ROLE_META) as UserRole[]).map((role) => {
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
        title={<span className="flex items-center gap-2"><i className="fas fa-users text-teal" /> Utilisateurs de la plateforme</span>}
        flush
        action={
          <Button size="sm" icon="fa-user-plus" onClick={openCreate}>
            Nouvel utilisateur
          </Button>
        }
      >
        <div className="px-5 py-3.5 border-b border-line flex flex-wrap items-center gap-3">
          <Input
            placeholder="Nom ou email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="!w-64"
          />
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="!w-52">
            <option value="">Tous les rôles</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
                <th className="px-5 py-3 font-semibold">Utilisateur</th>
                <th className="px-3 py-3 font-semibold">Rôle</th>
                <th className="px-3 py-3 font-semibold">Agence</th>
                <th className="px-3 py-3 font-semibold">Créé le</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-10 text-muted">Chargement…</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-muted">Aucun utilisateur trouvé</td></tr>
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
                    <td className="px-3 py-3 text-[13px] text-ink">
                      {u.agence ? `${u.agence.name} (${u.agence.code})` : "—"}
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
                        <Button
                          variant="ghost" size="sm" icon="fa-edit" className="!px-2"
                          title="Modifier"
                          onClick={() => openEdit(u)}
                        />
                        {!(u.id === me?.id || (u.role === "superadmin" && me?.role !== "superadmin")) && (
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

      {/* Journal d'activité réel */}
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

      <UserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={load}
        agences={agences.filter((a) => a.is_active)}
        editing={editing}
        currentUserId={me?.id}
      />
      <UserDetailModal user={viewing} onClose={() => setViewing(null)} />
      <DeleteModal target={deleting} onClose={() => setDeleting(null)} onDeleted={load} />
    </>
  );
}
