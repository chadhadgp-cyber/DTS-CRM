import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Field, FormGrid, Input, Select } from "../../../components/ui/Input";
import { formatTND } from "../../../lib/format";
import { useToast } from "../../../components/ui/Toast";
import { createPayment, PAYMENT_METHOD_LABELS, type PayableType, type PaymentMethod } from "../api";

interface Props {
  open: boolean;
  onClose: () => void;
  payableType: PayableType;
  payableId: number;
  /** Montant restant à payer (pour pré-remplir et plafonner) */
  remaining: number;
  payableLabel?: string;
  onSaved?: () => void;
}

export function PaymentModal({ open, onClose, payableType, payableId, remaining, payableLabel, onSaved }: Props) {
  const toast = useToast();
  const [form, setForm] = useState({ amount: "", method: "cash" as PaymentMethod, paid_at: "", reference: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const amount = parseFloat(form.amount) || 0;

  const save = async () => {
    if (amount <= 0) {
      toast.error("Montant invalide");
      return;
    }
    if (amount > remaining + 0.001) {
      toast.error(`Le montant dépasse le reste à payer (${formatTND(remaining, 2)})`);
      return;
    }
    setSaving(true);
    try {
      await createPayment({
        payable_type: payableType,
        payable_id: payableId,
        amount,
        method: form.method,
        paid_at: form.paid_at || undefined,
        reference: form.reference || null,
        notes: form.notes || null,
      });
      toast.success("Paiement enregistré");
      setForm({ amount: "", method: "cash", paid_at: "", reference: "", notes: "" });
      onSaved?.();
      onClose();
    } catch {
      toast.error("Échec de l'enregistrement du paiement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Encaisser un paiement${payableLabel ? ` — ${payableLabel}` : ""}`}
      size="sm"
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={save} disabled={saving || amount <= 0}>
            <i className="fas fa-check" /> {saving ? "Enregistrement…" : "Valider"}
          </Button>
        </div>
      }
    >
      <div className="bg-sand rounded-lg px-4 py-3 mb-4 text-[13px] flex justify-between">
        <span className="text-muted">Reste à payer</span>
        <span className="font-bold text-navy">{formatTND(remaining, 2)}</span>
      </div>
      <FormGrid>
        <Field label="Montant (TND) *" required>
          <Input
            type="number"
            step="0.01"
            min={0}
            max={remaining}
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            placeholder={remaining.toFixed(2)}
          />
        </Field>
        <Field label="Mode de paiement *" required>
          <Select value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value as PaymentMethod }))}>
            {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((m) => (
              <option key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</option>
            ))}
          </Select>
        </Field>
        <Field label="Date de paiement">
          <Input type="date" value={form.paid_at} onChange={(e) => setForm((f) => ({ ...f, paid_at: e.target.value }))} />
        </Field>
        <Field label="Référence (n° chèque, virement…)">
          <Input value={form.reference} onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))} />
        </Field>
        <Field label="Notes" full>
          <Input value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
        </Field>
      </FormGrid>
      {remaining > 0 && (
        <button
          type="button"
          className="text-[12px] text-teal font-semibold mt-2 hover:underline"
          onClick={() => setForm((f) => ({ ...f, amount: remaining.toFixed(2) }))}
        >
          Paiement intégral ({formatTND(remaining, 2)})
        </button>
      )}
    </Modal>
  );
}
