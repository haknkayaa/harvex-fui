import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "steel" | "nominal" | "amber" | "crimson" | "outline";
  pulse?: boolean;
  brackets?: boolean;
}

const variantClasses: Record<
  NonNullable<TacticalBadgeProps["variant"]>,
  string
> = {
  default: "bg-[var(--obs-surface-elevated)] text-[var(--obs-text)] border-[var(--obs-ink)]/14",
  steel:
    "bg-[rgb(var(--obs-accent-rgb)/0.13)] text-[var(--obs-accent)] border-[rgb(var(--obs-accent-rgb)/0.42)]",
  nominal: "bg-[var(--obs-nominal)]/14 text-[var(--obs-nominal)] border-[var(--obs-nominal)]/40",
  amber: "bg-[var(--obs-amber)]/12 text-[var(--obs-amber)] border-[var(--obs-amber)]/40",
  crimson: "bg-[var(--obs-crimson)]/14 text-[var(--obs-crimson)] border-[var(--obs-crimson)]/45",
  outline: "bg-transparent text-[var(--obs-text-muted)] border-[var(--obs-ink)]/16",
};

const dotClasses: Record<NonNullable<TacticalBadgeProps["variant"]>, string> = {
  default: "bg-[var(--obs-text-muted)]",
  steel: "bg-[var(--obs-accent)]",
  nominal: "bg-[var(--obs-nominal)]",
  amber: "bg-[var(--obs-amber)]",
  crimson: "bg-[var(--obs-crimson)]",
  outline: "bg-[var(--obs-text-muted)]",
};

export function TacticalBadge({
  variant = "default",
  pulse = false,
  brackets = false,
  className,
  children,
  ...props
}: TacticalBadgeProps) {
  return (
    <span
      className={cn(
        "obs-anim-fade inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] leading-4 select-none",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {pulse && (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 animate-obs-pulse", dotClasses[variant])}
        />
      )}
      {brackets && <span className="text-current/45">[</span>}
      <span>{children}</span>
      {brackets && <span className="text-current/45">]</span>}
    </span>
  );
}
