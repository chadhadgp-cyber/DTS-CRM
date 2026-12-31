import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import type { Fournisseur } from "../types";
import { SUPPLIER_ICONS } from "../types";

const COLORS: Record<string, string> = {
  hotel: "#0ea5e9",
  airline: "#8b5cf6",
  agency: "#10b981",
  transport: "#f59e0b",
  activity: "#ec4899",
  insurance: "#ef4444",
  other: "#64748b",
};

export function FournisseurCard({
  f,
  onEdit,
  onDelete,
}: {
  f: Fournisseur;
  onEdit?: (f: Fournisseur) => void;
  onDelete?: (f: Fournisseur) => void;
}) {
  const color = COLORS[f.type] ?? COLORS.other;
  return (
    <div className="bg-white rounded-panel border-[1.5px] border-line p-5 hover:-translate-y-0.5 hover:shadow-elevated hover:border-teal transition-all duration-200">
      <div className="flex justify-between items-start">
        <div
          className="w-[50px] h-[50px] rounded-xl flex items-center justify-center text-[22px] mb-3"
          style={{ background: `${color}18`, color }}
        >
          <i className={`fas ${SUPPLIER_ICONS[f.type] ?? "fa-handshake"}`} />
        </div>
        <Badge tone={f.is_active ? "confirmed" : "cancelled"} dot>
          {f.is_active ? "✓ Actif" : "✗ Inactif"}
        </Badge>
      </div>
      <div className="text-[15px] font-bold text-navy mb-0.5">{f.name}</div>
      <div className="text-[11.5px] text-muted mb-2">
        {f.type_label}
        {f.country ? ` · ${f.country}` : ""}
      </div>
      <div className="text-[12px] text-muted space-y-0.5 mb-2">
        {f.contact_name && <div><i className="fas fa-user text-[10px] mr-1" />{f.contact_name}</div>}
        {f.email && <div className="truncate"><i className="fas fa-envelope text-[10px] mr-1" />{f.email}</div>}
        {f.phone && <div><i className="fas fa-phone text-[10px] mr-1" />{f.phone}</div>}
      </div>
      <div className="flex gap-3.5 pt-2.5 border-t border-sand">
        <div>
          <div className="text-[14px] font-bold text-navy">{f.packages_count ?? 0}</div>
          <div className="text-[10px] text-muted">Packages liés</div>
        </div>
        <div>
          <div className="text-[14px] font-bold text-navy">{f.is_active ? "Oui" : "Non"}</div>
          <div className="text-[10px] text-muted">Disponible</div>
        </div>
      </div>
      <div className="flex gap-1.5 mt-3">
        <Button variant="secondary" size="sm" className="flex-1 !px-1" onClick={() => onEdit?.(f)}><i className="fas fa-edit" /> Modifier</Button>
        <Button variant="secondary" size="sm" className="flex-1 !px-1" onClick={() => onDelete?.(f)}><i className="fas fa-trash" /></Button>
      </div>
    </div>
  );
}
