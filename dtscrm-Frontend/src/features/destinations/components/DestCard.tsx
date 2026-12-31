import { Badge } from "../../../components/ui/Badge";
import type { Destination } from "../types";

const GRADIENTS = [
  "linear-gradient(135deg,#0ea5e9,#0369a1)",
  "linear-gradient(135deg,#f59e0b,#b45309)",
  "linear-gradient(135deg,#ec4899,#9d174d)",
  "linear-gradient(135deg,#10b981,#047857)",
  "linear-gradient(135deg,#8b5cf6,#6d28d9)",
  "linear-gradient(135deg,#ef4444,#b91c1c)",
];

export function DestCard({ d, onEdit }: { d: Destination; onEdit?: (d: Destination) => void }) {
  const bg = GRADIENTS[d.id % GRADIENTS.length];
  return (
    <div
      className="rounded-2xl overflow-hidden bg-white border border-border shadow-sm hover:-translate-y-1 hover:shadow-elevated transition-all duration-200 cursor-pointer"
      onClick={() => onEdit?.(d)}
    >
      <div className="h-[110px] flex items-center justify-center text-[40px] relative" style={{ background: bg }}>
        <i className="fas fa-map-marked-alt text-white/90" />
        {!d.is_active && (
          <div className="absolute top-2 right-2">
            <Badge tone="cancelled">Inactive</Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="font-display text-[16px] font-bold text-navy mb-0.5">{d.name}</div>
        <div className="text-[12px] text-muted mb-2.5">{d.country ?? "—"}</div>
        {d.best_season && (
          <div className="flex gap-1 mb-3">
            <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-success/10 text-success-dark">
              ☀️ {d.best_season}
            </span>
          </div>
        )}
        <div className="flex justify-between pt-2.5 border-t border-sand">
          <div>
            <div className="text-[14px] font-bold text-navy">{d.packages_count ?? 0}</div>
            <div className="text-[10.5px] text-muted">Packages</div>
          </div>
          <div>
            <div className="text-[14px] font-bold text-navy">{d.min_duration_days ? `${d.min_duration_days}j` : "—"}</div>
            <div className="text-[10.5px] text-muted">Durée min.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
