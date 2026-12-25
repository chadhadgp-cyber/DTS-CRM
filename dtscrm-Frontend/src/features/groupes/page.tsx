import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select, Textarea } from "../../components/ui/Input";
import { Avatar } from "../../components/ui/Avatar";
import { GROUPS, GROUP_FILTERS, GROUP_KPIS, PARTICIPANTS } from "./data";
import { GroupCard } from "./components/GroupCard";
import type { GroupType } from "./types";

export default function GroupesPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nom: "", type: "Corporate / MICE", dest: "", pax: "", depart: "", retour: "", prix: "", responsable: "", programme: "" });

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setOpen(true)}><i className="fas fa-plus" /> Nouveau groupe</Button>,
  );

  const list = useMemo(() => {
    const q = search.toLowerCase();
    return GROUPS.filter(
      (g) => (filter === "all" || g.type === (filter as GroupType)) && (g.nom + g.dest).toLowerCase().includes(q),
    );
  }, [filter, search]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {GROUP_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {GROUP_FILTERS.map((f) => (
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
        placeholder="Nom groupe, destination…"
        className="w-full max-w-xs px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal bg-white"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {list.map((g) => (
          <GroupCard key={g.nom} g={g} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line">
        <div className="px-5 py-3.5 border-b border-line">
          <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
            <i className="fas fa-list text-teal text-sm" /> Détail participants — Groupe sélectionné
          </h3>
        </div>
        <div className="p-5">
          <div className="bg-sand rounded-xl p-3.5 mb-3.5 flex items-center gap-3.5">
            <div className="text-[30px]">🏢</div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-[15px] font-bold text-navy">Séminaire Société Tunair — Dubai</div>
              <div className="text-[12.5px] text-muted">28 juin – 2 juillet 2025 · 12 participants · 24 000 TND</div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="secondary" size="sm"><i className="fas fa-file-excel" /> Export liste</Button>
              <Button variant="primary" size="sm"><i className="fas fa-envelope" /> Email groupe</Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-line">
                  {["Participant", "Poste", "Visa", "Billet", "Hôtel", "Paiement", "Actions"].map((h) => (
                    <th key={h} className={`px-4 py-3 font-semibold ${h !== "Participant" && h !== "Poste" ? "text-center" : ""}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PARTICIPANTS.map((p) => (
                  <tr key={p.nom} className="border-b border-line/60 last:border-0 hover:bg-sand/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={p.nom} size="sm" />
                        <span className="font-semibold text-navy text-[13px]">{p.nom}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-muted">{p.poste}</td>
                    {[p.visa, p.billet, p.hotel, p.paiement].map((v, i) => (
                      <td key={i} className="px-4 py-3 text-center text-[15px]">{v}</td>
                    ))}
                    <td className="px-4 py-3"><Button variant="ghost" size="sm"><i className="fas fa-edit" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nouveau groupe / événement" size="lg"
        footer={
          <div className="flex justify-end gap-2 w-full">
            <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
            <Button variant="primary" onClick={() => setOpen(false)}><i className="fas fa-save" /> Créer le groupe</Button>
          </div>
        }
      >
        <FormGrid>
          <Field label="Nom du groupe *" required><Input value={form.nom} onChange={set("nom")} placeholder="Séminaire Entreprise XYZ" /></Field>
          <Field label="Type">
            <Select value={form.type} onChange={set("type")}>
              <option>Corporate / MICE</option><option>Scolaire</option><option>Pèlerinage</option><option>Loisirs</option><option>Sportif</option>
            </Select>
          </Field>
          <Field label="Destination *" required><Input value={form.dest} onChange={set("dest")} placeholder="Dubai, Paris…" /></Field>
          <Field label="Nombre de participants"><Input type="number" value={form.pax} onChange={set("pax")} placeholder="20" /></Field>
          <Field label="Date de départ"><Input type="date" value={form.depart} onChange={set("depart")} /></Field>
          <Field label="Date de retour"><Input type="date" value={form.retour} onChange={set("retour")} /></Field>
          <Field label="Prix par personne (TND)"><Input type="number" value={form.prix} onChange={set("prix")} /></Field>
          <Field label="Responsable groupe"><Input value={form.responsable} onChange={set("responsable")} placeholder="Nom du contact principal" /></Field>
          <Field label="Programme / Notes" full><Textarea value={form.programme} onChange={set("programme")} rows={3} /></Field>
        </FormGrid>
      </Modal>
    </div>
  );
}
