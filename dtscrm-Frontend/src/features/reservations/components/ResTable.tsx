import { formatTND, formatTndShort } from "../../../lib/format";
import { statusTone } from "../../../lib/status";
import { Avatar } from "../../../components/ui/Avatar";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import type { Reservation } from "../types";

interface Props {
  reservations: Reservation[];
  filter: string;
  onFilterChange: (f: string) => void;
}

const PAGE_SIZE = 6;

function ResRowActions() {
  return (
    <div className="flex gap-1 justify-end">
      <Button variant="ghost" size="sm" title="Voir la réservation"><i className="fas fa-eye" /></Button>
      <Button variant="ghost" size="sm" title="Modifier"><i className="fas fa-pen" /></Button>
      <Button variant="ghost" size="sm" title="Appeler le client"><i className="fas fa-phone" /></Button>
    </div>
  );
}

export function ResTable({ reservations, filter, onFilterChange }: Props) {
  const filtered = reservations.filter((r) => filter === "all" || r.statut === filter);

  const total = filtered.reduce((s, r) => s + r.montant, 0);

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
            { key: "all", label: "Toutes (87)" },
            { key: "Confirmée", label: "✅ Confirmées" },
            { key: "En attente", label: "⏳ En attente" },
            { key: "Départ imminent", label: "🛫 Départ imminent" },
            { key: "Annulée", label: "❌ Annulées" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => onFilterChange(f.key)}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors ${
                filter === f.key
                  ? "bg-navy text-white"
                  : "bg-sand text-text hover:bg-border/50"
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
              <th className="px-5 py-3 font-semibold">N° Résa</th>
              <th className="px-3 py-3 font-semibold">Client</th>
              <th className="px-3 py-3 font-semibold">Destination</th>
              <th className="px-3 py-3 font-semibold">Dates</th>
              <th className="px-3 py-3 font-semibold">Voyageurs</th>
              <th className="px-3 py-3 font-semibold">Montant</th>
              <th className="px-3 py-3 font-semibold w-40">Paiement</th>
              <th className="px-3 py-3 font-semibold">Statut</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, PAGE_SIZE).map((r) => {
              const pct = r.montant > 0 ? Math.round((r.montantPaye / r.montant) * 100) : 0;
              return (
                <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-sand/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-[12px] font-semibold text-navy bg-sand px-2 py-0.5 rounded">
                      {r.id}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={r.client} size="sm" className="!rounded-full" />
                      <span className="font-medium text-navy text-[13.5px]">{r.client}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[15px] shrink-0"
                        style={{ background: r.destinationGradient }}
                      >
                        {r.destinationEmoji}
                      </div>
                      <span className="text-[13px]">{r.destination}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-[12.5px] text-text-muted whitespace-nowrap">{r.dates}</td>
                  <td className="px-3 py-3.5 text-[12.5px]">{r.voyageurLabel}</td>
                  <td className="px-3 py-3.5 font-semibold text-navy whitespace-nowrap">
                    {formatTND(r.montant)}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="space-y-1">
                      <ProgressBar
                        value={pct}
                        color={pct === 100 ? "var(--color-teal)" : pct > 0 ? "var(--color-gold)" : "var(--color-border)"}
                        showLabel
                      />
                      <span className="text-[10.5px] text-muted block">{r.payStatus}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <Badge tone={statusTone(r.statut)}>{r.statut}</Badge>
                  </td>
                  <td className="px-3 py-3.5">
                    <ResRowActions />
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
        <span className="text-[12.5px] text-muted">
          Affichage 1–{Math.min(PAGE_SIZE, filtered.length)} sur {filtered.length} réservations
        </span>
        <div className="flex gap-1">
          <Button variant="secondary" size="sm"><i className="fas fa-chevron-left" /></Button>
          <Button variant="primary" size="sm">1</Button>
          <Button variant="secondary" size="sm"><i className="fas fa-chevron-right" /></Button>
        </div>
      </div>
    </div>
  );
}
