import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: string;
  iconPosition?: "left" | "right";
  children?: ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-navy text-white hover:bg-navy-light hover:-translate-y-px hover:shadow-card",
  secondary:
    "bg-white text-navy border-[1.5px] border-line hover:border-teal hover:text-teal",
  ghost: "bg-transparent text-muted hover:text-navy hover:bg-sand",
  danger: "bg-danger text-white hover:bg-danger-dark",
  success: "bg-success text-navy hover:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "px-3.5 py-1.5 text-xs gap-1.5 rounded-lg",
  md: "px-4 py-2 text-[13.5px] gap-[7px] rounded-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {icon && iconPosition === "left" && <i className={cn("fas", icon)} />}
      {children}
      {icon && iconPosition === "right" && <i className={cn("fas", icon)} />}
    </button>
  );
}
