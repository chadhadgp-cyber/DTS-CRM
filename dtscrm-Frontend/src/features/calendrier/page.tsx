import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Field, FormGrid, Input, Select } from "../../components/ui/Input";
import { EVENT_COLORS, EVENT_TYPE_LABELS, EVENTS, type EventType } from "./data";
import { cn } from "../../lib/utils";

const KPIS = [
  { label: "Événements ce mois", value: "34", icon: "fa-calendar-day", tone: "blue" as const },
  { label: "Départs planifiés", value: "18", icon: "fa-plane-departure", tone: "teal" as const },
  { label: "RDV clients", value: "12", icon: "fa-handshake", tone: "gold" as const },
  { label: "Échéances devis", value: "4", icon: "fa-file-invoice", tone: "rose" as const },
];

const DOW = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const TODAY = { d: 16, m: 5, y: 2025 }; // 16 juin 2025

export default function CalendrierPage() {
  const [cur, setCur] = useState({ y: 2025, m: 5 });
  const [open, setOpen] = useState(false);

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setOpen(true)}><i className="fas fa-plus" /> Événement</Button>,
  );

  const cells = useMemo(() => {
    const first = new Date(cur.y, cur.m, 1);
    let offset = first.getDay() - 1;
    if (offset < 0) offset = 6;
    const daysInMonth = new Date(cur.y, cur.m + 1, 0).getDate();
    const daysPrev = new Date(cur.y, cur.m, 0).getDate();
    const out: { day: number; other: boolean }[] = [];
    for (let i = 0; i < offset; i++) out.push({ day: daysPrev - offset + i + 1, other: true });
    for (let d = 1; d <= daysInMonth; d++) out.push({ day: d, other: false });
    const rem = (7 - (offset + daysInMonth) % 7) % 7;
    for (let i = 1; i <= rem; i++) out.push({ day: i, other: true });
    return out;
  }, [cur]);

  const monthEvents = (day: number) => EVENTS.filter((e) => e.day === day && cur.m === 5);
  const upcoming = EVENTS.filter((e) => e.day >= 16).sort((a, b) => a.day - b.day).slice(0, 6);

  const nav = (delta: number) =>
    setCur((c) => {
      const d = new Date(c.y, c.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-5">
        <div className="bg-white rounded-panel border border-line overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-line">
            <div className="flex items-center gap-3">
              <button onClick={() => nav(-1)} className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center text-muted hover:border-teal hover:text-teal transition-colors">
                <i className="fas fa-chevron-left text-[11px]" />
              </button>
              <span className="font-display text-[16px] font-bold text-navy capitalize">
                {MONTHS[cur.m]} {cur.y}
              </span>
              <button onClick={() => nav(1)} className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center text-muted hover:border-teal hover:text-teal transition-colors">
                <i className="fas fa-chevron-right text-[11px]" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-px bg-border border border-border">
            {DOW.map((d) => (
              <div key={d} className="bg-sand py-2 text-center text-[10.5px] font-bold uppercase text-muted">{d}</div>
            ))}
            {cells.map((c, i) => {
              const isToday = !c.other && c.day === TODAY.d && cur.m === TODAY.m && cur.y === TODAY.y;
              const evs = c.other ? [] : monthEvents(c.day);
              return (
                <div key={i} className={cn("bg-white min-h-[90px] p-1.5 relative", c.other && "bg-sand/60 opacity-50", isToday && "bg-teal/5")}>
                  <div className={cn("text-[12px] font-semibold", isToday ? "text-teal font-bold" : "text-muted")}>{c.day}</div>
                  {evs.map((e) => (
                    <div key={e.label} className="text-[10px] px-1.5 py-0.5 rounded mt-1 text-white font-semibold truncate cursor-pointer" style={{ background: EVENT_COLORS[e.type] }} title={e.label}>
                      {e.label}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-4 px-5 py-3.5 border-t border-line">
            {(Object.keys(EVENT_COLORS) as EventType[]).map((t) => (
              <div key={t} className="flex items-center gap-1.5 text-[11.5px] text-muted">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: EVENT_COLORS[t] }} />
                {EVENT_TYPE_LABELS[t]}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-panel border border-line h-fit">
          <div className="px-5 py-3.5 border-b border-line">
            <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
              <i className="fas fa-bell text-teal text-sm" /> À venir
            </h3>
          </div>
          <div className="px-5 py-1.5">
            {upcoming.map((e) => (
              <div key={e.label} className="flex gap-2.5 py-2.5 border-b border-line/60 last:border-0">
                <div className="w-10 h-10 rounded-lg bg-sand flex flex-col items-center justify-center shrink-0">
                  <div className="text-[14px] font-bold text-navy leading-none">{e.day}</div>
                  <div className="text-[9px] text-muted uppercase">Juin</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-navy truncate">{e.label}</div>
                  <div className="text-[11px] font-medium" style={{ color: EVENT_COLORS[e.type] }}>{EVENT_TYPE_LABELS[e.type]}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nouvel événement" size="md"
        footer={<div className="flex justify-end gap-2 w-full"><Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button><Button variant="primary" onClick={() => setOpen(false)}><i className="fas fa-save" /> Créer</Button></div>}
      >
        <FormGrid>
          <Field label="Titre *" required full><Input placeholder="RDV client, départ vol…" /></Field>
          <Field label="Type">
            <Select><option>Départ</option><option>Retour</option><option>RDV client</option><option>Échéance devis</option></Select>
          </Field>
          <Field label="Date"><Input type="date" /></Field>
          <Field label="Client associé" full><Input placeholder="Sélectionner un client" /></Field>
        </FormGrid>
      </Modal>
    </div>
  );
}
