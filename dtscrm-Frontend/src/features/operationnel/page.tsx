import { useEffect, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Avatar } from "../../components/ui/Avatar";
import { ALERTS, CHECKLIST, FLIGHTS, OPS_KPIS, PAX } from "./data";
import type { Flight } from "./types";
import { cn } from "../../lib/utils";
import { statusTone } from "../../lib/status";

const FLIGHT_META: Record<Flight["statut"], { label: string; cls: string }> = {
  ontime: { label: "✓ À l'heure", cls: "bg-success/10 text-success-dark" },
  delayed: { label: "⏱ Retard", cls: "bg-gold/15 text-gold-dark" },
  boarding: { label: "✈ Embarquement", cls: "bg-teal/10 text-teal-dark" },
  cancelled: { label: "✗ Annulé", cls: "bg-danger/10 text-danger" },
};

const CARD_CLS: Record<Flight["statut"], string> = {
  ontime: "border-success/40 bg-success/5",
  delayed: "border-gold/50 bg-gold/5",
  boarding: "border-teal/40 bg-teal/5",
  cancelled: "border-danger/40 bg-danger/5",
};

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function OperationnelPage() {
  const clock = useClock();
  const [done, setDone] = useState<Set<number>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  useTopbarActions(
    <Button variant="secondary" size="sm" onClick={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1500); }}>
      <i className={cn("fas fa-sync", refreshing && "fa-spin")} /> {refreshing ? "Actualisation…" : "Actualiser"}
    </Button>,
  );

  const toggle = (i: number) =>
    setDone((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i); else n.add(i);
      return n;
    });

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <div className="font-display text-[22px] font-bold text-navy tabular-nums">{clock}</div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {OPS_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <h3 className="font-display text-[15px] font-bold text-navy mb-3">
            <i className="fas fa-plane text-teal mr-1.5" /> Vols du jour — 16 juin 2025
          </h3>
          <div className="space-y-2.5">
            {FLIGHTS.map((f) => {
              const m = FLIGHT_META[f.statut];
              return (
                <div key={f.num} className={cn("bg-white border-[1.5px] rounded-xl p-4 transition-colors", CARD_CLS[f.statut])}>
                  <div className="flex justify-between items-center mb-2.5">
                    <span className="text-[12px] font-bold text-muted font-mono bg-sand px-2 py-0.5 rounded-md">{f.num}</span>
                    <span className={cn("text-[11px] font-bold px-2.5 py-1 rounded-full", m.cls)}>
                      {m.label}{f.retard ? ` ${f.retard}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[14px] font-bold text-navy">{f.from}</span>
                    <span className="text-muted text-[12px]">──✈──▶</span>
                    <span className="text-[14px] font-bold text-navy">{f.to}</span>
                  </div>
                  <div className="text-[12px] text-muted mb-2"><i className="fas fa-clock mr-1" />{f.heure} · {f.compagnie}</div>
                  <div className="flex items-center gap-1.5 text-[12px] text-muted"><i className="fas fa-users" />{f.pax.join(" · ")}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="font-display text-[15px] font-bold text-navy mb-3">
            <i className="fas fa-bell text-danger mr-1.5" /> Alertes actives
          </h3>
          <div className="space-y-2">
            {ALERTS.map((a, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl border border-border bg-white">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${a.color}18`, color: a.color }}>
                  <i className={cn("fas", a.icon)} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-navy leading-snug">{a.msg}</div>
                  <div className="text-[11px] text-muted mt-0.5">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-panel border border-line">
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
          <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
            <i className="fas fa-clipboard-check text-teal text-sm" /> Checklist opérationnelle du jour
          </h3>
          <span className="text-[12.5px] font-bold text-teal">{done.size}/{CHECKLIST.length} complétées</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2">
          {[CHECKLIST.slice(0, 7), CHECKLIST.slice(7)].map((col, ci) => (
            <div key={ci} className={cn("py-2", ci === 0 && "md:border-r md:border-line")}>
              {col.map((task) => {
                const idx = ci === 0 ? CHECKLIST.indexOf(task) : CHECKLIST.indexOf(task);
                const isDone = done.has(idx);
                return (
                  <button key={idx} onClick={() => toggle(idx)} className="w-full flex items-center gap-3 px-5 py-2.5 text-left hover:bg-sand/50 transition-colors">
                    <span className={cn(
                      "w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors",
                      isDone ? "bg-teal border-teal text-white" : "border-border",
                    )}>
                      {isDone && <i className="fas fa-check text-[10px]" />}
                    </span>
                    <span className={cn("text-[13px]", isDone ? "text-muted line-through" : "text-navy")}>{task}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-panel border border-line">
        <div className="px-5 py-3.5 border-b border-line">
          <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
            <i className="fas fa-users text-teal text-sm" /> Passagers en départ aujourd'hui
          </h3>
        </div>
        <div className="px-5 py-1.5">
          {PAX.map((p) => (
            <div key={p.nom} className="flex items-center gap-3 py-3 border-b border-line/60 last:border-0">
              <Avatar name={p.nom} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-navy text-[13.5px]">{p.nom}</div>
                <div className="text-[12px] text-muted"><i className="fas fa-plane text-teal mr-1 text-[10px]" />{p.vol}</div>
              </div>
              <span className="text-[12.5px] text-muted"><i className="fas fa-user mr-1" />{p.pax}</span>
              <Badge tone={statusTone(p.statut)} dot>{p.statut}</Badge>
              <Button variant="secondary" size="sm"><i className="fab fa-whatsapp text-[#25D366]" /> Notifier</Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
