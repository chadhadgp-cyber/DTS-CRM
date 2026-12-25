import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export type KpiTone = "blue" | "gold" | "teal" | "rose" | "purple" | "green";

const topBar: Record<KpiTone, string> = {
  blue: "linear-gradient(90deg,#0F2B4C,#00B4D8)",
  gold: "linear-gradient(90deg,#F0A500,#FFD166)",
  teal: "linear-gradient(90deg,#00B4D8,#06D6A0)",
  rose: "linear-gradient(90deg,#F72585,#EC4899)",
  purple: "linear-gradient(90deg,#7C3AED,#A855F7)",
  green: "linear-gradient(90deg,#059669,#06D6A0)",
};

const iconChip: Record<KpiTone, string> = {
  blue: "bg-[rgba(15,43,76,.08)] text-navy",
  gold: "bg-[rgba(240,165,0,.1)] text-gold-dark",
  teal: "bg-[rgba(0,180,216,.1)] text-teal-dark",
  rose: "bg-[rgba(247,37,133,.08)] text-rose-dark",
  purple: "bg-[rgba(124,58,237,.08)] text-violet",
  green: "bg-[rgba(5,150,105,.08)] text-success-dark",
};

const sparkColor: Record<KpiTone, string> = {
  blue: "#0F2B4C",
  gold: "#F0A500",
  teal: "#00B4D8",
  rose: "#F72585",
  purple: "#7C3AED",
  green: "#059669",
};

export interface KpiTrend {
  text: string;
  direction: "up" | "down" | "flat";
}

interface KpiCardProps {
  label: string;
  value: ReactNode;
  icon: string;
  tone?: KpiTone;
  trend?: KpiTrend;
  spark?: number[];
  footer?: ReactNode;
  onClick?: () => void;
}

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values);
  return (
    <div className="h-9 flex items-end gap-[3px]">
      {values.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-[3px] min-h-[4px] transition-opacity"
          style={{
            height: `${Math.max(4, (v / max) * 100)}%`,
            background: i === values.length - 1 ? `${color}cc` : `${color}44`,
          }}
        />
      ))}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  icon,
  tone = "blue",
  trend,
  spark,
  footer,
  onClick,
}: KpiCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white rounded-panel border-[1.5px] border-line p-5 relative overflow-hidden",
        "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated hover:border-transparent",
        onClick && "cursor-pointer",
      )}
    >
      <div
        className="absolute top-0 left-0 right-0 h-[3px] rounded-t-panel"
        style={{ background: topBar[tone] }}
      />
      <div className="flex items-center justify-between mb-3.5">
        <div className={cn("w-[42px] h-[42px] rounded-xl flex items-center justify-center text-[17px]", iconChip[tone])}>
          <i className={cn("fas", icon)} />
        </div>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-[3px] px-2 py-[3px] rounded-full text-[11.5px] font-bold",
              trend.direction === "up" && "bg-[rgba(6,214,160,.12)] text-success-dark",
              trend.direction === "down" && "bg-[rgba(239,68,68,.08)] text-danger-dark",
              trend.direction === "flat" && "bg-[rgba(107,124,147,.08)] text-muted",
            )}
          >
            {trend.direction === "up" && <i className="fas fa-arrow-up text-[9px]" />}
            {trend.direction === "down" && <i className="fas fa-arrow-down text-[9px]" />}
            {trend.text}
          </span>
        )}
      </div>
      <div className="font-display text-[28px] font-bold text-navy leading-none mb-1">
        {value}
      </div>
      <div className="text-[12.5px] text-muted mb-3">{label}</div>
      {spark && <Sparkline values={spark} color={sparkColor[tone]} />}
      {footer}
    </div>
  );
}
