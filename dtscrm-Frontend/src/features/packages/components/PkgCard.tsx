import { formatTND } from "../../../lib/format";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { parseIncludes, type TravelPackage } from "../types";

const GRADIENTS = [
  "linear-gradient(135deg,#0ea5e9,#0369a1)",
  "linear-gradient(135deg,#f59e0b,#b45309)",
  "linear-gradient(135deg,#10b981,#047857)",
  "linear-gradient(135deg,#8b5cf6,#6d28d9)",
  "linear-gradient(135deg,#ec4899,#9d174d)",
];

export function PkgCard({
  p,
  onEdit,
  onDelete,
}: {
  p: TravelPackage;
  onEdit?: (p: TravelPackage) => void;
  onDelete?: (p: TravelPackage) => void;
}) {
  const inclus = parseIncludes(p.includes);
  const dest = p.destination ? `${p.destination.name}${p.destination.country ? `, ${p.destination.country}` : ""}` : "—";

  return (
    <div className="rounded-2xl overflow-hidden bg-white border-[1.5px] border-border hover:-translate-y-1 hover:shadow-elevated transition-all duration-200">
      <div className="h-[110px] flex items-center justify-center text-[44px] relative" style={{ background: GRADIENTS[p.id % GRADIENTS.length] }}>
        <i className="fas fa-suitcase-rolling text-white/90" />
        {!p.is_active && (
          <div className="absolute top-2.5 right-2.5">
            <Badge tone="cancelled">Inactif</Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="font-display text-[15px] font-bold text-navy mb-1">{p.name}</div>
        <div className="text-[12px] text-muted mb-1 flex items-center gap-1">
          <i className="fas fa-map-marker-alt text-gold text-[10px]" /> {dest}
        </div>
        <div className="text-[11.5px] text-muted mb-2.5">
          {p.duration ?? (p.duration_days ? `${p.duration_days} jours` : "—")}
          {p.supplier ? ` · ${p.supplier.name}` : ""}
        </div>
        {inclus.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {inclus.map((i) => (
              <span key={i} className="text-[10.5px] px-2 py-0.5 bg-sand rounded-full text-muted">✓ {i}</span>
            ))}
          </div>
        )}
        <div className="flex justify-between items-end pt-2.5 border-t border-sand">
          <div>
            <div className="text-[10px] text-muted">Prix de vente</div>
            <div className="font-display text-[20px] font-bold text-teal">{formatTND(p.price_sale, 0)}</div>
            <div className="text-[10px] text-muted">coût {formatTND(p.price_cost, 0)}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-success font-semibold">
              {p.margin_percent !== null ? `↑ ${p.margin_percent}% marge` : "—"}
            </div>
            <div className="text-[11px] text-muted">{formatTND(p.margin, 0)} de marge</div>
          </div>
        </div>
        <div className="flex gap-1.5 mt-3">
          <Button variant="secondary" size="sm" className="flex-1 !px-1" title="Modifier" onClick={() => onEdit?.(p)}><i className="fas fa-edit" /></Button>
          <Button variant="secondary" size="sm" className="flex-1 !px-1" title="Supprimer" onClick={() => onDelete?.(p)}><i className="fas fa-trash" /></Button>
        </div>
      </div>
    </div>
  );
}
