import { useState } from "react";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { cn } from "../../lib/utils";
import { TABS } from "./data";
import { AddAgentModal, AgentsTab, CommissionsTab, CongesTab, ObjectifsTab, PerfTab } from "./components/tabs";

export default function RhPage() {
  const [tab, setTab] = useState("agents");
  const [modalOpen, setModalOpen] = useState(false);
  useTopbarActions(<Button size="md" icon="fa-plus" onClick={() => setModalOpen(true)}>Nouvel agent</Button>);

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-0 border-b-2 border-line px-6 bg-white overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={cn("flex items-center gap-[7px] px-4 py-[13px] text-[13px] font-semibold whitespace-nowrap border-b-[3px] -mb-0.5 transition-all",
              tab === t.id ? "text-navy border-navy" : "text-muted border-transparent hover:text-navy")}>
            <i className={cn("fas", t.icon)} /> {t.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {tab === "agents" && <AgentsTab />}
        {tab === "objectifs" && <ObjectifsTab />}
        {tab === "commissions" && <CommissionsTab />}
        {tab === "conges" && <CongesTab />}
        {tab === "perf" && <PerfTab />}
      </div>
      <AddAgentModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
