import { useMemo, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { formatTND } from "../../../lib/format";
import { calcDoc, type Doc, type DocLine } from "../types";

export interface DocDraft {
  client: string;
  dest: string;
  date: string;
  due: string;
  tva: number;
  remise: number;
  notes: string;
  lines: DocLine[];
}

interface Props {
  open: boolean;
  doc: Doc | null; // null = nouveau devis
  onClose: () => void;
  onSave: (draft: DocDraft) => void;
  onPreview: (draft: DocDraft, baseId: string | null) => void;
  onConvert: (doc: Doc) => void;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyLines(): DocLine[] {
  return [{ desc: "", qty: 1, pu: 0 }];
}

export function DocEditorModal({ open, doc, onClose, onSave, onPreview, onConvert }: Props) {
  const isEdit = doc !== null;
  const [draft, setDraft] = useState<DocDraft>(() => ({
    client: doc?.client ?? "",
    dest: doc?.dest ?? "",
    date: doc?.date ?? today(),
    due: doc?.due ?? "",
    tva: doc?.tva ?? 13,
    remise: doc?.remise ?? 0,
    notes: doc?.notes ?? "",
    lines: doc?.lines.map((l) => ({ ...l })) ?? emptyLines(),
  }));
  const [error, setError] = useState("");

  const totals = useMemo(() => calcDoc(draft), [draft]);

  const set = <K extends keyof DocDraft>(k: K, v: DocDraft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const setLine = (i: number, patch: Partial<DocLine>) =>
    setDraft((d) => ({
      ...d,
      lines: d.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)),
    }));

  const addLine = () => setDraft((d) => ({ ...d, lines: [...d.lines, { desc: "", qty: 1, pu: 0 }] }));
  const delLine = (i: number) =>
    setDraft((d) => ({ ...d, lines: d.lines.filter((_, j) => j !== i) }));

  const submit = () => {
    if (!draft.client.trim()) {
      setError("Le client est requis.");
      return;
    }
    onSave({ ...draft, lines: draft.lines.filter((l) => l.desc.trim() || l.pu > 0) });
    onClose();
  };

  const canConvert = isEdit && doc.type === "Devis" && doc.statut === "En attente" && !doc.convertedTo;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `${doc.type} — ${doc.id}` : "Nouveau devis"}
      size="xl"
      footer={
        <div className="flex flex-wrap justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Fermer</Button>
          <Button variant="secondary" onClick={() => onPreview(draft, doc?.id ?? null)}>
            <i className="fas fa-eye" /> Aperçu
          </Button>
          <Button variant="primary" onClick={submit}><i className="fas fa-save" /> Enregistrer</Button>
          {canConvert && (
            <Button variant="success" onClick={() => doc && onConvert(doc)}>
              <i className="fas fa-exchange-alt" /> Convertir en facture
            </Button>
          )}
        </div>
      }
    >
      {isEdit && doc.convertedTo && (
        <div className="mb-4 flex items-center gap-2 bg-success/10 text-success-dark text-[13px] font-medium px-4 py-3 rounded-lg">
          <i className="fas fa-check-circle" />
          Ce devis a déjà été converti en facture. <strong>{doc.convertedTo}</strong>
        </div>
      )}
      {error && <p className="text-[13px] text-danger font-medium mb-3">{error}</p>}

      <FormGrid>
        <Field label="Client *" required>
          <Input value={draft.client} onChange={(e) => set("client", e.target.value)} placeholder="Nom du client" />
        </Field>
        <Field label="Destination">
          <Input value={draft.dest} onChange={(e) => set("dest", e.target.value)} placeholder="Paris, Dubai…" />
        </Field>
        <Field label="Date du document">
          <Input type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} />
        </Field>
        <Field label="Validité / Échéance">
          <Input type="date" value={draft.due} onChange={(e) => set("due", e.target.value)} />
        </Field>
        <Field label="Taux TVA (%)">
          <Select value={draft.tva} onChange={(e) => set("tva", +e.target.value)}>
            <option value={0}>0%</option>
            <option value={7}>7%</option>
            <option value={13}>13%</option>
            <option value={19}>19%</option>
          </Select>
        </Field>
        <Field label="Remise globale (%)">
          <Input type="number" value={draft.remise} min={0} max={100} onChange={(e) => set("remise", +e.target.value)} />
        </Field>
        <Field label="Notes / Conditions" full>
          <Textarea
            value={draft.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Conditions de paiement, informations complémentaires…"
            rows={2}
          />
        </Field>
      </FormGrid>

      <label className="block text-[12.5px] font-semibold text-ink mt-5 mb-2.5">Lignes de prestation</label>
      <div className="grid grid-cols-[2fr_70px_110px_110px_36px] gap-2 pb-1.5 border-b border-border">
        {["Description", "Qté", "Prix unit. (TND)", "Sous-total", ""].map((h, i) => (
          <span key={i} className={`text-[11px] font-bold uppercase tracking-wide text-muted ${i >= 2 && i <= 3 ? "text-right" : ""}`}>
            {h}
          </span>
        ))}
      </div>
      <div className="space-y-1.5">
        {draft.lines.map((l, i) => (
          <div key={i} className="grid grid-cols-[2fr_70px_110px_110px_36px] gap-2 items-center pb-1.5 border-b border-sand">
            <Input value={l.desc} onChange={(e) => setLine(i, { desc: e.target.value })} placeholder="Prestation…" />
            <Input type="number" min={0} value={l.qty} onChange={(e) => setLine(i, { qty: +e.target.value })} />
            <Input type="number" min={0} value={l.pu} onChange={(e) => setLine(i, { pu: +e.target.value })} className="text-right" />
            <span className="text-[13px] font-bold text-navy text-right">{formatTND(l.qty * l.pu, 2)}</span>
            <button
              onClick={() => delLine(i)}
              className="w-8 h-8 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors"
              title="Supprimer la ligne"
            >
              <i className="fas fa-trash-alt text-[13px]" />
            </button>
          </div>
        ))}
      </div>
      <Button variant="secondary" size="sm" className="mt-2.5" onClick={addLine}>
        <i className="fas fa-plus" /> Ajouter une ligne
      </Button>

      <div className="bg-sand rounded-xl p-4 mt-4 space-y-1.5">
        <div className="flex justify-between text-[13px]"><span>Sous-total HT</span><span>{formatTND(totals.ht, 2)}</span></div>
        {totals.remiseAmt > 0 && (
          <div className="flex justify-between text-[13px] text-success-dark">
            <span>Remise ({draft.remise}%)</span><span>- {formatTND(totals.remiseAmt, 2)}</span>
          </div>
        )}
        <div className="flex justify-between text-[13px]"><span>TVA ({draft.tva}%)</span><span>{formatTND(totals.tvaAmt, 2)}</span></div>
        <div className="flex justify-between text-[17px] font-bold text-navy border-t-2 border-border pt-3 mt-2">
          <span>Total TTC</span><span className="text-teal">{formatTND(totals.ttc, 2)}</span>
        </div>
      </div>
    </Modal>
  );
}
