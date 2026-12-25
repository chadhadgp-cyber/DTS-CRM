import { useState } from "react";
import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../components/ui/Input";
import { KpiCard } from "../../components/ui/KpiCard";
import { FilterPills } from "../../components/ui/FilterPills";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { useToast } from "../../components/ui/Toast";
import { cn } from "../../lib/utils";
import { ACTIVITY_LOG, KPIS, PERMS, ROLE_BADGE, ROLES, USER_FILTERS, USERS } from "./data";
import type { User } from "./types";

function InviteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  return (
    <Modal open={open} onClose={onClose} title="Inviter un utilisateur" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Annuler</Button><Button icon="fa-paper-plane" onClick={() => { toast.success("Invitation envoyée"); onClose(); }}>Envoyer l'invitation</Button></>}>
      <FormGrid>
        <Field label="Prénom *"><Input placeholder="Yassine" /></Field>
        <Field label="Nom *"><Input placeholder="Hajri" /></Field>
        <Field label="Email *" full><Input type="email" placeholder="yassine@dtscrm.tn" /></Field>
        <Field label="Rôle *">
          <Select defaultValue="Agent"><option>Admin</option><option>Manager</option><option selected>Agent</option><option>Lecture seule</option></Select>
        </Field>
        <Field label="Agence / Bureau">
          <Select defaultValue="0"><option>Tunis - Siège</option><option>Sousse</option><option>Sfax</option></Select>
        </Field>
      </FormGrid>
      <div className="mt-4 px-3.5 py-3 bg-sand rounded-lg text-[12.5px] text-muted">
        <i className="fas fa-info-circle text-teal" /> Un email d'invitation sera envoyé avec un lien pour créer son mot de passe.
      </div>
    </Modal>
  );
}

const PERM_LABELS = ["Admin", "Manager", "Agent", "Lecture seule"];
const PERM_KEYS = ["admin", "manager", "agent", "readonly"] as const;

function RoleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [perms, setPerms] = useState([true, true, false, false, false]);
  const labels = ["Voir les clients", "Créer / modifier des réservations", "Voir les rapports financiers", "Gérer les utilisateurs", "Supprimer des données"];
  return (
    <Modal open={open} onClose={onClose} title="Nouveau rôle personnalisé" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Annuler</Button><Button icon="fa-save" onClick={() => { toast.success("Rôle créé"); onClose(); }}>Créer le rôle</Button></>}>
      <FormGrid>
        <Field label="Nom du rôle *" full><Input placeholder="Ex: Agent senior" /></Field>
        <Field label="Description" full><Textarea placeholder="Rôle pour…" /></Field>
      </FormGrid>
      <div className="text-[13px] font-semibold mt-4 mb-2">Permissions accordées</div>
      <div className="flex flex-col gap-2">
        {labels.map((l, i) => (
          <label key={l} className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={perms[i]} onChange={() => setPerms((p) => p.map((v, j) => (j === i ? !v : v)))} /> {l}
          </label>
        ))}
      </div>
    </Modal>
  );
}

function UserRow({ u }: { u: User }) {
  return (
    <tr className="border-b border-line last:border-0 hover:bg-sand/50">
      <td className="px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative w-[34px] h-[34px] rounded-full text-white flex items-center justify-center font-bold text-[11px] shrink-0" style={{ background: u.color }}>
            {u.init}
            <span className={cn("absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white", u.online ? "bg-success" : "bg-line")} />
          </div>
          <div>
            <div className="font-semibold text-navy text-[13.5px]">{u.nom}</div>
            <div className="text-[11.5px] text-muted">{u.email}</div>
          </div>
        </div>
      </td>
      <td className="px-3 py-3"><span className={cn("text-[10.5px] font-bold px-2.5 py-1 rounded-full", ROLE_BADGE[u.role])}>{u.role}</span></td>
      <td className="px-3 py-3 font-bold text-navy">{u.ventes > 0 ? `${u.ventes.toLocaleString("fr-TN")}K TND` : "—"}</td>
      <td className="px-3 py-3 text-xs text-muted">{u.conn}</td>
      <td className="px-5 py-3">
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" icon="fa-edit" className="!px-2" />
          <Button variant="ghost" size="sm" icon="fa-ban" className="!px-2" />
        </div>
      </td>
    </tr>
  );
}

export default function UtilisateursPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  useTopbarActions(<Button size="md" icon="fa-user-plus" onClick={() => setInviteOpen(true)}>Nouvel utilisateur</Button>);

  const list = USERS.filter((u) => {
    if (filter === "online") return u.online;
    if (filter !== "all" && u.role !== filter) return false;
    const q = search.toLowerCase();
    return !q || (u.nom + u.email).toLowerCase().includes(q);
  });

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-layer-group text-teal" /> Rôles de l'équipe</span>}
        action={<button className="text-[12.5px] font-semibold text-teal hover:underline" onClick={() => setRoleOpen(true)}>+ Créer un rôle</button>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {ROLES.map((r) => (
            <div key={r.name} className="border border-line rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-sm" style={{ background: `${r.color}20`, color: r.color }}>
                <i className={cn("fas", r.icon)} />
              </div>
              <div>
                <div className="font-bold text-sm text-navy">{r.name}</div>
                <div className="text-[11.5px] text-muted">{r.count} membre{r.count > 1 ? "s" : ""} · {r.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-5">
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-users text-teal" /> Membres de l'équipe</span>} className="xl:col-span-2" flush>
          <div className="px-5 py-3.5 border-b border-line flex flex-wrap items-center gap-3">
            <FilterPills options={USER_FILTERS} value={filter} onChange={setFilter} />
            <Input placeholder="Nom, email…" value={search} onChange={(e) => setSearch(e.target.value)} className="!w-52 ml-auto" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
                  <th className="px-5 py-3 font-semibold">Utilisateur</th><th className="px-3 py-3 font-semibold">Rôle</th>
                  <th className="px-3 py-3 font-semibold">Ventes (mois)</th><th className="px-3 py-3 font-semibold">Dernière connexion</th><th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {list.map((u) => <UserRow key={u.email} u={u} />)}
                {list.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-muted">Aucun utilisateur trouvé</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-history text-teal" /> Journal d'activité</span>} flush>
          <div className="px-5 py-2">
            {ACTIVITY_LOG.map((a, i) => (
              <div key={i} className="flex gap-2.5 py-3 border-b border-line last:border-0">
                <div className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[11px] shrink-0" style={{ background: `${a.color}20`, color: a.color }}>
                  <i className={cn("fas", a.icon)} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] text-navy"><b>{a.who}</b> {a.action}</div>
                  <div className="text-[10.5px] text-muted mt-0.5">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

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

      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
      <RoleModal open={roleOpen} onClose={() => setRoleOpen(false)} />
    </>
  );
}
