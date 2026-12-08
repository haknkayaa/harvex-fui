import * as React from "react";
import { cn } from "@/lib/utils";

export interface SchematicDividerProps {
  label?: string;
  code?: string;
  animated?: boolean;
  className?: string;
}

export function SchematicDivider({
  label,
  code,
  animated = true,
  className,
}: SchematicDividerProps) {
  return (
    <div
      role="separator"
      className={cn(
        "relative flex w-full items-center gap-3 py-2 select-none",
        className
      )}
    >
      {/* Left diamond notch */}
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rotate-45 border border-[var(--obs-accent)]/70"
      />

      {label && (
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--obs-text-muted)]">
          {label}
        </span>
      )}

      {/* 1px hairline rail with optional sweeping accent trace */}
      <div className="obs-anim-grow-x relative h-px flex-1 overflow-hidden bg-[var(--obs-ink)]/12">
        {animated && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-24 animate-obs-trace-x"
            style={{
              background:
                "linear-gradient(90deg, transparent, var(--obs-accent), transparent)",
            }}
          />
        )}
      </div>

      {/* Center micro tick cluster */}
      <span aria-hidden="true" className="hidden sm:flex items-center gap-1">
        <span className="h-1.5 w-px bg-[var(--obs-ink)]/20" />
        <span className="h-2.5 w-px bg-[var(--obs-accent)]/60" />
        <span className="h-1.5 w-px bg-[var(--obs-ink)]/20" />
      </span>

      {code && (
        <span className="obs-tabular shrink-0 font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--obs-text-dim)]">
          {code}
        </span>
      )}

      {/* Right square registration mark */}
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 bg-[var(--obs-accent)]/70"
      />
    </div>
  );
}
