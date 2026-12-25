import { useState } from "react";
import { Panel } from "../../components/ui/Card";
import { FilterPills } from "../../components/ui/FilterPills";
import { KpiCard } from "../../components/ui/KpiCard";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../components/ui/Input";
import { useToast } from "../../components/ui/Toast";
import { cn } from "../../lib/utils";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { KPIS, TICKETS } from "./data";
import type { Ticket } from "./types";

const FILTERS = [
  { key: "all", label: "Tous (14)" },
  { key: "Urgent", label: "🔴 Urgents (3)" },
  { key: "En cours", label: "🟡 En cours" },
  { key: "Résolu", label: "🟢 Résolus" },
];

function statutBadge(s: Ticket["statut"]) {
  return (
    <span className={cn("text-[10.5px] font-bold px-2.5 py-1 rounded-full", s === "Résolu" ? "bg-success/10 text-success-dark" : "bg-gold/15 text-gold-dark")}>{s}</span>
  );
}

export function AddTicketModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  return (
    <Modal open={open} onClose={onClose} title="Nouveau ticket" size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Annuler</Button><Button icon="fa-save" onClick={() => { toast.success("Ticket créé"); onClose(); }}>Créer le ticket</Button></>}>
      <FormGrid>
        <Field label="Client *" full><Input placeholder="Sélectionner un client" /></Field>
        <Field label="Sujet *" full><Input placeholder="Décrivez le problème en quelques mots" /></Field>
        <Field label="Priorité">
          <Select defaultValue="Moyenne"><option>Basse</option><option selected>Moyenne</option><option>Urgente</option></Select>
        </Field>
        <Field label="Catégorie">
          <Select defaultValue="0">
            <option>Réservation</option><option>Paiement</option><option>Annulation</option><option>Documents</option><option>Autre</option>
          </Select>
        </Field>
        <Field label="Description" full><Textarea rows={4} /></Field>
      </FormGrid>
    </Modal>
  );
}

export default function SupportPage() {
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  useTopbarActions(<Button size="md" icon="fa-plus" onClick={() => setModalOpen(true)}>Nouveau ticket</Button>);
  const list = filter === "all" ? TICKETS : TICKETS.filter((t) => t.prio === filter || t.statut === filter);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />)}
      </div>
      <Panel
        title={<span className="flex items-center gap-2"><i className="fas fa-headset text-teal" /> Tickets de support</span>}
        action={<Button size="sm" icon="fa-plus" onClick={() => setModalOpen(true)}>Nouveau ticket</Button>}
      >
        <div className="px-5 py-3.5 border-b border-line">
          <FilterPills options={FILTERS} value={filter} onChange={setFilter} />
        </div>
        {list.length === 0 ? (
          <div className="text-center py-10 text-muted">Aucun ticket trouvé</div>
        ) : (
          list.map((t) => (
            <div key={t.id} className="flex items-center gap-3 px-5 py-[13px] border-b border-line last:border-0 hover:bg-sand transition-colors cursor-pointer"
              onClick={() => {}}>
              <div className="w-2 h-9 rounded" style={{ background: t.color }} />
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-semibold text-navy truncate">{t.subj}</div>
                <div className="text-[11.5px] text-muted">{t.id} · {t.client} · {t.time}</div>
              </div>
              {statutBadge(t.statut)}
              <Button variant="ghost" size="sm" icon="fa-reply" className="!px-2" />
            </div>
          ))
        )}
      </Panel>
      <AddTicketModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
