import { useNavigate } from "react-router-dom";
import { Panel } from "../../../components/ui/Card";
import { ALERTS } from "../data";

export function AlertsPanel() {
  const navigate = useNavigate();
  return (
    <Panel
      title="Alertes du jour"
      icon="fa-bell"
      iconColor="text-danger"
      actionLabel="Voir tout"
      className="border-[1.5px] rounded-panel"
      bodyClassName="px-0 py-0"
      flush
    >
      <div className="py-3.5">
        {ALERTS.map((a) => (
          <button
            key={a.message}
            type="button"
            onClick={() => navigate(a.to)}
            className="w-full flex items-center gap-3 px-5 py-3 hover:bg-sand transition-colors cursor-pointer bg-transparent border-none text-left"
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[13px] flex-shrink-0 ${a.tone}`}>
              <i className={`fas ${a.icon}`} />
            </div>
            <div className="flex-1 text-[13px] text-navy font-medium">{a.message}</div>
            <div
              className="text-[12px] font-semibold whitespace-nowrap flex items-center gap-1"
              style={{ color: a.tone.includes("danger") ? "#EF4444" : a.tone.includes("gold") ? "#B45309" : "#0284C7" }}
            >
              {a.action} <i className="fas fa-arrow-right text-[10px]" />
            </div>
          </button>
        ))}
      </div>
    </Panel>
  );
}
