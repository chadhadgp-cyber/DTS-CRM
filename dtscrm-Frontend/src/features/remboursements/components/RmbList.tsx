import { Avatar } from "../../../components/ui/Avatar";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { formatTND } from "../../../lib/format";
import type { Remboursement, RmbStatus } from "../types";

const STATUS: Record<RmbStatus, { label: string; tone: "pending" | "confirmed" | "cancelled" }> = {
  pending: { label: "⏳ En attente", tone: "pending" },
  approved: { label: "✅ Approuvée", tone: "confirmed" },
  paid: { label: "💰 Payée", tone: "confirmed" },
  refused: { label: "❌ Refusée", tone: "cancelled" },
};

export function RmbList({ list, onApprove }: { list: Remboursement[]; onApprove: (id: string) => void }) {
  return (
    <div className="bg-white rounded-panel border border-line flex flex-col">
      <div className="px-5 py-3.5 border-b border-line">
        <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
          <i className="fas fa-list text-teal text-sm" /> Demandes de remboursement
        </h3>
      </div>
      <div className="px-5 py-1.5 flex-1">
        {list.map((r) => (
          <div key={r.id} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
            <Avatar name={r.client} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center gap-2">
                <span className="font-bold text-navy text-[13.5px]">{r.client}</span>
                <Badge tone={STATUS[r.statut].tone} dot>{STATUS[r.statut].label}</Badge>
              </div>
              <div className="text-[12px] text-muted">{r.resa} · {r.motif} · {r.date}</div>
              <div className="text-[12px] mt-0.5">
                <span className="text-muted">Payé : <b>{formatTND(r.montant, 0)}</b></span>
                {" → "}
                <span className={r.statut === "refused" ? "text-danger font-bold" : "text-teal font-bold"}>
                  Remboursement : {formatTND(r.demande, 0)}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1 shrink-0">
              {r.statut === "pending" && (
                <Button variant="secondary" size="sm" className="!px-2" title="Approuver" onClick={() => onApprove(r.id)}>
                  <i className="fas fa-check" />
                </Button>
              )}
              <Button variant="ghost" size="sm" title="Voir"><i className="fas fa-eye" /></Button>
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <div className="py-10 text-center text-muted text-sm">Aucune demande</div>
        )}
      </div>
    </div>
  );
}
