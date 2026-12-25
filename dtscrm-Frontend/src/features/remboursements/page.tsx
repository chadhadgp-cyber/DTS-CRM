import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../components/ui/Input";
import { REMBS, RMB_FILTERS, RMB_KPIS, WORKFLOW_STEPS } from "./data";
import { RmbList } from "./components/RmbList";
import type { Remboursement } from "./types";
import { cn } from "../../lib/utils";

const WF_NUM: Record<string, string> = {
  done: "bg-success text-navy",
  active: "bg-teal text-white",
  todo: "bg-sand text-muted border border-border",
};

export default function RemboursementsPage() {
  const [rembs, setRembs] = useState<Remboursement[]>(REMBS);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setOpen(true)}><i className="fas fa-plus" /> Nouvelle demande</Button>,
  );

  const list = useMemo(() => {
    const q = search.toLowerCase();
    return rembs.filter(
      (r) =>
        (filter === "all" || r.statut === filter) &&
        (r.client + r.resa + r.motif).toLowerCase().includes(q),
    );
  }, [rembs, filter, search]);

  const approve = (id: string) =>
    setRembs((prev) => prev.map((r) => (r.id === id ? { ...r, statut: "approved" as const } : r)));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {RMB_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <div className="flex flex-wrap gap-2 mb-3">
            {RMB_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors border ${
                  filter === f.key ? "bg-navy text-white border-navy" : "bg-white text-muted border-border hover:border-teal hover:text-teal"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Client, réservation…"
            className="w-full max-w-xs mb-3 px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal bg-white"
          />
          <RmbList list={list} onApprove={approve} />
        </div>

        <div className="bg-white rounded-panel border border-line h-fit">
          <div className="px-5 py-3.5 border-b border-line">
            <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
              <i className="fas fa-project-diagram text-teal text-sm" /> Workflow traitement
            </h3>
          </div>
          <div className="p-4">
            <div className="space-y-0">
              {WORKFLOW_STEPS.map((s, i) => (
                <div key={s.title} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0", WF_NUM[s.state])}>
                      {s.state === "done" ? <i className="fas fa-check" /> : i + 1}
                    </div>
                    {i < WORKFLOW_STEPS.length - 1 && <div className={cn("w-0.5 flex-1 min-h-6", s.state === "done" ? "bg-success" : "bg-border")} />}
                  </div>
                  <div className="pb-5">
                    <div className={cn("font-bold text-[13px]", s.state === "active" ? "text-teal" : s.state === "done" ? "text-navy" : "text-muted")}>
                      {s.title}
                    </div>
                    <div className="text-[11.5px] text-muted">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 p-3 bg-sand rounded-lg">
              <div className="text-[11px] font-bold uppercase tracking-wide text-muted mb-1.5">Politique d'annulation</div>
              <div className="text-[12.5px] text-text leading-relaxed">
                • &gt;30j avant départ : 90% remboursé<br />
                • 15–30j : 70% remboursé<br />
                • 7–15j : 50% remboursé<br />
                • &lt;7j : 20% remboursé<br />
                • Départ passé : non remboursable
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nouvelle demande de remboursement" size="lg"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button><Button variant="primary" onClick={() => setOpen(false)}><i className="fas fa-save" /> Soumettre</Button></div>}
      >
        <FormGrid>
          <Field label="Client *" required><Input placeholder="Nom du client" /></Field>
          <Field label="Réservation *" required><Input placeholder="RES-2025-XXX" /></Field>
          <Field label="Motif d'annulation *" required>
            <Select><option>Raison personnelle</option><option>Maladie / Décès</option><option>Problème visa</option><option>Vol annulé compagnie</option><option>Catastrophe naturelle</option><option>Autre</option></Select>
          </Field>
          <Field label="Date d'annulation"><Input type="date" /></Field>
          <Field label="Montant payé (TND)"><Input type="number" /></Field>
          <Field label="Montant demandé (TND)"><Input type="number" /></Field>
          <Field label="Assurance souscrite">
            <Select><option>Non</option><option>Oui — avec assurance annulation</option></Select>
          </Field>
          <Field label="Priorité">
            <Select><option>Normale</option><option>Urgente</option></Select>
          </Field>
          <Field label="Justification / Pièces jointes" full><Textarea rows={3} /></Field>
        </FormGrid>
      </Modal>
    </div>
  );
}
