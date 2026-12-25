import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "../../lib/utils";

const controlClass =
  "w-full px-3 py-[9px] border-[1.5px] border-line rounded-lg bg-white text-[13.5px] text-ink outline-none transition-colors focus:border-teal placeholder:text-muted";

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClass, className)} {...rest} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(controlClass, "min-h-20 resize-y", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(controlClass, "appearance-none pr-8 cursor-pointer", className)}
        {...rest}
      >
        {children}
      </select>
      <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-muted text-[11px] pointer-events-none" />
    </div>
  );
}

interface FieldProps {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  full?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({ label, required, hint, error, full, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-[5px]", full && "col-span-full sm:col-span-full", className)}>
      {label && (
        <label className="text-[12.5px] font-semibold text-ink">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="text-[11.5px] text-danger">{error}</span>
      ) : hint ? (
        <span className="text-[11.5px] text-muted">{hint}</span>
      ) : null}
    </div>
  );
}

/** Grille de formulaire 2 colonnes (responsive) */
export function FormGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 sm:grid-cols-2 gap-4", className)}>{children}</div>;
}
