import { useCallback, useEffect, useState } from "react";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { formatTND } from "../../lib/format";
import { useToast } from "../../components/ui/Toast";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { stageById } from "./data";
import type { Opportunity } from "./types";
import { convertLead, createLead, fetchLeads, moveLeadStage, type LeadStage } from "./api";
import { leadToOpportunity } from "./types";
import { StatsBar } from "./components/StatsBar";
import { KanbanBoard } from "./components/KanbanBoard";
import { AddOppModal } from "./components/AddOppModal";

export default function PipelinePage() {
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addStage, setAddStage] = useState<LeadStage>("prospect");
  const [converting, setConverting] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    try {
      const res = await fetchLeads();
      setOpps(res.data.map(leadToOpportunity));
    } catch {
      toast.error("Impossible de charger le pipeline");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  // Optimistic update + appel API
  const moveOpp = async (id: number, stage: LeadStage) => {
    setOpps((prev) => prev.map((o) => (o.id === id ? { ...o, stage } : o)));
    try {
      await moveLeadStage(id, stage);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec du déplacement");
      load(); // rollback
    }
  };

  const addOpp = async (payload: Parameters<typeof createLead>[0]) => {
    try {
      const res = await createLead(payload);
      setOpps((prev) => [leadToOpportunity(res.lead), ...prev]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec de la création");
    }
  };

  const handleConvert = async () => {
    if (!selected) return;
    setConverting(true);
    try {
      await convertLead(selected.id);
      toast.success(`${selected.client} converti en client`);
      setSelected(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec de la conversion");
    } finally {
      setConverting(false);
    }
  };

  const openAdd = (stage: LeadStage = "prospect") => {
    setAddStage(stage);
    setAddOpen(true);
  };

  useTopbarActions(
    <div className="hidden sm:flex items-center gap-2">
      <Button size="sm" icon="fa-plus" onClick={() => openAdd()}>
        Nouveau lead
      </Button>
    </div>,
  );

  const stage = selected ? stageById(selected.stage) : undefined;

  // Stats calculées depuis les leads réels
  const active = opps.filter((o) => o.stage !== "confirmed");
  const confirmed = opps.filter((o) => o.stage === "confirmed" && !o.converted);
  const totalAmount = opps.reduce((s, o) => s + o.amount, 0);
  const conversionRate = opps.length > 0 ? Math.round((confirmed.length / opps.length) * 100) : 0;

  const stats = [
    { icon: "fa-funnel-dollar", value: String(active.length), label: "Leads actifs", chip: "bg-[rgba(15,43,76,.08)] text-navy" },
    { icon: "fa-coins", value: formatTND(totalAmount, 0), label: "Valeur estimée totale", chip: "bg-[rgba(0,180,216,.1)] text-teal" },
    { icon: "fa-trophy", value: `${conversionRate}%`, label: "Taux de conversion", chip: "bg-[rgba(6,214,160,.1)] text-success" },
    { icon: "fa-clock", value: String(confirmed.length), label: "Confirmés à convertir", chip: "bg-[rgba(240,165,0,.1)] text-gold" },
  ];

  return (
    <div className="-m-5 lg:-m-7 h-[calc(100vh-64px)] flex flex-col">
      <div className="px-5 lg:px-7 pt-5 lg:pt-7 flex-1 flex flex-col min-h-0">
        <StatsBar stats={stats} />
        <KanbanBoard
          opportunities={opps}
          loading={loading}
          onMove={moveOpp}
          onOpenOpp={setSelected}
          onAddCard={openAdd}
        />
      </div>

      {/* Détail lead */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.client}
        icon="fa-funnel-dollar"
        footer={
          <div className="flex gap-2">
            {selected && selected.stage === "confirmed" && !selected.converted && (
              <Button icon="fa-user-check" disabled={converting} onClick={handleConvert}>
                {converting ? "Conversion…" : "Convertir en client"}
              </Button>
            )}
            {selected?.converted && (
              <Badge tone="confirmed">Converti en client</Badge>
            )}
            <Button variant="secondary" onClick={() => setSelected(null)}>Fermer</Button>
          </div>
        }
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
              <Badge tone={selected.prob >= 70 ? "confirmed" : selected.prob >= 40 ? "pending" : "info"}>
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
            <div className="flex justify-between py-2 border-b border-sand">
              <span className="text-muted">Agent</span>
              <span className="font-semibold text-navy">{selected.agentName || "—"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-sand">
              <span className="text-muted">Contact</span>
              <span className="font-semibold text-navy">{selected.email ?? selected.phone ?? "—"}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted">Source</span>
              <span className="font-semibold text-navy">{selected.source ?? "—"}</span>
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
