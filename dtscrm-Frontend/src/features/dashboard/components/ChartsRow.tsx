import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel } from "../../../components/ui/Card";
import { CA_DATA, PIPELINE } from "../data";

export function CaChartPanel() {
  return (
    <Panel
      title="Chiffre d'affaires mensuel"
      icon="fa-chart-bar"
      iconColor="text-teal"
      large
      action={
        <div className="flex gap-3 items-center">
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <span className="w-2.5 h-2.5 rounded-sm bg-navy inline-block" /> Recettes
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <span className="w-2.5 h-2.5 rounded-sm bg-navy/20 inline-block" /> Dépenses
          </span>
        </div>
      }
      bodyClassName="pt-4"
      flush={false}
    >
      <div className="flex items-end justify-between mb-1 px-1">
        <div>
          <span className="font-display text-[22px] font-bold text-navy">184K TND</span>
          <span className="text-xs text-success font-semibold ml-2">↑ +22%</span>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted">vs objectif</div>
          <div className="text-[13px] font-bold text-teal">200K TND</div>
        </div>
      </div>
      <div className="h-[220px] -mx-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={CA_DATA} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barGap={3}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7C93" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#6B7C93" }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: "rgba(248,246,240,.6)" }}
              contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }}
              formatter={(value, name) => [`${value}K TND`, name === "recettes" ? "Recettes" : "Dépenses"]}
            />
            <Bar dataKey="depenses" fill="#0F2B4C" fillOpacity={0.2} radius={[4, 4, 0, 0]} maxBarSize={26} />
            <Bar dataKey="recettes" fill="#0F2B4C" radius={[4, 4, 0, 0]} maxBarSize={26} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

export function PipelinePanel() {
  const navigate = useNavigate();
  return (
    <Panel
      title="Pipeline des ventes"
      icon="fa-funnel-dollar"
      iconColor="text-gold"
      large
      action={
        <Link to="/pipeline" className="text-[12.5px] text-teal font-semibold hover:text-navy flex items-center gap-1">
          Voir tout <i className="fas fa-arrow-right text-[10px]" />
        </Link>
      }
      bodyClassName="pt-4"
    >
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {PIPELINE.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => navigate("/pipeline")}
            className="flex-1 min-w-[100px] bg-sand rounded-xl p-3 text-center cursor-pointer border-[1.5px] border-transparent hover:border-teal hover:bg-[rgba(0,180,216,.04)] transition-all"
          >
            <div className="w-2 h-2 rounded-full mx-auto mb-2" style={{ background: p.color }} />
            <div className="text-[11px] font-bold uppercase tracking-[0.6px] text-muted mb-1.5">{p.label}</div>
            <div className="font-display text-[26px] font-bold leading-none" style={{ color: p.color }}>
              {p.count}
            </div>
            <div className="text-xs text-muted mt-1">{p.value}</div>
          </button>
        ))}
      </div>
      <div className="bg-sand rounded-[10px] px-4 py-3 mt-2 flex justify-between items-center">
        <div>
          <div className="text-[11px] text-muted font-semibold uppercase tracking-[0.5px]">Valeur totale pipeline</div>
          <div className="font-display text-xl font-bold text-navy">624K TND</div>
        </div>
        <div className="text-xs text-success font-semibold">↑ Taux conv. 34%</div>
      </div>
    </Panel>
  );
}
