import { formatTND } from "../../../lib/format";
import { Button } from "../../../components/ui/Button";
import type { TravelPackage } from "../types";

const BADGE_CLS: Record<string, string> = {
  Nouveau: "bg-teal text-white",
  Promo: "bg-danger text-white",
};

export function PkgCard({ p }: { p: TravelPackage }) {
  return (
    <div className="rounded-2xl overflow-hidden bg-white border-[1.5px] border-border hover:-translate-y-1 hover:shadow-elevated transition-all duration-200">
      <div className="h-[130px] flex items-center justify-center text-[52px] relative" style={{ background: p.bg }}>
        {p.emoji}
        {p.badge && (
          <div className={`absolute top-2.5 left-2.5 text-[10.5px] font-extrabold px-2.5 py-1 rounded-full ${BADGE_CLS[p.badge] ?? "bg-gold text-navy"}`}>
            {p.badge}
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="font-display text-[15px] font-bold text-navy mb-1">{p.nom}</div>
        <div className="text-[12px] text-muted mb-2.5 flex items-center gap-1">
          <i className="fas fa-map-marker-alt text-gold text-[10px]" /> {p.dest}
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {p.inclus.map((i) => (
            <span key={i} className="text-[10.5px] px-2 py-0.5 bg-sand rounded-full text-muted">✓ {i}</span>
          ))}
        </div>
        <div className="flex justify-between items-end pt-2.5 border-t border-sand">
          <div>
            <div className="text-[10px] text-muted">À partir de</div>
            <div className="font-display text-[20px] font-bold text-teal">{formatTND(p.prix, 0)}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-success font-semibold">↑ {p.marge}% marge</div>
            <div className="text-[11px] text-muted">{p.vendu} ventes</div>
          </div>
        </div>
        <div className="flex gap-1.5 mt-3">
          <Button variant="secondary" size="sm" className="flex-1 !px-1" title="Modifier"><i className="fas fa-edit" /></Button>
          <Button variant="secondary" size="sm" className="flex-1 !px-1" title="Dupliquer"><i className="fas fa-copy" /></Button>
          <Button variant="primary" size="sm" className="flex-[2] !px-1" title="Créer un devis">
            <i className="fas fa-file-invoice-dollar" /> Devis
          </Button>
        </div>
      </div>
    </div>
  );
}
