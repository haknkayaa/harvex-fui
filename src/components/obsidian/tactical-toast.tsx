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
  nominal: "bg-[#6D8C7D]",
  steel: "bg-[var(--obs-accent)]",
  amber: "bg-[#B89254]",
  crimson: "bg-[#A84A4A]",
};

const tagColors: Record<ToastSeverity, string> = {
  nominal: "text-[#9AB9AA]",
  steel: "text-[var(--obs-accent)]",
  amber: "text-[#D5B57E]",
  crimson: "text-[#DF9494]",
};

export interface TacticalToastProps {
  item: TacticalToastItem;
  onDismiss?: (id: string) => void;
  className?: string;
}

export function TacticalToast({
  item,
  onDismiss,
  className,
}: TacticalToastProps) {
  const severity = item.severity ?? "steel";

  return (
    <div
      role="status"
      className={cn(
        "obs-anim-slide-r relative flex w-full max-w-sm overflow-hidden border border-white/16 bg-[#0B0D11] shadow-2xl",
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
              className="text-[#545E6C] hover:text-[#E6E9EE] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#E6E9EE]">
          {item.title}
        </div>
        <p className="text-xs leading-relaxed text-[#8E98A6]">{item.message}</p>
      </div>
    </div>
  );
}
