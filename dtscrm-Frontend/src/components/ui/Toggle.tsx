import { cn } from "../../lib/utils";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function Toggle({ checked, onChange, label, disabled, className }: ToggleProps) {
  return (
    <label className={cn("inline-flex items-center gap-2.5 cursor-pointer select-none", disabled && "opacity-50 pointer-events-none", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative w-10 h-[22px] rounded-full border-none transition-colors duration-200 cursor-pointer",
          checked ? "bg-teal" : "bg-line",
        )}
      >
        <span
          className={cn(
            "absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white shadow transition-all duration-200",
            checked ? "left-[20px]" : "left-[2px]",
          )}
        />
      </button>
      {label && <span className="text-[13px] font-medium text-ink">{label}</span>}
    </label>
  );
}
