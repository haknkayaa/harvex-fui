import * as React from "react";
import { cn } from "@/lib/utils";
import { CornerBrackets } from "./corner-brackets";

export interface TacticalCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Top technical classification label, e.g. "SECTOR 04 // TELEMETRY" */
  classification?: string;
  /** Optional right-aligned code or index, e.g. "01/04" */
  code?: string;
  /** Show corner L-brackets */
  brackets?: boolean;
  /** Apply 45-degree chamfered corner cut */
  chamfer?: boolean;
  /** Subtle drafting grid background */
  grid?: boolean;
  /** Subtle animated hairline accent trace along the top edge */
  trace?: boolean;
  variant?: "default" | "elevated" | "outline" | "interactive";
}

export function TacticalCard({
  classification,
  code,
  brackets = true,
  chamfer = false,
  grid = false,
  trace = false,
  variant = "default",
  className,
  children,
  ...props
}: TacticalCardProps) {
  return (
    <div
      data-fui-panel={variant}
      className={cn(
        "obs-fui-panel group relative border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] transition-colors duration-200 hover:border-[var(--obs-ink)]/20",
        // Chamfered cards already use clip-path for their corners, so they fade instead.
        chamfer ? "obs-anim-fade" : "obs-anim-frame",
        variant === "elevated" && "bg-[var(--obs-surface-elevated)] shadow-[0_12px_32px_-20px_rgb(0_0_0/0.4)]",
        variant === "outline" && "bg-transparent",
        variant === "interactive" && "obs-interactive-card motion-safe:hover:-translate-y-1 hover:bg-[var(--obs-surface-hover)]",
        grid && "obs-grid-bg",
        chamfer && "obs-chamfer-md",
        className
      )}
      {...props}
    >
      {brackets && !chamfer && <CornerBrackets size="sm" color="default" />}

      {trace && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
        >
          <span
            className="block h-px w-24 animate-obs-trace-x"
            style={{
              background:
                "linear-gradient(90deg, transparent, var(--obs-accent), transparent)",
            }}
          />
        </div>
      )}

      {(classification || code) && (
        <div className="obs-fui-header obs-anim-scan flex items-center justify-between border-b border-[var(--obs-ink)]/10 bg-[var(--obs-surface-elevated)]/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="flex items-center gap-2 text-[var(--obs-text-muted)]">
            <span className="h-1.5 w-1.5 bg-[var(--obs-accent)]" />
            {classification}
          </span>
          {code && <span className="obs-tabular text-[var(--obs-text-dim)]">{code}</span>}
        </div>
      )}

      <div className="relative p-5">{children}</div>
    </div>
  );
}
