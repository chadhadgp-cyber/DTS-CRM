import { WelcomeBanner } from "./components/WelcomeBanner";
import { KpiGrid } from "./components/KpiGrid";
import { AlertsPanel } from "./components/AlertsPanel";
import { CaChartPanel, PipelinePanel } from "./components/ChartsRow";
import { ActivityPanel, DestinationsPanel, QuickActionsPanel } from "./components/SidePanels";
import { TasksPanel, TopAgentsPanel } from "./components/BottomPanels";

export default function DashboardPage() {
  return (
    <>
      <WelcomeBanner />
      <KpiGrid />
      <AlertsPanel />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-5">
        <CaChartPanel />
        <PipelinePanel />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-5">
        <ActivityPanel />
        <div className="flex flex-col gap-5">
          <DestinationsPanel />
          <QuickActionsPanel />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <TasksPanel />
        <TopAgentsPanel />
      </div>
    </>
  );
}
