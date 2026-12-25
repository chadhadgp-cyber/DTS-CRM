import { cn } from "../../lib/utils";

export type BadgeTone =
  | "confirmed"
  | "pending"
  | "prospect"
  | "cancelled"
  | "vip"
  | "success"
  | "danger"
  | "info"
  | "muted"
  | "gold";

const tones: Record<BadgeTone, { chip: string; dot: string }> = {
  confirmed: { chip: "bg-[rgba(6,214,160,.12)] text-[#059669]", dot: "bg-[#059669]" },
  pending: { chip: "bg-[rgba(240,165,0,.12)] text-[#B45309]", dot: "bg-gold" },
  prospect: { chip: "bg-[rgba(0,180,216,.12)] text-teal-dark", dot: "bg-teal" },
  cancelled: { chip: "bg-[rgba(239,68,68,.1)] text-danger", dot: "bg-danger" },
  vip: { chip: "bg-[rgba(124,58,237,.12)] text-violet", dot: "bg-violet" },
  success: { chip: "bg-[rgba(6,214,160,.12)] text-success-dark", dot: "bg-success-dark" },
  danger: { chip: "bg-[rgba(239,68,68,.1)] text-danger", dot: "bg-danger" },
  info: { chip: "bg-[rgba(2,132,199,.1)] text-teal-dark", dot: "bg-teal-dark" },
  muted: { chip: "bg-[rgba(107,124,147,.1)] text-muted", dot: "bg-muted" },
  gold: { chip: "bg-[rgba(240,165,0,.12)] text-gold-dark", dot: "bg-gold" },
};

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}

export function Badge({ tone = "muted", children, dot = true, className }: BadgeProps) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-semibold px-[9px] py-[3px] rounded-full whitespace-nowrap",
        t.chip,
        className,
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}
