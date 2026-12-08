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
  default: "bg-[#12161D] text-[#D7DDE5] border-white/14",
  steel:
    "bg-[rgb(var(--obs-accent-rgb)/0.13)] text-[var(--obs-accent)] border-[rgb(var(--obs-accent-rgb)/0.42)]",
  nominal: "bg-[#6D8C7D]/14 text-[#A9C4B7] border-[#6D8C7D]/40",
  amber: "bg-[#B89254]/12 text-[#D5B57E] border-[#B89254]/40",
  crimson: "bg-[#A84A4A]/14 text-[#DF9494] border-[#A84A4A]/45",
  outline: "bg-transparent text-[#8E98A6] border-white/16",
};

const dotClasses: Record<NonNullable<TacticalBadgeProps["variant"]>, string> = {
  default: "bg-[#8E98A6]",
  steel: "bg-[var(--obs-accent)]",
  nominal: "bg-[#6D8C7D]",
  amber: "bg-[#B89254]",
  crimson: "bg-[#A84A4A]",
  outline: "bg-[#8E98A6]",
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
