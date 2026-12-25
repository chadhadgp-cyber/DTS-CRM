import type { ReactNode } from "react";
import { cn, initials } from "../../lib/utils";

export const AVATAR_COLORS = [
  "#0F2B4C",
  "#0284C7",
  "#059669",
  "#7C3AED",
  "#B45309",
  "#F72585",
  "#00B4D8",
  "#B5179E",
];

function colorFor(name: string): string {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]!;
}

interface AvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "w-7 h-7 text-[10.5px] rounded-lg",
  md: "w-[34px] h-[34px] text-[12.5px] rounded-full",
  lg: "w-11 h-11 text-[15px] rounded-full",
};

export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn("object-cover flex-shrink-0", sizes[size], className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center font-bold text-white flex-shrink-0",
        sizes[size],
        className,
      )}
      style={{ background: `linear-gradient(135deg, ${colorFor(name)}, ${colorFor(name)}cc)` }}
    >
      {initials(name)}
    </div>
  );
}

/** Avatar + nom + sous-titre (cellules de tableaux, listes) */
export function AvatarCell({
  name,
  subtitle,
  size = "md",
}: {
  name: string;
  subtitle?: ReactNode;
  size?: AvatarProps["size"];
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={name} size={size} />
      <div className="min-w-0">
        <div className="text-[13.5px] font-semibold text-ink truncate">{name}</div>
        {subtitle && <div className="text-[11.5px] text-muted truncate">{subtitle}</div>}
      </div>
    </div>
  );
}
