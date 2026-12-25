import { useNavigate } from "react-router-dom";
import { KpiCard } from "../../../components/ui/KpiCard";
import { KPIS, type KpiDatum } from "../data";

function KpiItem({ kpi }: { kpi: KpiDatum }) {
  const navigate = useNavigate();
  return (
    <KpiCard
      label={kpi.label}
      icon={kpi.icon}
      tone={kpi.tone}
      trend={kpi.trend}
      spark={kpi.spark}
      onClick={kpi.to ? () => navigate(kpi.to!) : undefined}
      footer={
        kpi.footer ? (
          <div className="text-[11.5px] text-danger font-semibold mt-2">{kpi.footer}</div>
        ) : undefined
      }
      value={
        <>
          {kpi.value}
          {kpi.unit && <span className="text-sm font-medium font-sans"> {kpi.unit}</span>}
        </>
      }
    />
  );
}

export function KpiGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      {KPIS.map((kpi) => (
        <KpiItem key={kpi.label} kpi={kpi} />
      ))}
    </div>
  );
}
