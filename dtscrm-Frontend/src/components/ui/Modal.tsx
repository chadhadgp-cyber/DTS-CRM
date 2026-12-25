import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/utils";

export type ModalSize = "sm" | "md" | "lg" | "xl";

const sizes: Record<ModalSize, string> = {
  sm: "max-w-md",
  md: "max-w-[560px]",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  icon?: string;
  size?: ModalSize;
  footer?: ReactNode;
  children: ReactNode;
}

export function Modal({ open, onClose, title, icon, size = "md", footer, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-[rgba(15,43,76,.45)] backdrop-blur-[4px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "bg-white rounded-2xl w-full max-w-[95vw] max-h-[90vh] overflow-y-auto shadow-elevated",
          sizes[size],
        )}
      >
        {title && (
          <header className="flex items-center justify-between px-6 py-5 border-b border-line">
            <h3 className="font-display text-lg font-bold text-navy flex items-center gap-2">
              {icon && <i className={cn("fas", icon, "text-teal")} />}
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-sand border-none text-muted text-base cursor-pointer flex items-center justify-center hover:text-navy"
              aria-label="Fermer"
            >
              <i className="fas fa-times" />
            </button>
          </header>
        )}
        <div className="p-6">{children}</div>
        {footer && (
          <footer className="flex gap-2.5 justify-end px-6 py-4 border-t border-line">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
