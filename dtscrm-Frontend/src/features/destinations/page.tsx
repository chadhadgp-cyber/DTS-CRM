import { useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Textarea } from "../../components/ui/Input";
import { DESTINATIONS } from "./data";
import { DestCard } from "./components/DestCard";

const KPIS = [
  { label: "Destinations actives", value: "24", icon: "fa-globe", tone: "blue" as const },
  { label: "Plus demandée", value: "Dubai", icon: "fa-fire", tone: "gold" as const },
  { label: "Satisfaction moyenne", value: "4.8", icon: "fa-star", tone: "teal" as const },
  { label: "Panier moyen", value: "2 850 TND", icon: "fa-coins", tone: "rose" as const },
];

export default function DestinationsPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ ville: "", pays: "", prix: "", saison: "", desc: "" });

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
      <i className="fas fa-plus" /> Destination
    </Button>,
  );

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
            <i className="fas fa-map-marked-alt text-teal text-sm" /> Catalogue destinations
          </h3>
          <button className="text-[12.5px] font-semibold text-teal hover:underline">Trier par popularité ▾</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 pt-4">
          {DESTINATIONS.map((d) => (
            <DestCard key={d.city} d={d} />
          ))}
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Nouvelle destination" size="md">
        <FormGrid>
          <Field label="Ville *" required><Input value={form.ville} onChange={set("ville")} placeholder="Lisbonne" /></Field>
          <Field label="Pays *" required><Input value={form.pays} onChange={set("pays")} placeholder="Portugal" /></Field>
          <Field label="Prix moyen (TND)"><Input type="number" value={form.prix} onChange={set("prix")} /></Field>
          <Field label="Meilleure saison"><Input value={form.saison} onChange={set("saison")} placeholder="Avril-Juin" /></Field>
          <Field label="Description" full><Textarea value={form.desc} onChange={set("desc")} rows={3} /></Field>
        </FormGrid>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="secondary" onClick={() => setAddOpen(false)}>Annuler</Button>
          <Button variant="primary" onClick={() => setAddOpen(false)}><i className="fas fa-save" /> Ajouter</Button>
        </div>
      </Modal>
    </div>
  );
}
