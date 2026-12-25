import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { formatTND } from "../../../lib/format";
import type { Group } from "../types";

const STATUT_TONE: Record<Group["statut"], "confirmed" | "pending" | "prospect"> = {
  Confirmé: "confirmed",
  "En cours": "confirmed",
  "En attente": "pending",
  Prospect: "prospect",
};

export function GroupCard({ g }: { g: Group }) {
  const pct = Math.round((g.pax / g.max) * 100);
  return (
    <div className="rounded-2xl overflow-hidden bg-white border-[1.5px] border-border hover:-translate-y-0.5 hover:shadow-elevated transition-all duration-200 cursor-pointer">
      <div className="h-20 flex items-center justify-center text-[36px]" style={{ background: g.bg }}>{g.emoji}</div>
      <div className="p-3.5">
        <div className="flex justify-between items-start gap-2 mb-1.5">
          <div className="font-display text-[14px] font-bold text-navy leading-snug">{g.nom}</div>
          <Badge tone={STATUT_TONE[g.statut]} className="!text-[10px] shrink-0">{g.statut}</Badge>
        </div>
        <div className="text-[11.5px] text-muted mb-2">
          <i className="fas fa-map-marker-alt text-gold mr-1" />{g.dest} · {g.date}
        </div>
        <div className="flex justify-between items-center text-[12px] mb-1">
          <span className="text-muted">{g.pax}/{g.max} participants</span>
          <span className="font-bold text-teal">{g.ca > 0 ? formatTND(g.ca, 0) : "—"}</span>
        </div>
        <div className="h-2 bg-sand rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-teal to-navy" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex gap-1.5 mt-2.5">
          <Button variant="secondary" size="sm" className="flex-1 !px-1"><i className="fas fa-users" /> Participants</Button>
          <Button variant="primary" size="sm" className="flex-1 !px-1"><i className="fas fa-file-invoice" /> Devis</Button>
        </div>
      </div>
    </div>
  );
}
