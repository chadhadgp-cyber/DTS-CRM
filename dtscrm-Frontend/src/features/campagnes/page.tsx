import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { useState } from "react";
import { CAMPAGNES, CAMP_KPIS } from "./data";
import { cn } from "../../lib/utils";

export default function CampagnesPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nom: "", canal: "Email", segment: "Tous les clients", date: "", budget: "", message: "" });

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setOpen(true)}><i className="fas fa-plus" /> Campagne</Button>,
  );

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {CAMP_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2 pb-4 border-b border-line">
          <i className="fas fa-bullhorn text-teal text-sm" /> Campagnes en cours
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pt-4">
          {CAMPAGNES.map((c) => (
            <div key={c.name} className="bg-white border-[1.5px] border-line rounded-panel p-4 hover:border-teal transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[16px]" style={{ background: `${c.color}20`, color: c.color }}>
                    <i className={cn("fas", c.icon)} />
                  </div>
                  <div>
                    <div className="font-bold text-navy text-[13.5px]">{c.name}</div>
                    <div className="text-[11.5px] text-muted">{c.canal}</div>
                  </div>
                </div>
                <Badge tone={c.status === "Active" ? "confirmed" : "pending"} dot>{c.status}</Badge>
              </div>
              <div className="flex justify-between text-center">
                {[
                  { v: c.sent, l: "Envoyés" },
                  { v: c.opened, l: "Ouverts" },
                  { v: c.clicked, l: "Clics" },
                ].map((s) => (
                  <div key={s.l}>
                    <div className="text-[16px] font-bold text-navy">{s.v.toLocaleString("fr-TN")}</div>
                    <div className="text-[10.5px] text-muted">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nouvelle campagne" size="md"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button><Button variant="primary" onClick={() => setOpen(false)}><i className="fas fa-paper-plane" /> Lancer la campagne</Button></div>}
      >
        <FormGrid>
          <Field label="Nom de la campagne *" required full><Input value={form.nom} onChange={set("nom")} placeholder="Offre été Dubai -20%" /></Field>
          <Field label="Canal">
            <Select value={form.canal} onChange={set("canal")}><option>Email</option><option>SMS</option><option>WhatsApp</option><option>Réseaux sociaux</option></Select>
          </Field>
          <Field label="Segment cible">
            <Select value={form.segment} onChange={set("segment")}><option>Tous les clients</option><option>Clients VIP</option><option>Prospects</option><option>Inactifs (+ 6 mois)</option></Select>
          </Field>
          <Field label="Date de lancement"><Input type="date" value={form.date} onChange={set("date")} /></Field>
          <Field label="Budget (TND)"><Input type="number" value={form.budget} onChange={set("budget")} /></Field>
          <Field label="Message" full><Textarea value={form.message} onChange={set("message")} placeholder="Contenu de la campagne…" rows={3} /></Field>
        </FormGrid>
      </Modal>
    </div>
  );
}
