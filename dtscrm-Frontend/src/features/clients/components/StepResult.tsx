import type { ImportResult } from "../api";

const LOG_STYLE = {
  ok: { icon: "fa-check-circle", cls: "text-success-dark" },
  warn: { icon: "fa-exclamation-triangle", cls: "text-gold-dark" },
  err: { icon: "fa-times-circle", cls: "text-danger" },
} as const;

interface StepResultProps {
  running: boolean;
  result: ImportResult | null;
}

export function StepResult({ running, result }: StepResultProps) {
  if (running || !result) {
    return (
      <div className="p-6">
        <div className="text-center py-5">
          <div className="text-3xl mb-2.5">⏳</div>
          <div className="text-[15px] font-semibold text-navy mb-1.5">Import en cours…</div>
          <div className="text-[13px] text-muted">Lecture du fichier, vérification des doublons et insertion…</div>
        </div>
      </div>
    );
  }

  const logs: { type: keyof typeof LOG_STYLE; message: string }[] = [
    ...result.errors.map((e) => ({ type: "err" as const, message: e })),
  ];
  if (result.skipped > 0) {
    logs.push({ type: "warn", message: `${result.skipped} ligne(s) ignorée(s) (doublons ou données manquantes)` });
  }
  logs.unshift({ type: "ok", message: `${result.created} client(s) importé(s) avec succès` });

  return (
    <div className="p-6">
      <div className="text-center pt-4 pb-6">
        <div className="text-5xl mb-2.5">✅</div>
        <div className="text-[17px] font-bold text-navy mb-1">Import terminé</div>
        <div className="text-[13px] text-muted">
          {result.created} clients importés, {result.skipped} ignorés
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2.5 mb-5">
        {[
          { value: String(result.created), label: "Importés", cls: "bg-[rgba(6,214,160,.08)] text-success" },
          { value: String(result.skipped), label: "Ignorés", cls: "bg-[rgba(240,165,0,.08)] text-gold-dark" },
          { value: String(result.errors.length), label: "Erreurs", cls: "bg-[rgba(239,68,68,.08)] text-danger" },
        ].map((s) => (
          <div key={s.label} className={`text-center p-3.5 rounded-[10px] ${s.cls.split(" ")[0]}`}>
            <div className={`text-2xl font-bold ${s.cls.split(" ")[1]}`}>{s.value}</div>
            <div className="text-[11.5px] text-muted">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="max-h-[180px] overflow-y-auto">
        {logs.map((l, i) => (
          <div key={i} className="flex items-center gap-2.5 py-2 border-b border-sand last:border-0 text-[12.5px]">
            <i className={`fas ${LOG_STYLE[l.type].icon} ${LOG_STYLE[l.type].cls}`} />
            <span>{l.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
