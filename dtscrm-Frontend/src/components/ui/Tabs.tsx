import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface TabItem {
  key: string;
  label: string;
  icon?: string;
  count?: number;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (key: string) => void;
  variant?: "line" | "pills";
  className?: string;
}

export function Tabs({ items, value, onChange, variant = "line", className }: TabsProps) {
  if (variant === "pills") {
    return (
      <div className={cn("flex flex-wrap gap-2", className)}>
        {items.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={cn(
              "px-4 py-2 rounded-full text-[13px] font-semibold border transition-all cursor-pointer",
              value === tab.key
                ? "bg-navy text-white border-navy"
                : "bg-white text-muted border-line hover:border-teal hover:text-teal",
            )}
          >
            {tab.icon && <i className={cn("fas", tab.icon, "mr-1.5")} />}
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1.5 text-[11px] opacity-70">({tab.count})</span>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex gap-0 border-b border-line px-5", className)}>
      {items.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={cn(
            "px-4 py-3 text-[13.5px] font-semibold cursor-pointer bg-transparent border-none",
            "border-b-2 -mb-px transition-all",
            value === tab.key
              ? "text-teal border-teal"
              : "text-muted border-transparent hover:text-navy",
          )}
        >
          {tab.icon && <i className={cn("fas", tab.icon, "mr-1.5")} />}
          {tab.label}
          {tab.count !== undefined && (
            <span className="ml-1.5 text-[11px] text-muted">({tab.count})</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ active, children }: { active: boolean; children: ReactNode }) {
  if (!active) return null;
  return <div className="p-5">{children}</div>;
}
