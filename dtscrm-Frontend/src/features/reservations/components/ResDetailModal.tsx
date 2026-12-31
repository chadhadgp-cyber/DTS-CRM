import { useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { Select } from "../../../components/ui/Input";
import { formatDate, formatTND } from "../../../lib/format";
import { useToast } from "../../../components/ui/Toast";
import { updateReservationStatus } from "../api";
import type { Reservation, ResStatus } from "../types";
import { RES_STATUS_LABELS } from "../types";
import { PAYMENT_METHOD_LABELS } from "../../payments/api";

interface Props {
  reservation: Reservation | null;
  onClose: () => void;
  onChanged?: () => void;
  onPay?: (r: Reservation) => void;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-sand last:border-0">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className="text-[13px] font-semibold text-navy text-right">{value}</span>
    </div>
  );
}

export function ResDetailModal({ reservation: r, onClose, onChanged, onPay }: Props) {
  const toast = useToast();
  const [status, setStatus] = useState<ResStatus | "">("");
  const [saving, setSaving] = useState(false);

  if (!r) return null;

  const dates = r.departure_date
    ? `${formatDate(r.departure_date)}${r.return_date ? ` → ${formatDate(r.return_date)}` : ""}`
    : "—";

  const changeStatus = async () => {
    if (!status || status === r.status) return;
    setSaving(true);
    try {
      await updateReservationStatus(r.id, status);
      toast.success("Statut mis à jour");
      setStatus("");
      onChanged?.();
    } catch {
      toast.error("Impossible de changer le statut");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={!!r}
      onClose={onClose}
      title={`Réservation ${r.number}`}
      size="lg"
      footer={
        <div className="flex justify-end gap-2 w-full">
          {r.remaining > 0 && r.status !== "cancelled" && (
            <Button variant="success" onClick={() => onPay?.(r)}>
              <i className="fas fa-money-bill-wave" /> Encaisser ({formatTND(r.remaining, 2)})
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>Fermer</Button>
        </div>
      }
    >
      <div className="flex items-center gap-3 mb-4">
        <Badge tone={r.status === "cancelled" ? "cancelled" : r.status === "completed" || r.status === "confirmed" ? "confirmed" : "pending"}>
          {r.status_label}
        </Badge>
        {r.client && (
          <span className="text-[13px] text-muted">
            {r.client.name}{r.client.phone ? ` · ${r.client.phone}` : ""}
          </span>
        )}
      </div>

      <div className="mb-4">
        <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-muted mb-1">Voyage</div>
        <Row label="Destination" value={r.destination ?? "—"} />
        <Row label="Dates" value={dates} />
        <Row label="Voyageurs" value={`${r.travelers_count}${r.travel_type ? ` · ${r.travel_type}` : ""}`} />
        <Row label="Package" value={r.package?.name ?? "—"} />
        <Row label="Facture liée" value={r.invoice ? `${r.invoice.number} (${r.invoice.status})` : "—"} />
        <Row label="Agent" value={r.agent?.name ?? "—"} />
      </div>

      <div className="mb-4">
        <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-muted mb-1">Montants</div>
        <Row label="Total" value={<span className="text-navy">{formatTND(r.total_amount, 2)}</span>} />
        <Row label="Payé" value={<span className="text-success-dark">{formatTND(r.paid_amount, 2)}</span>} />
        <Row label="Reste" value={<span className="text-gold-dark font-bold">{formatTND(r.remaining, 2)}</span>} />
      </div>

      {r.notes && (
        <div className="mb-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-muted mb-1">Notes</div>
          <div className="text-[13px] text-text bg-sand rounded-lg p-3">{r.notes}</div>
        </div>
      )}

      <div className="mb-4">
        <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-muted mb-2">Paiements ({r.payments.length})</div>
        {r.payments.length === 0 ? (
          <div className="text-[12.5px] text-muted bg-sand rounded-lg p-3">Aucun paiement enregistré.</div>
        ) : (
          <div className="space-y-1.5">
            {r.payments.map((p) => (
              <div key={p.id} className="flex justify-between items-center text-[13px] bg-sand rounded-lg px-3 py-2">
                <span>
                  {formatDate(p.paid_at ?? "")}{p.reference ? ` · ${p.reference}` : ""}
                  <span className="text-muted"> · {PAYMENT_METHOD_LABELS[p.method] ?? p.method_label}</span>
                </span>
                <span className="font-bold text-navy">{formatTND(p.amount, 2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-line">
        <Select value={status} onChange={(e) => setStatus(e.target.value as ResStatus)} className="w-44">
          <option value="">Changer le statut…</option>
          {(Object.keys(RES_STATUS_LABELS) as ResStatus[]).map((s) => (
            <option key={s} value={s}>{RES_STATUS_LABELS[s]}</option>
          ))}
        </Select>
        <Button variant="secondary" size="sm" onClick={changeStatus} disabled={!status || saving || status === r.status}>
          {saving ? "…" : "Appliquer"}
        </Button>
      </div>
    </Modal>
  );
}
