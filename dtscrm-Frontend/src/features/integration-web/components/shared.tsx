import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { Toggle } from "../../../components/ui/Toggle";

export function ChStats({ stats }: { stats: { val: string; lbl: string; trend?: string; up?: boolean }[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
      {stats.map((s) => (
        <div key={s.lbl} className="bg-white border border-border rounded-xl p-4 text-center">
          <div className="font-display text-[24px] font-bold text-navy">{s.val}</div>
          <div className="text-[11.5px] text-muted mt-1">{s.lbl}</div>
          {s.trend && (
            <div className={cn("text-[11px] font-semibold mt-1", s.up === false ? "text-danger" : "text-success")}>{s.trend}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export function SettingRow({ label, sub, right }: { label: string; sub?: ReactNode; right: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 border-b border-sand last:border-0">
      <div className="min-w-0">
        <div className="text-[13.5px] font-semibold text-navy">{label}</div>
        {sub && <div className="text-[12px] text-muted mt-0.5">{sub}</div>}
      </div>
      <div className="shrink-0">{right}</div>
    </div>
  );
}

export function ToggleRow({ label, sub, defaultChecked }: { label: string; sub?: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked ?? false);
  return <SettingRow label={label} sub={sub} right={<Toggle checked={checked} onChange={setChecked} />} />;
}

export function ConnectedBadge({ connected = true }: { connected?: boolean }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold",
      connected ? "bg-success/10 text-success-dark" : "bg-danger/10 text-danger",
    )}>
      <i className="fas fa-circle" style={{ fontSize: 7 }} /> {connected ? "Connecté" : "Déconnecté"}
    </span>
  );
}

export function CodeBox({ code, dark = true }: { code: string; dark?: boolean }) {
  return (
    <div className={cn("relative rounded-lg p-4 font-mono text-[12px] leading-relaxed overflow-x-auto", dark ? "bg-[#0F1B2D] text-[#90E0EF]" : "bg-sand text-navy")}>
      <button className="absolute top-2.5 right-2.5 bg-white/10 hover:bg-white/20 text-white text-[11px] px-2.5 py-1 rounded-md transition-colors">
        Copier
      </button>
      <pre className="whitespace-pre-wrap">{code}</pre>
    </div>
  );
}

export function CampMini({ c, icon, iconBg, iconColor }: { c: { name: string; budget?: string; leads?: number; clics?: number | string; conv?: number | string; statut: string; date?: string; sent?: number; ouverture?: string }; icon: string; iconBg: string; iconColor: string }) {
  const sub = c.budget
    ? `${c.budget} · ${c.leads ?? 0} leads`
    : c.date
      ? `${c.date} · ${c.sent && c.sent > 0 ? `${c.sent.toLocaleString("fr-TN")} envois · ${c.ouverture} ouv.` : "Planifié"}`
      : `${c.clics ?? 0} clics · ${c.conv ?? 0} conv.`;
  return (
    <div className="flex items-center gap-3 py-3 border-b border-sand last:border-0">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-[14px] shrink-0" style={{ background: iconBg, color: iconColor }}>
        <i className={cn("fas", icon)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold text-navy truncate">{c.name}</div>
        <div className="text-[11.5px] text-muted">{sub}</div>
      </div>
      <span className={cn("text-[10.5px] font-bold px-2.5 py-1 rounded-full", c.statut === "Active" || c.statut === "Envoyé" ? "bg-success/10 text-success-dark" : "bg-gold/15 text-gold-dark")}>
        {c.statut}
      </span>
    </div>
  );
}
