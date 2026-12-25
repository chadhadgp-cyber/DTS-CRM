import { Link } from "react-router-dom";
import { Panel } from "../../../components/ui/Card";
import { ACTIVITY, DESTINATIONS, QUICK_ACTIONS } from "../data";

export function ActivityPanel() {
  return (
    <Panel
      title="Activité récente"
      icon="fa-history"
      iconColor="text-teal"
      large
      actionLabel="Voir tout"
      bodyClassName="p-0"
      flush
    >
      <div>
        {ACTIVITY.map((a) => (
          <div key={a.html} className="flex gap-3 px-5 py-3 border-b border-line last:border-0 hover:bg-sand transition-colors">
            <div
              className="w-9 h-9 rounded-[10px] flex items-center justify-center text-sm flex-shrink-0"
              style={{ background: a.bg, color: a.color }}
            >
              <i className={`fas ${a.icon}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div
                className="text-[13px] text-navy font-medium leading-snug"
                dangerouslySetInnerHTML={{ __html: a.html }}
              />
              <div className="text-[11.5px] text-muted mt-0.5">{a.time}</div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function DestinationsPanel() {
  return (
    <Panel
      title="Top destinations"
      icon="fa-globe-africa"
      iconColor="text-gold"
      large
      action={
        <Link to="/destinations" className="text-[12.5px] text-teal font-semibold hover:text-navy flex items-center gap-1">
          Tout voir <i className="fas fa-arrow-right text-[10px]" />
        </Link>
      }
      bodyClassName="p-0"
      flush
    >
      <div>
        {DESTINATIONS.map((d, i) => (
          <div key={d.name} className="flex items-center gap-3 px-5 py-[11px] border-b border-line last:border-0">
            <div className="text-[11px] font-bold text-muted w-4">{i + 1}</div>
            <div className="text-2xl w-9 text-center flex-shrink-0">{d.flag}</div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <span className="text-[13px] font-semibold text-navy">{d.name}</span>
                <span className="text-xs text-muted">{d.reservations} rés.</span>
              </div>
              <div className="h-1.5 bg-sand rounded-full mt-1 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${d.pct}%`, background: d.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function QuickActionsPanel() {
  return (
    <Panel title="Actions rapides" icon="fa-bolt" iconColor="text-gold" large bodyClassName="p-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {QUICK_ACTIONS.map((qa) => (
          <Link
            key={qa.to + qa.label}
            to={qa.to}
            className="flex flex-col items-center gap-2 p-3.5 rounded-xl border-[1.5px] border-line bg-white hover:border-teal hover:bg-[rgba(0,180,216,.04)] hover:-translate-y-px transition-all"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base ${qa.chip}`}>
              <i className={`fas ${qa.icon}`} />
            </div>
            <span className="text-[11.5px] font-semibold text-navy text-center">{qa.label}</span>
          </Link>
        ))}
      </div>
    </Panel>
  );
}
