import { Panel } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { KpiCard } from "../../components/ui/KpiCard";
import { Select } from "../../components/ui/Input";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useToast } from "../../components/ui/Toast";
import { cn } from "../../lib/utils";
import { AGENTS_TOP, DESTS, FUNNEL, KPIS, REV } from "./data";

const MEDAL = ["bg-gold text-navy", "bg-[#C0C0C0] text-white", "bg-[#CD7F32] text-white"];

export default function AnalytiquePage() {
  const toast = useToast();
  return (
    <>
      <div className="flex items-center gap-2 mb-5">
        <Select className="!w-40 !py-1.5 text-[13px]"><option>2025</option><option>2024</option></Select>
        <Button variant="secondary" size="sm" icon="fa-download" onClick={() => toast.info("Export du rapport en cours…")}>Exporter rapport</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-5">
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-chart-bar text-teal" /> Évolution du CA (12 derniers mois)</span>} className="xl:col-span-2">
          <div className="p-6 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REV} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#6B7C93" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6B7C93" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => [`${v}K TND`, "CA"]} />
                <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                  {REV.map((_, i) => (
                    <Cell key={i} fill={i === REV.length - 1 ? "#F0A500" : "#00B4D8"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-chart-pie text-teal" /> Répartition par destination</span>}>
          <div className="flex items-center gap-5 p-5">
            <div className="w-[130px] h-[130px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={DESTS} dataKey="pct" innerRadius={45} outerRadius={60} paddingAngle={2} strokeWidth={0}>
                    {DESTS.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v}%`, ""]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2.5">
              {DESTS.map((d) => (
                <div key={d.name} className="flex items-center justify-between gap-6 text-[13px]">
                  <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />{d.name}</span>
                  <b>{d.pct}%</b>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-trophy text-teal" /> Performance des agents</span>} flush>
          <div className="px-5 py-1.5">
            {AGENTS_TOP.map((a, i) => (
              <div key={a.nom} className="flex items-center gap-3 py-3 border-b border-line last:border-0">
                <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold", i < 3 ? MEDAL[i] : "bg-sand text-muted")}>{i + 1}</div>
                <div className="w-8 h-8 rounded-full text-white flex items-center justify-center text-[12px] font-bold" style={{ background: a.grad }}>{a.init}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-navy">{a.nom}</div>
                  <div className="h-1.5 bg-sand rounded-full mt-1 overflow-hidden">
                    <div className="h-full rounded-full bg-teal" style={{ width: `${a.pct}%` }} />
                  </div>
                </div>
                <div className="text-[13px] font-bold text-navy">{a.ca}</div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-filter text-teal" /> Funnel de conversion</span>}>
          <div className="p-5 flex flex-col gap-2.5">
            {FUNNEL.map((f) => (
              <div key={f.label} className="text-white px-4 py-3 rounded-lg flex justify-between items-center transition-all" style={{ width: f.width, background: f.gradient }}>
                <span>{f.label}</span><b>{f.value}</b>
              </div>
            ))}
            <div className="mt-4 text-center text-[12.5px] text-muted">
              Taux de conversion global : <b className="text-success">33.8%</b>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
