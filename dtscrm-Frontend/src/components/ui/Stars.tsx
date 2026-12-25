import { cn } from "../../lib/utils";

interface StarsProps {
  value: number; // 0-5
  size?: "sm" | "md";
  className?: string;
}

export function Stars({ value, size = "md", className }: StarsProps) {
  const pct = Math.min(100, Math.max(0, (value / 5) * 100));
  const sizeClass = size === "sm" ? "text-[11px]" : "text-[13px]";
  return (
    <span className={cn("relative inline-flex text-gold", sizeClass, className)}>
      <span className="flex gap-[2px] text-line">
        {Array.from({ length: 5 }).map((_, i) => (
          <i key={i} className="fas fa-star" />
        ))}
      </span>
      <span
        className="absolute inset-0 flex gap-[2px] text-gold overflow-hidden"
        style={{ width: `${pct}%` }}
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <i key={i} className="fas fa-star flex-shrink-0" />
        ))}
      </span>
    </span>
  );
}
