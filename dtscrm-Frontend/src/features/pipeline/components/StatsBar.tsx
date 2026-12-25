import { PIPELINE_STATS } from "../data";

export function StatsBar() {
  return (
    <div className="flex gap-3 py-4 mb-1 items-center flex-wrap">
      {PIPELINE_STATS.map((s) => (
        <div
          key={s.label}
          className="bg-white border border-line rounded-[10px] px-4 py-3 flex items-center gap-2.5 flex-1 min-w-[180px]"
        >
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-[15px] ${s.chip}`}>
            <i className={`fas ${s.icon}`} />
          </div>
          <div>
            <div className="text-lg font-bold text-navy leading-none">{s.value}</div>
            <div className="text-[11px] text-muted">{s.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
