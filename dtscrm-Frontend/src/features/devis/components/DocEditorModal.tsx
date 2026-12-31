import { useEffect, useMemo, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select, Textarea } from "../../../components/ui/Input";
import { formatTND } from "../../../lib/format";
import { useToast } from "../../../components/ui/Toast";
import { apiFetch } from "../../../lib/api";
import type { Paginated } from "../../../lib/types";
import { calcDoc, type Doc, type DocLine } from "../types";
import { updateInvoiceStatus, updateQuoteStatus } from "../api";
import type { Client } from "../../clients/types";

export interface DocDraft {
  clientId: number | null;
  date: string;
  due: string;
  tva: number;
  remise: number;
  notes: string;
  terms: string;
  lines: DocLine[];
}

interface Props {
  open: boolean;
  doc: Doc | null; // null = nouveau devis
  onClose: () => void;
  onSave: (draft: DocDraft) => void;
  onPreview: (draft: DocDraft, base: Doc | null) => void;
  onConvert: (doc: Doc) => void;
  onChanged?: () => void;
  saving?: boolean;
}

const QUOTE_STATUSES = [
  { value: "draft", label: "Brouillon" },
  { value: "sent", label: "Envoyé" },
  { value: "accepted", label: "Accepté" },
  { value: "refused", label: "Refusé" },
  { value: "expired", label: "Expiré" },
];

