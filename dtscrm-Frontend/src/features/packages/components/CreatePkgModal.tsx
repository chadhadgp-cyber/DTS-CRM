import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select } from "../../../components/ui/Input";
import { formatTND } from "../../../lib/format";

const INCLUDES = [
  { key: "vol", label: "✈️ Vol inclus", def: true },
  { key: "hotel", label: "🏨 Hôtel inclus", def: true },
  { key: "pension", label: "🍽️ Pension complète", def: false },
  { key: "transferts", label: "🚌 Transferts", def: false },
  { key: "excursions", label: "🎭 Excursions", def: false },
  { key: "assurance", label: "🛡️ Assurance", def: false },
  { key: "guide", label: "🧳 Guide accompagnateur", def: false },
];

interface CostLine { desc: string; qty: number; pu: number }

export function CreatePkgModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({ nom: "", type: "Séjour", dest: "", duree: "", validite: "", capacite: "" });
  const [includes, setIncludes] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(INCLUDES.map((i) => [i.key, i.def])),
  );
  const [lines, setLines] = useState<CostLine[]>([
    { desc: "Vol aller-retour", qty: 1, pu: 850 },
    { desc: "Hôtel 5★ 7 nuits", qty: 7, pu: 280 },
  ]);
  const [marge, setMarge] = useState(35);

  const cout = lines.reduce((s, l) => s + l.qty * l.pu, 0);
  const prixSuggere = cout > 0 ? Math.round(cout / (1 - marge / 100)) : 0;

  const setLine = (i: number, patch: Partial<CostLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <Modal open={open} onClose={onClose} title="Créer un package voyage" size="xl"
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="secondary"><i className="fas fa-eye" /> Aperçu site</Button>
          <Button variant="primary" onClick={onClose}><i className="fas fa-save" /> Publier le package</Button>
        </div>
      }
    >
      <FormGrid>
        <Field label="Nom du package *" required><Input value={form.nom} onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))} placeholder="Dubai All Inclusive 7N" /></Field>
        <Field label="Type">
          <Select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
            <option>Séjour</option><option>Circuit</option><option>Croisière</option><option>Affaires</option><option>Lune de miel</option><option>Groupe</option>
          </Select>
        </Field>
        <Field label="Destination *" required><Input value={form.dest} onChange={(e) => setForm((f) => ({ ...f, dest: e.target.value }))} placeholder="Dubai, EAU" /></Field>
        <Field label="Durée"><Input value={form.duree} onChange={(e) => setForm((f) => ({ ...f, duree: e.target.value }))} placeholder="7 nuits / 8 jours" /></Field>
        <Field label="Validité de/à"><Input type="date" value={form.validite} onChange={(e) => setForm((f) => ({ ...f, validite: e.target.value }))} /></Field>
        <Field label="Capacité max (personnes)"><Input type="number" value={form.capacite} onChange={(e) => setForm((f) => ({ ...f, capacite: e.target.value }))} placeholder="20" /></Field>
      </FormGrid>

      <div className="flex flex-wrap gap-3 mt-4">
        {INCLUDES.map((i) => (
          <label key={i.key} className="flex items-center gap-1.5 text-[13px] cursor-pointer text-text">
            <input type="checkbox" checked={includes[i.key]} onChange={(e) => setIncludes((s) => ({ ...s, [i.key]: e.target.checked }))} /> {i.label}
          </label>
        ))}
      </div>

      <label className="block text-[12.5px] font-semibold text-ink mt-5 mb-2">Composition des coûts</label>
      <div className="grid grid-cols-[2fr_80px_110px_110px_30px] gap-2 pb-1.5 border-b border-border">
        {["Prestation", "Qté", "Coût unit.", "Sous-total", ""].map((h, i) => (
          <span key={i} className={`text-[11px] font-bold uppercase tracking-wide text-muted ${i >= 2 && i <= 3 ? "text-right" : ""}`}>{h}</span>
        ))}
      </div>
      {lines.map((l, i) => (
        <div key={i} className="grid grid-cols-[2fr_80px_110px_110px_30px] gap-2 items-center py-1.5 border-b border-sand">
          <Input value={l.desc} onChange={(e) => setLine(i, { desc: e.target.value })} placeholder="Prestation" />
          <Input type="number" value={l.qty} className="text-center" onChange={(e) => setLine(i, { qty: +e.target.value })} />
          <Input type="number" value={l.pu} className="text-right" onChange={(e) => setLine(i, { pu: +e.target.value })} />
          <span className="text-[13px] font-bold text-navy text-right">{formatTND(l.qty * l.pu, 0)}</span>
          <button onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
            className="w-7 h-7 rounded-md bg-danger/10 text-danger hover:bg-danger/20 transition-colors">
            <i className="fas fa-times text-[12px]" />
          </button>
        </div>
      ))}
      <Button variant="secondary" size="sm" className="mt-2" onClick={() => setLines((ls) => [...ls, { desc: "", qty: 1, pu: 0 }])}>
        <i className="fas fa-plus" /> Ajouter ligne
      </Button>

      <div className="bg-sand rounded-xl p-4 mt-4 space-y-2">
        <div className="flex justify-between text-[13px]"><span>Coût total</span><span className="font-semibold">{formatTND(cout, 0)}</span></div>
        <div className="flex justify-between text-[13px] items-center">
          <span>Marge souhaitée</span>
          <div className="flex items-center gap-2">
            <input type="range" min={0} max={60} value={marge} onChange={(e) => setMarge(+e.target.value)} className="w-28 accent-teal" />
            <span className="font-bold text-teal min-w-9">{marge}%</span>
          </div>
        </div>
        <div className="flex justify-between text-[16px] font-bold text-navy border-t-2 border-border pt-2.5 mt-1">
          <span>Prix de vente suggéré</span><span className="text-teal">{formatTND(prixSuggere, 0)}</span>
        </div>
      </div>
    </Modal>
  );
}
