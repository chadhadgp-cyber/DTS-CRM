import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface PanelProps {
  title?: ReactNode;
  icon?: string;
  iconColor?: string;
  action?: ReactNode;
  onAction?: () => void;
  actionLabel?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Pas de padding sur le body (tables, listes) */
  flush?: boolean;
  /** radius 16px style dashboard */
  large?: boolean;
}

export function Panel({
  title,
  icon,
  iconColor = "text-teal",
  action,
  onAction,
  actionLabel = "Voir tout",
  children,
  className,
  bodyClassName,
  flush = false,
  large = false,
}: PanelProps) {
  return (
    <section
      className={cn(
        "bg-white border border-line shadow-card overflow-hidden",
        large ? "rounded-panel border-[1.5px]" : "rounded-card",
        "mb-5",
        className,
      )}
    >
      {(title || action) && (
        <header className="flex items-center justify-between px-5 pt-[18px] pb-3.5 border-b border-line">
          {title && (
            <h3 className="text-sm font-bold text-navy flex items-center gap-2">
              {icon && <i className={cn("fas", icon, iconColor)} />}
              {title}
            </h3>
          )}
          {action ??
            (onAction && (
              <button
                type="button"
                onClick={onAction}
                className="text-[12.5px] text-teal font-semibold hover:text-navy transition-colors cursor-pointer bg-transparent border-none"
              >
                {actionLabel} <i className="fas fa-arrow-right text-[10px]" />
              </button>
            ))}
        </header>
      )}
      <div className={cn(!flush && "p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
