import { RESULT_LOGS } from "./importData";

const LOG_STYLE = {
  ok: { icon: "fa-check-circle", cls: "text-success-dark" },
  warn: { icon: "fa-exclamation-triangle", cls: "text-gold-dark" },
  err: { icon: "fa-times-circle", cls: "text-danger" },
} as const;

export function StepResult({ done, progress }: { done: boolean; progress: number }) {
  if (!done) {
    return (
      <div className="p-6">
        <div className="text-center py-5">
          <div className="text-3xl mb-2.5">⏳</div>
          <div className="text-[15px] font-semibold text-navy mb-1.5">Import en cours…</div>
          <div className="text-[13px] text-muted mb-4">Traitement des données…</div>
          <div className="h-2 bg-sand rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal to-navy transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="text-center pt-4 pb-6">
        <div className="text-5xl mb-2.5">✅</div>
        <div className="text-[17px] font-bold text-navy mb-1">Import terminé avec succès</div>
        <div className="text-[13px] text-muted">186 clients importés dans DTS CRM</div>
      </div>
      <div className="grid grid-cols-3 gap-2.5 mb-5">
        {[
          { value: "186", label: "Importés", cls: "bg-[rgba(6,214,160,.08)] text-success" },
          { value: "12", label: "Doublons ignorés", cls: "bg-[rgba(240,165,0,.08)] text-gold-dark" },
          { value: "3", label: "Erreurs", cls: "bg-[rgba(239,68,68,.08)] text-danger" },
        ].map((s) => (
          <div key={s.label} className={`text-center p-3.5 rounded-[10px] ${s.cls.split(" ")[0]}`}>
            <div className={`text-2xl font-bold ${s.cls.split(" ")[1]}`}>{s.value}</div>
            <div className="text-[11.5px] text-muted">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="max-h-[180px] overflow-y-auto">
        {RESULT_LOGS.map((l, i) => (
          <div key={i} className="flex items-center gap-2.5 py-2 border-b border-sand last:border-0 text-[12.5px]">
            <i className={`fas ${LOG_STYLE[l.type].icon} ${LOG_STYLE[l.type].cls}`} />
            <span>{l.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
