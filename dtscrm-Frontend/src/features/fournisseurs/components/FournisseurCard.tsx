import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Stars } from "../../../components/ui/Stars";
import { formatTND } from "../../../lib/format";
import type { Fournisseur } from "../types";

const CONTRAT: Record<Fournisseur["contrat"], { label: string; tone: "confirmed" | "pending" | "cancelled" }> = {
  actif: { label: "✓ Contrat actif", tone: "confirmed" },
  bientot: { label: "⚠ Expire bientôt", tone: "pending" },
  expire: { label: "✗ Expiré", tone: "cancelled" },
};

export function FournisseurCard({ f }: { f: Fournisseur }) {
  const c = CONTRAT[f.contrat];
  return (
    <div className="bg-white rounded-panel border-[1.5px] border-line p-5 hover:-translate-y-0.5 hover:shadow-elevated hover:border-teal transition-all duration-200 cursor-pointer">
      <div className="flex justify-between items-start">
        <div
          className="w-[50px] h-[50px] rounded-xl flex items-center justify-center text-[22px] mb-3"
          style={{ background: `${f.color}18`, color: f.color }}
        >
          {f.emoji}
        </div>
        <Badge tone={c.tone} dot>{c.label}</Badge>
      </div>
      <div className="text-[15px] font-bold text-navy mb-1">{f.nom}</div>
      <div className="text-[11.5px] text-muted mb-2.5 flex items-center gap-1">
        <i className="fas fa-map-marker-alt text-gold text-[10px]" /> {f.dest}
      </div>
      <div className="flex items-center gap-2 mb-2">
        <Stars value={f.note} size="sm" />
        <span className="text-[12px] text-muted">{f.note}/5</span>
      </div>
      <div className="flex gap-3.5 pt-2.5 border-t border-sand">
        <div>
          <div className="text-[14px] font-bold text-navy">{f.commission}%</div>
          <div className="text-[10px] text-muted">Commission</div>
        </div>
        <div>
          <div className="text-[14px] font-bold text-navy">{formatTND(f.volume, 0)}</div>
          <div className="text-[10px] text-muted">Volume annuel</div>
        </div>
      </div>
      <div className="flex gap-1.5 mt-3">
        <Button variant="secondary" size="sm" className="flex-1 !px-1"><i className="fas fa-edit" /> Modifier</Button>
        <Button variant="primary" size="sm" className="flex-1 !px-1"><i className="fas fa-file-alt" /> Contrat</Button>
      </div>
    </div>
  );
}
