"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CountUp } from "./motion";

export interface TelemetryChannel {
  id: string;
  label: string;
  value: number; // 0 - 100
  unit?: string;
}

export interface TelemetryMeterProps {
  channels: TelemetryChannel[];
  segments?: number;
  title?: string;
  code?: string;
  className?: string;
}

export function TelemetryMeter({
  channels,
  segments = 20,
  title = "SIGNAL TELEMETRY",
  code = "CH-04",
  className,
}: TelemetryMeterProps) {
  return (
    <div
      className={cn(
        "obs-anim-frame w-full border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] p-4 space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--obs-ink)]/10 pb-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="text-[var(--obs-text-muted)]">{title}</span>
        <span className="obs-tabular text-[var(--obs-text-dim)]">{code}</span>
      </div>

      <div className="space-y-3.5">
        {channels.map((ch) => {
          const clamped = Math.max(0, Math.min(100, ch.value));
          const activeCount = Math.round((clamped / 100) * segments);

          return (
            <div key={ch.id} className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                <span className="text-[var(--obs-text)]">{ch.label}</span>
                <span className="obs-tabular text-[var(--obs-accent)]">
                  <CountUp value={clamped} format={(v) => String(Math.round(v)).padStart(2, "0")} />
                  {ch.unit ?? "%"}
                </span>
              </div>

              <div
                className="grid gap-1"
                style={{
                  gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: segments }).map((_, idx) => {
                  const isFilled = idx < activeCount;
                  const isHigh = idx >= Math.floor(segments * 0.85);
                  const isWarn =
                    idx >= Math.floor(segments * 0.7) && !isHigh;

                  return (
                    <span
                      key={idx}
                      // Segments power on left to right once, on mount only.
                      style={{ animationDelay: `${idx * 18}ms` }}
                      className={cn(
                        "obs-anim-fade h-3 transition-colors duration-200",
                        !isFilled && "bg-[var(--obs-ink)]/[0.05]",
                        isFilled && !isWarn && !isHigh && "bg-[var(--obs-accent)]",
                        isFilled && isWarn && "bg-[var(--obs-amber)]",
                        isFilled && isHigh && "bg-[var(--obs-crimson)]"
                      )}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
