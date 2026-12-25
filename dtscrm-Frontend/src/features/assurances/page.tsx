import { useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../components/ui/Input";
import { POLICES, SINISTRES, ASS_KPIS } from "./data";
import { InsProducts, InsTable, SinistreList } from "./components/Panels";

export default function AssurancesPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [subOpen, setSubOpen] = useState(false);
  const [sinOpen, setSinOpen] = useState(false);

  useTopbarActions(
    <>
      <Button variant="secondary" size="sm" onClick={() => setSinOpen(true)}><i className="fas fa-exclamation-triangle" /> Déclarer sinistre</Button>
      <Button variant="primary" size="sm" onClick={() => setSubOpen(true)}><i className="fas fa-plus" /> Souscrire</Button>
    </>,
  );

  const list = POLICES.filter((p) => {
    const q = search.toLowerCase();
    const okQ = !q || (p.id + p.client + p.type).toLowerCase().includes(q);
    const okF = filter === "all" || (filter === "active" ? p.statut === "active" : p.statut === "sinistre");
    return okQ && okF;
  });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {ASS_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2 pb-4 border-b border-line">
          <i className="fas fa-th text-teal text-sm" /> Produits d'assurance disponibles
        </h3>
        <div className="pt-4"><InsProducts onSubscribe={() => setSubOpen(true)} /></div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: "Toutes" },
          { key: "active", label: "✅ Actives" },
          { key: "sinistre", label: "⚠️ Sinistre" },
        ].map((f) => (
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
        placeholder="Client, police, type…"
        className="w-full max-w-xs px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal bg-white"
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <InsTable list={list} />
        <SinistreList list={SINISTRES} />
      </div>

      <Modal open={subOpen} onClose={() => setSubOpen(false)} title="Souscrire une assurance" size="lg"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setSubOpen(false)}>Annuler</Button><Button variant="primary" onClick={() => setSubOpen(false)}><i className="fas fa-save" /> Souscrire</Button></div>}
      >
        <FormGrid>
          <Field label="Client *" required><Input placeholder="Nom du client" /></Field>
          <Field label="Réservation liée"><Input placeholder="RES-2025-XXX" /></Field>
          <Field label="Type d'assurance *" required>
            <Select><option>Annulation voyage</option><option>Multirisque voyage</option><option>Rapatriement</option><option>Bagages</option><option>Responsabilité civile</option></Select>
          </Field>
          <Field label="Assureur">
            <Select><option>AXA Assurance</option><option>STAR</option><option>Carte Assurance</option><option>Tunis Re</option></Select>
          </Field>
          <Field label="Date début"><Input type="date" /></Field>
          <Field label="Date fin"><Input type="date" /></Field>
          <Field label="Prime (TND)"><Input type="number" /></Field>
          <Field label="Capital assuré (TND)"><Input type="number" /></Field>
        </FormGrid>
      </Modal>

      <Modal open={sinOpen} onClose={() => setSinOpen(false)} title="Déclarer un sinistre" size="md"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setSinOpen(false)}>Annuler</Button><Button variant="danger" onClick={() => setSinOpen(false)}><i className="fas fa-exclamation-triangle" /> Déclarer</Button></div>}
      >
        <FormGrid>
          <Field label="Client *" required><Input placeholder="Nom du client" /></Field>
          <Field label="N° Police"><Input placeholder="POL-2025-XXX" /></Field>
          <Field label="Type de sinistre *" required>
            <Select><option>Annulation</option><option>Maladie / Accident</option><option>Perte bagages</option><option>Retard vol</option><option>Rapatriement</option></Select>
          </Field>
          <Field label="Date sinistre"><Input type="date" /></Field>
          <Field label="Montant réclamé (TND)"><Input type="number" /></Field>
          <Field label="Urgence">
            <Select><option>Normale</option><option>Urgente</option><option>Très urgente</option></Select>
          </Field>
          <Field label="Description du sinistre *" required full><Textarea rows={4} placeholder="Décrivez les circonstances…" /></Field>
        </FormGrid>
      </Modal>
    </div>
  );
}
