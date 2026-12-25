import { useState } from "react";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { formatTND } from "../../lib/format";
import { useToast } from "../../components/ui/Toast";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { OPPORTUNITIES, stageById } from "./data";
import type { Opportunity, StageId } from "./types";
import { StatsBar } from "./components/StatsBar";
import { KanbanBoard } from "./components/KanbanBoard";
import { AddOppModal } from "./components/AddOppModal";

export default function PipelinePage() {
  const [opps, setOpps] = useState<Opportunity[]>(OPPORTUNITIES);
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addStage, setAddStage] = useState<StageId>("prospect");
  const toast = useToast();

  const moveOpp = (id: number, stage: StageId) =>
    setOpps((prev) => prev.map((o) => (o.id === id ? { ...o, stage } : o)));

  const addOpp = (opp: Opportunity) => setOpps((prev) => [opp, ...prev]);

  const openAdd = (stage: StageId = "prospect") => {
    setAddStage(stage);
    setAddOpen(true);
  };

  useTopbarActions(
    <div className="hidden sm:flex items-center gap-2">
      <Button variant="secondary" size="sm" icon="fa-filter" onClick={() => toast.info("Filtres — bientôt disponible")}>
        Filtrer
      </Button>
      <Button size="sm" icon="fa-plus" onClick={() => openAdd()}>
        Opportunité
      </Button>
    </div>,
  );

  const stage = selected ? stageById(selected.stage) : undefined;

  return (
    <div className="-m-5 lg:-m-7 h-[calc(100vh-64px)] flex flex-col">
      <div className="px-5 lg:px-7 pt-5 lg:pt-7 flex-1 flex flex-col min-h-0">
        <StatsBar />
        <KanbanBoard
          opportunities={opps}
          onMove={moveOpp}
          onOpenOpp={setSelected}
          onAddCard={openAdd}
        />
      </div>

      {/* Détail opportunité (remplace le alert() du prototype) */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.client}
        icon="fa-funnel-dollar"
        footer={<Button variant="secondary" onClick={() => setSelected(null)}>Fermer</Button>}
      >
        {selected && stage && (
          <div className="space-y-3 text-[13.5px]">
            <div className="flex justify-between py-2 border-b border-sand">
              <span className="text-muted">Destination</span>
              <span className="font-semibold text-navy">{selected.dest}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-sand">
              <span className="text-muted">Montant estimé</span>
              <span className="font-bold text-navy">{formatTND(selected.amount, 0)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-sand">
              <span className="text-muted">Probabilité</span>
              <Badge tone={selected.prob >= 70 ? "success" : selected.prob >= 40 ? "pending" : "info"}>
                {selected.prob}%
              </Badge>
            </div>
            <div className="flex justify-between py-2 border-b border-sand">
              <span className="text-muted">Étape</span>
              <span className="font-semibold" style={{ color: stage.color }}>{stage.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-sand">
              <span className="text-muted">Date prévue</span>
              <span className="font-semibold text-navy">{selected.date}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted">Agent</span>
              <span className="font-semibold text-navy">{selected.agent}</span>
            </div>
          </div>
        )}
      </Modal>

      <AddOppModal
        open={addOpen}
        defaultStage={addStage}
        onClose={() => setAddOpen(false)}
        onCreate={addOpp}
      />
    </div>
  );
}
