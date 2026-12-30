import { useDraggable } from "@dnd-kit/core";
import { cn } from "../../../lib/utils";
import { formatTND } from "../../../lib/format";
import type { Opportunity } from "../types";

const PROB_STYLE: Record<string, string> = {
  "prob-high": "bg-[rgba(6,214,160,.12)] text-[#059669]",
  "prob-med": "bg-[rgba(240,165,0,.12)] text-[#B45309]",
  "prob-low": "bg-[rgba(0,180,216,.12)] text-[#0284C7]",
  "prob-new": "bg-[rgba(108,117,125,.12)] text-[#6B7C93]",
};

/** Carte stylée pour le DragOverlay (suit le curseur pendant le drag) */
export function OppCardOverlay({ opp, probClass }: { opp: Opportunity; probClass: string }) {
  return (
    <div className="bg-white rounded-[10px] p-3.5 border-[1.5px] border-teal shadow-[0_8px_24px_rgba(15,43,76,.18)] w-[236px]">
      <OppCardViewContent opp={opp} probClass={probClass} />
    </div>
  );
}

interface OppCardProps {
  opp: Opportunity;
  probClass: string;
  onClick: () => void;
}

export function OppCard({ opp, probClass, onClick }: OppCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: opp.id });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={cn(
        "cursor-pointer transition-all duration-150",
        isDragging && "opacity-40",
      )}
    >
      <div className="bg-white rounded-[10px] p-3.5 border-[1.5px] border-line shadow-[0_1px_4px_rgba(0,0,0,.04)] hover:border-teal hover:shadow-[0_4px_16px_rgba(0,180,216,.15)] hover:-translate-y-0.5 transition-all">
        <OppCardViewContent opp={opp} probClass={probClass} />
      </div>
    </div>
  );
}

/** Contenu interne sans fond/bordure (utilisé dans la carte et l'overlay) */
function OppCardViewContent({ opp, probClass }: { opp: Opportunity; probClass: string }) {
  return (
    <>
      <div className="flex justify-between items-start mb-2">
        <div className="text-[13.5px] font-bold text-navy">
          {opp.client}
          {opp.converted && (
            <i className="fas fa-user-check text-success text-[10px] ml-1.5" title="Converti en client" />
          )}
        </div>
        <span className={cn("text-[10.5px] font-bold px-[7px] py-0.5 rounded-full", PROB_STYLE[probClass])}>
          {opp.prob}%
        </span>
      </div>
      <div className="text-xs text-muted flex items-center gap-1 mb-1">
        <i className="fas fa-map-marker-alt text-gold text-[11px]" /> {opp.dest}
      </div>
      <div className="text-xs text-muted flex items-center gap-1 mb-2.5">
        <i className="fas fa-calendar text-gold text-[11px]" /> {opp.date}
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-sand mt-2.5">
        <span className="text-sm font-bold text-navy">{formatTND(opp.amount, 0)}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] text-muted">Agent: {opp.agent}</span>
          <div
            className="w-6 h-6 rounded-full text-white flex items-center justify-center text-[9px] font-bold border-2 border-white"
            style={{ background: opp.color }}
          >
            {opp.agent}
          </div>
        </div>
      </div>
    </>
  );
}
