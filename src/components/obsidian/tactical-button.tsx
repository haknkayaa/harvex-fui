"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "tactical" | "outline" | "ghost" | "danger" | "soft";
  size?: "sm" | "md" | "lg" | "icon";
  /** Optional 2-character tactical index code displayed in a side channel */
  code?: string;
  /** Disables repeat actions and shows a reduced-motion-aware busy indicator. */
  loading?: boolean;
  loadingLabel?: string;
  motion?: "press" | "sweep" | "lift";
  /** Apply 45-degree chamfered corner cut */
  chamfer?: boolean;
}

const variantStyles: Record<NonNullable<TacticalButtonProps["variant"]>, string> = {
  soft: "border border-transparent bg-[var(--obs-accent)]/12 text-[var(--obs-accent)] hover:bg-[var(--obs-accent)]/22",
  primary:
    "bg-[var(--obs-accent)] text-[var(--obs-bg)] border border-[var(--obs-accent)] hover:brightness-110 active:brightness-95",
  tactical:
    "bg-[var(--obs-surface-elevated)] text-[var(--obs-text)] border border-[var(--obs-ink)]/18 hover:border-[rgb(var(--obs-accent-rgb)/0.75)] hover:bg-[var(--obs-surface-hover)] active:bg-[var(--obs-surface)]",
  outline:
    "bg-transparent text-[var(--obs-text)] border border-[var(--obs-ink)]/14 hover:border-[var(--obs-ink)]/40 hover:bg-[var(--obs-ink)]/[0.03] active:bg-[var(--obs-ink)]/[0.06]",
  ghost:
    "bg-transparent text-[var(--obs-text-muted)] border border-transparent hover:text-[var(--obs-text)] hover:bg-[var(--obs-ink)]/[0.04] hover:border-[var(--obs-ink)]/10",
  danger:
    "bg-[var(--obs-crimson)]/14 text-[var(--obs-crimson)] border border-[var(--obs-crimson)]/45 hover:bg-[var(--obs-crimson)]/24 hover:border-[var(--obs-crimson)]/80",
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
      loading = false,
      loadingLabel = "WORKING",
      motion = "press",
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
        data-fui-button={variant}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
          "obs-fui-button group relative inline-flex items-center justify-center font-mono uppercase tracking-[0.14em] obs-press select-none cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--obs-bg)]",
          "disabled:pointer-events-none disabled:opacity-40",
          variantStyles[variant],
          motion === "sweep" && "obs-button-sweep overflow-hidden",
          motion === "lift" && "motion-safe:hover:-translate-y-0.5",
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
                ? "border-[var(--obs-bg)]/25 text-[var(--obs-bg)]/65"
                : "border-[var(--obs-ink)]/12 text-[var(--obs-accent)]"
            )}
          >
            {code}
          </span>
        )}
        <span className="relative inline-flex items-center gap-2">
          {loading && <span aria-hidden="true" className="obs-busy-indicator h-3 w-3 rounded-full border border-current border-r-transparent" />}
          {loading ? loadingLabel : children}
        </span>
      </button>
    );
  }
);

TacticalButton.displayName = "TacticalButton";
