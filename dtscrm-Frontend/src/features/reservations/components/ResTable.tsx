import { formatDate, formatTND, formatTndShort } from "../../../lib/format";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Avatar } from "../../../components/ui/Avatar";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import type { Reservation, ResStatus } from "../types";
import { RES_STATUS_LABELS } from "../types";

interface Props {
  reservations: Reservation[];
  filter: string;
  onFilterChange: (f: string) => void;
  onView: (r: Reservation) => void;
  onPay: (r: Reservation) => void;
}

const STATUS_TONE: Record<ResStatus, "confirmed" | "pending" | "cancelled" | "muted"> = {
  pending: "pending",
  confirmed: "confirmed",
  in_progress: "pending",
  completed: "confirmed",
  cancelled: "cancelled",
};

function payStatus(r: Reservation): string {
  if (r.total_amount <= 0) return "—";
  if (r.paid_amount >= r.total_amount) return "Payé intégralement";
  if (r.paid_amount > 0) return "Acompte versé";
  return "Non payé";
}

export function ResTable({ reservations, filter, onFilterChange, onView, onPay }: Props) {
  const filtered = reservations.filter((r) => filter === "all" || r.status === filter);
  const total = filtered.reduce((s, r) => s + r.total_amount, 0);

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm">
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
          <i className="fas fa-list text-teal text-sm" /> Toutes les réservations
        </h3>
      </div>
      <div className="px-5 py-3.5 border-b border-border">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: `Toutes (${reservations.length})` },
            ...(Object.keys(RES_STATUS_LABELS) as ResStatus[]).map((s) => ({
              key: s,
              label: RES_STATUS_LABELS[s],
            })),
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => onFilterChange(f.key)}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors ${
                filter === f.key ? "bg-navy text-white" : "bg-sand text-text hover:bg-border/50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11.5px] uppercase tracking-wide text-muted border-b border-border">
              {["N° Résa", "Client", "Destination", "Dates", "Voyageurs", "Montant", "Paiement", "Statut", ""].map((h) => (
                <th key={h} className="px-3 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const pct = r.total_amount > 0 ? Math.round((r.paid_amount / r.total_amount) * 100) : 0;
              const dates = r.departure_date
                ? `${formatDate(r.departure_date)}${r.return_date ? ` → ${formatDate(r.return_date)}` : ""}`
                : "Dates à définir";
              return (
                <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-sand/40 transition-colors">
                  <td className="px-3 py-3.5">
                    <span className="font-mono text-[12px] font-semibold text-navy bg-sand px-2 py-0.5 rounded">{r.number}</span>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={r.client?.name ?? "?"} size="sm" className="!rounded-full" />
                      <div>
                        <div className="font-medium text-navy text-[13.5px]">{r.client?.name ?? "—"}</div>
                        {r.package && <div className="text-[10.5px] text-muted">{r.package.name}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-[13px]">{r.destination ?? "—"}</td>
                  <td className="px-3 py-3.5 text-[12.5px] text-text-muted whitespace-nowrap">{dates}</td>
                  <td className="px-3 py-3.5 text-[12.5px]">{r.travelers_count} voyageur{r.travelers_count > 1 ? "s" : ""}</td>
                  <td className="px-3 py-3.5 font-semibold text-navy whitespace-nowrap">{formatTND(r.total_amount)}</td>
                  <td className="px-3 py-3.5">
                    <div className="space-y-1">
                      <ProgressBar
                        value={pct}
                        color={pct === 100 ? "var(--color-teal)" : pct > 0 ? "var(--color-gold)" : "var(--color-border)"}
                        showLabel
                      />
                      <span className="text-[10.5px] text-muted block">{payStatus(r)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <Badge tone={STATUS_TONE[r.status]}>{r.status_label}</Badge>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex gap-1 justify-end">
                      {r.remaining > 0 && r.status !== "cancelled" && (
                        <Button variant="ghost" size="sm" title="Encaisser" onClick={() => onPay(r)}>
                          <i className="fas fa-money-bill-wave text-success" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" title="Voir la réservation" onClick={() => onView(r)}>
                        <i className="fas fa-eye" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-5 py-10 text-center text-muted text-sm">
                  Aucune réservation ne correspond aux filtres.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-border bg-sand/50">
              <td colSpan={5} className="px-5 py-3 text-[12.5px] font-semibold text-navy">
                Total ({filtered.length} résas)
              </td>
              <td className="px-3 py-3 font-bold text-navy whitespace-nowrap">{formatTndShort(total)} TND</td>
              <td colSpan={3} />
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="flex items-center justify-between px-5 py-3.5 border-t border-border">
        <span className="text-[12.5px] text-muted">{filtered.length} réservation{filtered.length > 1 ? "s" : ""}</span>
      </div>
    </div>
  );
}
