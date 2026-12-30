import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { formatTND } from "../../../lib/format";
import { cn } from "../../../lib/utils";
import { STAGES, stageById } from "../data";
import type { LeadStage } from "../api";
import type { Opportunity } from "../types";
import { OppCard, OppCardOverlay } from "./OppCard";

interface KanbanBoardProps {
  opportunities: Opportunity[];
  loading?: boolean;
  onMove: (id: number, stage: LeadStage) => void;
  onOpenOpp: (opp: Opportunity) => void;
  onAddCard: (stage: LeadStage) => void;
}

function Column({
  stage,
  cards,
  loading,
  onOpenOpp,
  onAddCard,
}: {
  stage: (typeof STAGES)[number];
  cards: Opportunity[];
  loading?: boolean;
  onOpenOpp: (o: Opportunity) => void;
  onAddCard: (s: LeadStage) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  const total = cards.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="min-w-[260px] max-w-[260px] flex flex-col bg-sand rounded-xl overflow-hidden flex-shrink-0">
      <div className="px-3.5 pt-3.5 pb-2.5 flex items-center justify-between">
        <span
          className="text-xs font-bold uppercase tracking-[0.7px]"
          style={{ color: stage.color }}
        >
          {stage.name}
        </span>
        <span className="bg-line text-muted text-[10.5px] font-bold px-2 py-0.5 rounded-full">
          {cards.length}
        </span>
      </div>
      <div className="text-[11px] font-semibold text-teal px-3.5 pb-2.5 border-b-2 border-line">
        {formatTND(total, 0)}
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 overflow-y-auto p-2.5 flex flex-col gap-2 min-h-[80px] transition-colors",
          isOver && "bg-[rgba(0,180,216,.08)]",
        )}
      >
        {cards.map((opp) => (
          <OppCard
            key={opp.id}
            opp={opp}
            probClass={stage.probClass}
            onClick={() => onOpenOpp(opp)}
          />
        ))}
        {cards.length === 0 && (
          <div className="text-center text-[11.5px] text-muted py-4">
            {loading ? "Chargement…" : "Aucun lead"}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onAddCard(stage.id)}
        className="flex items-center justify-center gap-1.5 py-2.5 mx-2.5 mb-2.5 border-[1.5px] border-dashed border-line rounded-lg bg-transparent text-[12.5px] text-muted font-medium hover:border-teal hover:text-teal transition-all cursor-pointer"
      >
        <i className="fas fa-plus" /> Ajouter
      </button>
    </div>
  );
}

export function KanbanBoard({ opportunities, loading, onMove, onOpenOpp, onAddCard }: KanbanBoardProps) {
  const [activeOpp, setActiveOpp] = useState<Opportunity | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const handleDragStart = (e: DragStartEvent) => {
    const opp = opportunities.find((o) => o.id === Number(e.active.id));
    setActiveOpp(opp ?? null);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveOpp(null);
    const overId = e.over?.id;
    if (!overId) return;
    const targetStage = stageById(String(overId))?.id;
    if (targetStage) onMove(Number(e.active.id), targetStage as LeadStage);
  };

  const activeStage = activeOpp ? stageById(activeOpp.stage) : undefined;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveOpp(null)}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-210px)]">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            cards={opportunities.filter((o) => o.stage === stage.id)}
            loading={loading}
            onOpenOpp={onOpenOpp}
            onAddCard={onAddCard}
          />
        ))}
      </div>

      {/* Carte fantôme qui suit le curseur pendant le drag */}
      <DragOverlay dropAnimation={null}>
        {activeOpp && activeStage ? (
          <OppCardOverlay opp={activeOpp} probClass={activeStage.probClass} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
