import { Panel } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Field, FormGrid, Input, Select } from "../../../components/ui/Input";
import { KpiCard } from "../../../components/ui/KpiCard";
import { useToast } from "../../../components/ui/Toast";
import { cn } from "../../../lib/utils";
import { AGENTS, CONGES, KPIS, fmtTnd, initials2, pctOf } from "../data";
import type { Agent, Conge } from "../types";

export function AddAgentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  return (
    <Modal open={open} onClose={onClose} title="Nouvel agent" size="lg"
      footer={<><Button variant="secondary" onClick={onClose}>Annuler</Button><Button icon="fa-save" onClick={() => { toast.success("Agent créé"); onClose(); }}>Créer</Button></>}>
      <FormGrid>
        <Field label="Prénom *"><Input /></Field>
        <Field label="Nom *"><Input /></Field>
        <Field label="Email *"><Input type="email" /></Field>
        <Field label="Téléphone"><Input /></Field>
        <Field label="Rôle">
          <Select defaultValue="0"><option>Agent commercial</option><option>Manager</option><option>Agent terrain</option><option>Comptable</option></Select>
        </Field>
        <Field label="Date d'embauche"><Input type="date" /></Field>
        <Field label="Salaire fixe (TND)"><Input type="number" /></Field>
        <Field label="Taux commission (%)"><Input type="number" defaultValue="5" /></Field>
        <Field label="Objectif mensuel (TND)"><Input type="number" /></Field>
      </FormGrid>
    </Modal>
  );
}

function Avatar({ a, size = "md" }: { a: Agent; size?: "sm" | "md" | "lg" }) {
  const cls = size === "lg" ? "w-16 h-16 text-lg rounded-2xl" : size === "sm" ? "w-8 h-8 text-[11px]" : "w-9 h-9 text-[13px]";
  return <div className={cn("rounded-full flex items-center justify-center font-bold text-white shrink-0", cls)} style={{ background: a.color }}>{a.init}</div>;
}

function ObjBar({ pct, color, h = "h-2" }: { pct: number; color: string; h?: string }) {
  return <div className={cn(h, "bg-sand rounded-full overflow-hidden")}><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div>;
}

