import { useState } from "react";
import { Link } from "react-router-dom";
import { Panel } from "../../../components/ui/Card";
import { TASKS, AGENTS } from "../data";
import { cn } from "../../../lib/utils";

const MEDALS = ["🥇", "🥈", "🥉", "4️⃣"];

export function TasksPanel() {
  const [tasks, setTasks] = useState(TASKS);
  const done = tasks.filter((t) => t.done).length;

  const toggle = (index: number) =>
    setTasks((prev) => prev.map((t, i) => (i === index ? { ...t, done: !t.done } : t)));

  return (
    <Panel
      title="Tâches du jour"
      icon="fa-clipboard-check"
      iconColor="text-teal"
      large
      action={
        <span className="text-[12.5px] text-teal font-semibold">
          {done}/{tasks.length} faites
        </span>
      }
      bodyClassName="p-0"
      flush
    >
      <div>
        {tasks.map((t, i) => (
          <div key={t.text} className="flex items-center gap-2.5 px-5 py-2.5 border-b border-line last:border-0">
            <button
              type="button"
              onClick={() => toggle(i)}
              className={cn(
                "w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center text-[9px] transition-all cursor-pointer flex-shrink-0",
                t.done ? "bg-success border-success text-white" : "border-line bg-white text-transparent",
              )}
              aria-label={t.done ? "Marquer à faire" : "Marquer fait"}
            >
              <i className="fas fa-check" />
            </button>
            <span className={cn("text-[13px] font-medium text-navy flex-1", t.done && "line-through text-muted")}>
              {t.text}
            </span>
            <span
              className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: `${t.tagColor}14`, color: t.tagColor }}
            >
              {t.tag}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function TopAgentsPanel() {
  const maxSales = Math.max(...AGENTS.map((a) => a.sales));
  return (
    <Panel
      title="Top agents — Juin"
      icon="fa-trophy"
      iconColor="text-gold"
      large
      action={
        <Link to="/rh" className="text-[12.5px] text-teal font-semibold hover:text-navy flex items-center gap-1">
          Voir RH <i className="fas fa-arrow-right text-[10px]" />
        </Link>
      }
      bodyClassName="p-0"
      flush
    >
      <div>
        {AGENTS.map((a, i) => {
          const pct = Math.round((a.sales / a.objective) * 100);
          return (
            <div key={a.name} className="flex items-center gap-3 px-5 py-3 border-b border-line last:border-0">
              <span className="text-base w-6 text-center flex-shrink-0">{MEDALS[i]}</span>
              <div
                className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-xs flex-shrink-0"
                style={{ background: a.color }}
              >
                {a.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-navy text-[13px] truncate">{a.name}</span>
                  <span className="font-bold text-teal text-[13px]">{a.sales}K TND</span>
                </div>
                <div className="h-1.5 bg-sand rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(a.sales / maxSales) * 100}%`, background: a.color }}
                  />
                </div>
              </div>
              <span
                className={cn(
                  "text-[11px] font-bold flex-shrink-0",
                  pct >= 100 ? "text-success" : "text-gold",
                )}
              >
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
