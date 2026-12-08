"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "tactical" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  /** Optional 2-character tactical index code displayed in a side channel */
  code?: string;
  /** Apply 45-degree chamfered corner cut */
  chamfer?: boolean;
}

const variantStyles: Record<NonNullable<TacticalButtonProps["variant"]>, string> = {
  primary:
    "bg-[#E6E9EE] text-[#060709] border border-[#E6E9EE] hover:bg-[#CFD6E0] active:bg-[#BCC5D1]",
  tactical:
    "bg-[#101319] text-[#E6E9EE] border border-white/18 hover:border-[rgb(var(--obs-accent-rgb)/0.75)] hover:bg-[#151A22] active:bg-[#0D1015]",
  outline:
    "bg-transparent text-[#E6E9EE] border border-white/14 hover:border-white/40 hover:bg-white/[0.03] active:bg-white/[0.06]",
  ghost:
    "bg-transparent text-[#8E98A6] border border-transparent hover:text-[#E6E9EE] hover:bg-white/[0.04] hover:border-white/10",
  danger:
    "bg-[#A84A4A]/14 text-[#DF8B8B] border border-[#A84A4A]/45 hover:bg-[#A84A4A]/24 hover:border-[#A84A4A]/80",
};

const sizeStyles: Record<NonNullable<TacticalButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-[11px] gap-2",
  md: "h-9 px-4 text-[11px] gap-2.5",
  lg: "h-11 px-5 text-xs gap-3",
  icon: "h-9 w-9 p-0 justify-center",
};

export const TacticalButton = React.forwardRef<
  HTMLButtonElement,
  TacticalButtonProps
>(
  (
    {
      className,
      variant = "tactical",
      size = "md",
      code,
      chamfer = false,
      children,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          "group relative inline-flex items-center justify-center font-mono uppercase tracking-[0.14em] obs-press select-none cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[#060709]",
          "disabled:pointer-events-none disabled:opacity-40",
          variantStyles[variant],
          sizeStyles[size],
          chamfer && "obs-chamfer-sm",
          className
        )}
        {...props}
      >
        {/* Subtle corner reticle ticks that lock in on hover */}
        {!chamfer && variant !== "primary" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 scale-[1.03] transition-all duration-150 group-hover:opacity-100 group-hover:scale-100"
          >
            <span className="absolute -top-px -left-px h-1.5 w-1.5 border-t border-l border-[var(--obs-accent)]" />
            <span className="absolute -top-px -right-px h-1.5 w-1.5 border-t border-r border-[var(--obs-accent)]" />
            <span className="absolute -bottom-px -left-px h-1.5 w-1.5 border-b border-l border-[var(--obs-accent)]" />
            <span className="absolute -bottom-px -right-px h-1.5 w-1.5 border-b border-r border-[var(--obs-accent)]" />
          </span>
        )}

        {code && (
          <span
            className={cn(
              "obs-tabular text-[9px] tracking-[0.12em] pr-2 border-r",
              variant === "primary"
                ? "border-[#060709]/25 text-[#060709]/65"
                : "border-white/12 text-[var(--obs-accent)]"
            )}
          >
            {code}
          </span>
        )}
        <span className="inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }
);

TacticalButton.displayName = "TacticalButton";
