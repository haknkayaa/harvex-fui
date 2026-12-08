import * as React from "react";
import { cn } from "@/lib/utils";

export interface CornerBracketsProps {
  size?: "xs" | "sm" | "md";
  color?: "default" | "steel" | "accent" | "strong" | "amber" | "crimson";
  className?: string;
}

const sizeMap = {
  xs: "w-1.5 h-1.5",
  sm: "w-2.5 h-2.5",
  md: "w-3.5 h-3.5",
};

const colorMap = {
  default: "border-[var(--obs-ink)]/30",
  steel: "border-[rgb(var(--obs-accent-rgb)/0.75)]",
  accent: "border-[rgb(var(--obs-accent-rgb)/0.75)]",
  strong: "border-[var(--obs-ink)]/60",
  amber: "border-[var(--obs-amber)]/75",
  crimson: "border-[var(--obs-crimson)]/75",
};

export function CornerBrackets({
  size = "sm",
  color = "default",
  className,
}: CornerBracketsProps) {
  const s = sizeMap[size];
  const c = colorMap[color];

  return (
    <span
      aria-hidden="true"
      className={cn("obs-anim-fade pointer-events-none absolute inset-0", className)}
    >
      <span className={cn("absolute top-0 left-0 border-t border-l", s, c)} />
      <span className={cn("absolute top-0 right-0 border-t border-r", s, c)} />
      <span className={cn("absolute bottom-0 left-0 border-b border-l", s, c)} />
      <span className={cn("absolute bottom-0 right-0 border-b border-r", s, c)} />
    </span>
  );
}
