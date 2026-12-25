import { useMemo, useState } from "react";
import { KpiCard } from "../../components/ui/KpiCard";
import { useTopbarActions } from "../../components/layout/topbarContext";
import { Button } from "../../components/ui/Button";
import { Avatar } from "../../components/ui/Avatar";
import { DaysBadge } from "./components/VisaTable";
import { PASSPORTS, VISA_DATA, VISA_FILTERS, VISA_KPIS, VISA_TIMELINE } from "./data";
import { VisaTable } from "./components/VisaTable";
import { AddVisaModal } from "./components/AddVisaModal";

export default function VisaPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  useTopbarActions(
    <Button variant="primary" size="sm" onClick={() => setOpen(true)}><i className="fas fa-plus" /> Nouvelle demande</Button>,
  );

  const list = useMemo(() => {
    const q = search.toLowerCase();
    let l = VISA_DATA.filter((v) => (v.client + v.dest + v.type).toLowerCase().includes(q));
    if (filter === "urgent") l = l.filter((v) => v.jours <= 7 && v.jours > 0);
    else if (filter === "attente") l = l.filter((v) => ["attente", "depot"].includes(v.statut));
    else if (filter === "accorde") l = l.filter((v) => v.statut === "accorde");
    else if (filter === "refuse") l = l.filter((v) => v.statut === "refuse");
    return l;
  }, [filter, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {VISA_KPIS.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} icon={k.icon} tone={k.tone}
            trend={k.badge ? { text: k.badge, direction: "down" as const } : undefined} />
        ))}
      </div>

      <div className="bg-white rounded-panel border border-line p-5">
        <div className="text-[13px] font-bold text-navy mb-3">Suivi pipeline des demandes</div>
        <div className="flex rounded-xl overflow-hidden border border-border">
          {VISA_TIMELINE.map((s, i) => (
            <button
              key={s.label}
              className={`flex-1 px-2 py-3 text-center text-[11.5px] font-semibold transition-colors border-r border-border last:border-r-0 ${
                s.active ? "bg-navy text-white" : "text-muted hover:bg-sand"
              }`}
            >
              <div className="mb-0.5">{["📋", "🔍", "📬", "⏳", "✅", "❌"][i]} {s.label}</div>
              <div className="text-[18px] font-bold">{s.count}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {VISA_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-colors border ${
              filter === f.key ? "bg-navy text-white border-navy" : "bg-white text-muted border-border hover:border-teal hover:text-teal"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Client, destination, type…"
        className="w-full max-w-xs px-3 py-2 text-[13px] border-[1.5px] border-border rounded-lg focus:outline-none focus:border-teal bg-white"
      />

      <VisaTable list={list} />

      <div className="bg-white rounded-panel border border-line">
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
          <h3 className="font-semibold text-navy text-[15px] flex items-center gap-2">
            <i className="fas fa-exclamation-circle text-gold text-sm" /> Passeports expirant bientôt
          </h3>
          <button className="text-[12.5px] font-semibold text-teal hover:underline">Envoyer rappels →</button>
        </div>
        <div className="px-5 py-1.5">
          {PASSPORTS.map((p) => (
            <div key={p.client} className="flex items-center gap-3 py-2.5 border-b border-sand last:border-0">
              <Avatar name={p.client} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-navy text-[13.5px]">{p.client}</div>
                <div className="text-[12px] text-muted">Expire le {p.expire}</div>
              </div>
              <DaysBadge jours={p.jours} />
              <Button variant="secondary" size="sm"><i className="fas fa-envelope" /> Rappel</Button>
            </div>
          ))}
        </div>
      </div>

      <AddVisaModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
