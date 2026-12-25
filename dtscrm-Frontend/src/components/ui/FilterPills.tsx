import { cn } from "../../lib/utils";

export interface FilterOption {
  key: string;
  label: string;
  count?: number;
}

interface FilterPillsProps {
  options: FilterOption[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
}

export function FilterPills({ options, value, onChange, className }: FilterPillsProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => onChange(opt.key)}
          className={cn(
            "px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold border transition-all cursor-pointer",
            value === opt.key
              ? "bg-navy text-white border-navy"
              : "bg-white text-muted border-line hover:border-teal hover:text-teal",
          )}
        >
          {opt.label}
          {opt.count !== undefined && <span className="ml-1 opacity-70">({opt.count})</span>}
        </button>
      ))}
    </div>
  );
}
