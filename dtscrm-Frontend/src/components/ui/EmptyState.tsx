import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon = "fa-inbox", title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-6 text-center", className)}>
      <div className="w-14 h-14 rounded-2xl bg-sand text-muted flex items-center justify-center text-xl mb-4">
        <i className={cn("fas", icon)} />
      </div>
      <div className="text-[14.5px] font-bold text-navy mb-1">{title}</div>
      {description && <div className="text-[12.5px] text-muted max-w-sm mb-4">{description}</div>}
      {action}
    </div>
  );
}
