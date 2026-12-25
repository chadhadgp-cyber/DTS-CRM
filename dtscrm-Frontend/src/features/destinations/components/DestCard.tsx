import { formatTND } from "../../../lib/format";
import type { Destination } from "../types";

const TREND = {
  up: { icon: "fa-arrow-trend-up", cls: "text-success" },
  flat: { icon: "fa-minus", cls: "text-muted" },
  down: { icon: "fa-arrow-trend-down", cls: "text-danger" },
} as const;

export function DestCard({ d }: { d: Destination }) {
  const t = TREND[d.trend];
  return (
    <div className="rounded-2xl overflow-hidden bg-white border border-border shadow-sm hover:-translate-y-1 hover:shadow-elevated transition-all duration-200 cursor-pointer">
      <div className="h-[120px] flex items-center justify-center text-[48px] relative" style={{ background: d.bg }}>
        {d.emoji}
        <div className="absolute bottom-2 right-2.5 bg-white/90 text-navy text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
          <i className="fas fa-star text-gold text-[10px]" /> {d.note.toFixed(1)}
        </div>
      </div>
      <div className="p-4">
        <div className="font-display text-[16px] font-bold text-navy mb-1">{d.city}</div>
        <div className="text-[12px] text-muted mb-2.5">{d.country}</div>
        <div className="flex gap-1 mb-3">
          {d.season.map((s, i) => (
            <span
              key={s}
              className={`text-[9.5px] font-semibold px-1.5 py-0.5 rounded ${
                i === 0 ? "bg-success/10 text-success-dark" : "bg-sand text-muted"
              }`}
            >
              {s}
            </span>
          ))}
        </div>
        <div className="flex justify-between pt-2.5 border-t border-sand">
          <div>
            <div className="text-[14px] font-bold text-navy">{d.voyages}</div>
            <div className="text-[10.5px] text-muted">Voyages</div>
          </div>
          <div>
            <div className="text-[14px] font-bold text-navy">{formatTND(d.prix, 0)}</div>
            <div className="text-[10.5px] text-muted">Prix moy. TND</div>
          </div>
          <div>
            <div className={`text-[14px] font-bold ${t.cls}`}>
              <i className={`fas ${t.icon} text-[11px] mr-0.5`} />
              {d.trend === "up" ? "↑" : d.trend === "down" ? "↓" : "→"}
            </div>
            <div className="text-[10.5px] text-muted">Tendance</div>
          </div>
        </div>
      </div>
    </div>
  );
}