const INVOICE_STATUSES = [
  { value: "draft", label: "Brouillon" },
  { value: "sent", label: "Envoyée" },
  { value: "partially_paid", label: "Partiellement payée" },
  { value: "paid", label: "Payée" },
  { value: "cancelled", label: "Annulée" },
];

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function DocEditorModal({ open, doc, onClose, onSave, onPreview, onConvert, onChanged, saving }: Props) {
  const toast = useToast();
  const isEdit = doc !== null;
  const [clients, setClients] = useState<Client[]>([]);
  const [draft, setDraft] = useState<DocDraft>(() => ({
    clientId: doc?.clientId ?? null,
    date: doc?.date || today(),
    due: doc?.due ?? "",
    tva: doc?.tva ?? 19,
    remise: doc?.remise ?? 0,
    notes: doc?.notes ?? "",
    terms: doc?.terms ?? "",
    lines: doc?.lines.map((l) => ({ ...l })) ?? [{ desc: "", qty: 1, pu: 0 }],
  }));
  const [status, setStatus] = useState(doc?.statusValue ?? "draft");
  const [statusSaving, setStatusSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    apiFetch<Paginated<Client>>("/clients", { params: { per_page: 200 } })
      .then((r) => setClients(r.data))
      .catch(() => {});
  }, [open]);

  const totals = useMemo(() => calcDoc(draft), [draft]);

  const set = <K extends keyof DocDraft>(k: K, v: DocDraft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const setLine = (i: number, patch: Partial<DocLine>) =>
    setDraft((d) => ({ ...d, lines: d.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));

  const addLine = () => setDraft((d) => ({ ...d, lines: [...d.lines, { desc: "", qty: 1, pu: 0 }] }));
  const delLine = (i: number) =>
    setDraft((d) => ({ ...d, lines: d.lines.filter((_, j) => j !== i) }));

  const submit = () => {
    if (!draft.clientId) {
      setError("Le client est requis.");
      return;
    }
    onSave({ ...draft, lines: draft.lines.filter((l) => l.desc.trim() || l.pu > 0) });
  };

  const canConvert = isEdit && doc.kind === "quote" && doc.statusValue === "accepted" && !doc.convertedTo;
  const editable = !isEdit || doc.statusValue === "draft" || doc.statusValue === "sent";
  const statusOptions = doc?.kind === "invoice" ? INVOICE_STATUSES : QUOTE_STATUSES;

  const saveStatus = async () => {
    if (!doc || status === doc.statusValue) return;
    setStatusSaving(true);
    try {
      if (doc.kind === "quote") {
        await updateQuoteStatus(doc.id, status);
      } else {
        await updateInvoiceStatus(doc.id, status);
      }
      toast.success("Statut mis à jour");
      onChanged?.();
    } catch {
      toast.error("Impossible de changer le statut");
    } finally {
      setStatusSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `${doc.type} ${doc.number}` : "Nouveau devis"}
      size="xl"
      footer={
        <div className="flex flex-wrap justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Fermer</Button>
          <Button variant="secondary" onClick={() => onPreview(draft, doc)}>
            <i className="fas fa-eye" /> Aperçu
          </Button>
          {editable && (
            <Button variant="primary" onClick={submit} disabled={saving}>
              <i className="fas fa-save" /> {saving ? "Enregistrement…" : "Enregistrer"}
            </Button>
          )}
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
      {isEdit && !editable && (
        <div className="mb-4 flex items-center gap-2 bg-sand text-muted text-[13px] font-medium px-4 py-3 rounded-lg">
          <i className="fas fa-lock" />
          Ce document ({doc.statut}) n'est plus modifiable.
        </div>
      )}
      {error && <p className="text-[13px] text-danger font-medium mb-3">{error}</p>}

      <FormGrid>
        <Field label="Client *" required>
          <Select
            value={draft.clientId ?? ""}
            onChange={(e) => set("clientId", e.target.value ? +e.target.value : null)}
            disabled={!editable}
          >
            <option value="">— Sélectionner un client —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.email ? ` (${c.email})` : ""}</option>
            ))}
          </Select>
        </Field>
        <Field label={doc?.kind === "invoice" ? "Date de facturation" : "Date du devis"}>
          <Input type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} disabled={!editable} />
        </Field>
        <Field label={doc?.kind === "invoice" ? "Échéance" : "Validité"}>
          <Input type="date" value={draft.due} onChange={(e) => set("due", e.target.value)} disabled={!editable} />
        </Field>
        <Field label="Taux TVA (%)">
          <Select value={draft.tva} onChange={(e) => set("tva", +e.target.value)} disabled={!editable}>
            {[0, 7, 13, 19].map((t) => <option key={t} value={t}>{t}%</option>)}
          </Select>
        </Field>
        <Field label="Remise globale (%)">
          <Input type="number" value={draft.remise} min={0} max={100} onChange={(e) => set("remise", +e.target.value)} disabled={!editable} />
        </Field>
        <Field label="Notes / Conditions" full>
          <Textarea
            value={draft.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Conditions de paiement, informations complémentaires…"
            rows={2}
            disabled={!editable}
          />
        </Field>
        <Field label="Conditions générales" full>
          <Textarea
            value={draft.terms}
            onChange={(e) => set("terms", e.target.value)}
            placeholder="Conditions de vente, politique d'annulation…"
            rows={2}
            disabled={!editable}
          />
        </Field>
      </FormGrid>

      <label className="block text-[12.5px] font-semibold text-ink mt-5 mb-2.5">Lignes de prestation</label>
      <div className="grid grid-cols-[2fr_70px_110px_110px_36px] gap-2 pb-1.5 border-b border-border">
        {["Description", "Qté", "Prix unit. HT (TND)", "Sous-total", ""].map((h, i) => (
          <span key={i} className={`text-[11px] font-bold uppercase tracking-wide text-muted ${i >= 2 && i <= 3 ? "text-right" : ""}`}>
            {h}
          </span>
        ))}
      </div>
      <div className="space-y-1.5">
        {draft.lines.map((l, i) => (
          <div key={i} className="grid grid-cols-[2fr_70px_110px_110px_36px] gap-2 items-center pb-1.5 border-b border-sand">
            <Input value={l.desc} onChange={(e) => setLine(i, { desc: e.target.value })} placeholder="Prestation…" disabled={!editable} />
            <Input type="number" min={0} value={l.qty} onChange={(e) => setLine(i, { qty: +e.target.value })} disabled={!editable} />
            <Input type="number" min={0} value={l.pu} onChange={(e) => setLine(i, { pu: +e.target.value })} className="text-right" disabled={!editable} />
            <span className="text-[13px] font-bold text-navy text-right">{formatTND(l.qty * l.pu, 2)}</span>
            {editable ? (
              <button onClick={() => delLine(i)} className="w-8 h-8 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors" title="Supprimer la ligne">
                <i className="fas fa-trash-alt text-[13px]" />
              </button>
            ) : <span />}
          </div>
        ))}
      </div>
      {editable && (
        <Button variant="secondary" size="sm" className="mt-2.5" onClick={addLine}>
          <i className="fas fa-plus" /> Ajouter une ligne
        </Button>
      )}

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

      {isEdit && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-line">
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-48">
            {statusOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
          <Button variant="secondary" size="sm" onClick={saveStatus} disabled={statusSaving || status === doc.statusValue}>
            {statusSaving ? "…" : "Changer le statut"}
          </Button>
          <span className="text-[12px] text-muted">Statut actuel : <b>{doc.statut}</b></span>
        </div>
      )}
    </Modal>
  );
}
