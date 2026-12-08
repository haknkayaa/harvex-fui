"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastSeverity = "nominal" | "steel" | "amber" | "crimson";

export interface TacticalToastItem {
  id: string;
  code?: string;
  title: string;
  message: string;
  severity?: ToastSeverity;
}

const barColors: Record<ToastSeverity, string> = {
  nominal: "bg-[var(--obs-nominal)]",
  steel: "bg-[var(--obs-accent)]",
  amber: "bg-[var(--obs-amber)]",
  crimson: "bg-[var(--obs-crimson)]",
};

const tagColors: Record<ToastSeverity, string> = {
  nominal: "text-[var(--obs-nominal)]",
  steel: "text-[var(--obs-accent)]",
  amber: "text-[var(--obs-amber)]",
  crimson: "text-[var(--obs-crimson)]",
};

export interface TacticalToastProps {
  variant?: "panel" | "compact" | "outline";
  item: TacticalToastItem;
  onDismiss?: (id: string) => void;
  className?: string;
}

export function TacticalToast({
  variant = "panel",
  item,
  onDismiss,
  className,
}: TacticalToastProps) {
  const severity = item.severity ?? "steel";

  return (
    <div
      data-obs-control="toast" data-variant={variant}
      role="status"
      className={cn(
        "obs-anim-slide-r relative flex w-full max-w-sm overflow-hidden border border-[var(--obs-ink)]/16 bg-[var(--obs-surface)] shadow-2xl",
        className
      )}
    >
      {/* Left vertical telemetry status bar */}
      <span aria-hidden="true" className={cn("obs-anim-grow-y w-1 shrink-0", barColors[severity])} />

      <div className="flex-1 px-3.5 py-3 space-y-1">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.15em]">
          <span className={tagColors[severity]}>
            {item.code ?? severity.toUpperCase()}
          </span>
          {onDismiss && (
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label="Dismiss notification"
              className="text-[var(--obs-text-dim)] hover:text-[var(--obs-text)] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--obs-text)]">
          {item.title}
        </div>
        <p className="text-xs leading-relaxed text-[var(--obs-text-muted)]">{item.message}</p>
      </div>
    </div>
  );
}