export function AgentsTab() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {AGENTS.map((a) => {
          const pct = pctOf(a);
          const ok = pct >= 100;
          return (
            <div key={a.nom} className="bg-white border border-line rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <Avatar a={a} size="lg" />
                <div>
                  <div className="font-bold text-sm text-navy">{a.nom}</div>
                  <div className="text-xs text-muted">{a.role}</div>
                </div>
              </div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted">Objectif</span>
                <span className={cn("font-bold", ok ? "text-success" : "text-navy")}>{pct}%</span>
              </div>
              <ObjBar pct={pct} color={ok ? "var(--color-success)" : "var(--color-teal)"} />
              <div className="flex justify-between mt-3 text-xs">
                <div><div className="font-bold text-teal">{(a.ventes / 1000).toFixed(0)}K TND</div><div className="text-muted">Ventes</div></div>
                <div><div className="font-bold text-gold">{(a.comm / 1000).toFixed(1)}K TND</div><div className="text-muted">Commission</div></div>
                <div><div className="font-bold text-navy">{a.note}/5</div><div className="text-muted">Note</div></div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function ObjectifsTab() {
  return (
    <Panel title={<span className="flex items-center gap-2"><i className="fas fa-bullseye text-teal" /> Objectifs mensuels — Juin 2025</span>} actionLabel="Définir objectifs →" onAction={() => {}}>
      {AGENTS.map((a) => {
        const pct = pctOf(a);
        const color = pct >= 100 ? "var(--color-success)" : pct >= 80 ? "var(--color-teal)" : "var(--color-gold)";
        return (
          <div key={a.nom} className="flex items-center gap-3.5 py-3 border-b border-sand last:border-0">
            <Avatar a={a} />
            <div className="flex-1">
              <div className="flex justify-between mb-1.5">
                <span className="font-semibold text-navy text-sm">{a.nom}</span>
                <span className="text-[12.5px] font-bold" style={{ color }}>{fmtTnd(a.ventes)} / {fmtTnd(a.obj)}</span>
              </div>
              <ObjBar pct={pct} color={color} h="h-2.5" />
            </div>
            <div className="min-w-10 text-center text-base font-bold" style={{ color }}>{pct}%</div>
          </div>
        );
      })}
    </Panel>
  );
}

export function CommissionsTab() {
  const total = AGENTS.reduce((s, a) => s + a.comm, 0);
  return (
    <Panel title={<span className="flex items-center gap-2"><i className="fas fa-coins text-teal" /> Commissions agents — Juin 2025</span>} actionLabel="Exporter →" onAction={() => {}} flush>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-navy text-white text-left">
              <th className="px-3.5 py-2.5 font-semibold">Agent</th><th className="px-3.5 py-2.5 font-semibold">Rôle</th>
              <th className="px-3.5 py-2.5 font-semibold text-right">CA réalisé</th><th className="px-3.5 py-2.5 font-semibold text-right">Taux</th>
              <th className="px-3.5 py-2.5 font-semibold text-right">Commission</th><th className="px-3.5 py-2.5 font-semibold text-center">Statut</th>
            </tr>
          </thead>
          <tbody>
            {AGENTS.map((a) => (
              <tr key={a.nom} className="border-b border-line last:border-0 hover:bg-sand/50">
                <td className="px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-[30px] h-[30px] rounded-full text-white flex items-center justify-center font-bold text-[11px]" style={{ background: a.color }}>{a.init}</div>
                    <span className="font-semibold text-navy">{a.nom}</span>
                  </div>
                </td>
                <td className="px-3.5 py-3 text-[12.5px] text-muted">{a.role}</td>
                <td className="px-3.5 py-3 text-right font-semibold">{fmtTnd(a.ventes)}</td>
                <td className="px-3.5 py-3 text-right">5%</td>
                <td className="px-3.5 py-3 text-right font-bold text-gold">{fmtTnd(a.comm)}</td>
                <td className="px-3.5 py-3 text-center"><span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-gold/15 text-gold-dark">À payer</span></td>
              </tr>
            ))}
            <tr className="bg-sand">
              <td colSpan={4} className="px-3.5 py-3 font-bold text-right text-navy">TOTAL</td>
              <td className="px-3.5 py-3 font-bold text-teal text-right">{fmtTnd(total)}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

const CONGE_BADGE: Record<Conge["statut"], { cls: string; label: string }> = {
  approved: { cls: "bg-success/10 text-success-dark", label: "✅ Approuvé" },
  pending: { cls: "bg-gold/15 text-gold-dark", label: "⏳ En attente" },
  refused: { cls: "bg-danger/10 text-danger", label: "❌ Refusé" },
};

export function CongesTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-calendar-check text-teal" /> Demandes de congés</span>} actionLabel="+ Demande" onAction={() => {}} flush>
        <div className="px-5 py-1.5">
          {CONGES.map((c, i) => (
            <div key={i} className="flex items-center gap-3 py-[11px] border-b border-line last:border-0">
              <div className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0" style={{ background: c.color }}>{initials2(c.agent)}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-navy text-[13.5px]">{c.agent}</div>
                <div className="text-xs text-muted">{c.type} · {c.debut} → {c.fin} ({c.jours}j)</div>
              </div>
              <span className={cn("text-[10.5px] font-bold px-2.5 py-1 rounded-full", CONGE_BADGE[c.statut].cls)}>{CONGE_BADGE[c.statut].label}</span>
              {c.statut === "pending" && <Button variant="ghost" size="sm" icon="fa-check" className="!px-2 text-success" />}
            </div>
          ))}
        </div>
      </Panel>
      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-umbrella-beach text-teal" /> Solde de congés</span>}>
        {AGENTS.slice(0, 5).map((a) => (
          <div key={a.nom} className="flex items-center gap-2.5 py-[9px] border-b border-sand last:border-0">
            <Avatar a={a} size="sm" />
            <div className="flex-1 font-semibold text-[13px] text-navy truncate">{a.nom}</div>
            <div className="text-right">
              <div className="text-sm font-bold text-teal">{a.congesRestants}j</div>
              <div className="text-[10.5px] text-muted">restants / {a.conges}</div>
            </div>
          </div>
        ))}
      </Panel>
    </div>
  );
}

export function PerfTab() {
  const sorted = [...AGENTS].sort((a, b) => b.ventes - a.ventes);
  const max = sorted[0].ventes;
  const medal = ["bg-gold text-navy", "bg-[#C0C0C0] text-white", "bg-[#CD7F32] text-white"];
  return (
    <Panel title={<span className="flex items-center gap-2"><i className="fas fa-chart-line text-teal" /> Classement performance — Juin 2025</span>}>
      {sorted.map((a, i) => (
        <div key={a.nom} className="flex items-center gap-3.5 py-3 border-b border-sand last:border-0">
          <div className={cn("w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs", i < 3 ? medal[i] : "bg-sand text-muted")}>{i + 1}</div>
          <Avatar a={a} />
          <div className="flex-1">
            <div className="flex justify-between mb-1">
              <span className="font-semibold text-navy text-sm">{a.nom}</span>
              <span className="font-bold text-teal text-sm">{fmtTnd(a.ventes)}</span>
            </div>
            <ObjBar pct={Math.round((a.ventes / max) * 100)} color={a.color} />
          </div>
          <div className="text-base">{a.note >= 4.8 ? "⭐" : "🌟"}</div>
        </div>
      ))}
    </Panel>
  );
}
