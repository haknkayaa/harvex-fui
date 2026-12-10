"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalSliderProps {
  variant?: "ruler" | "minimal" | "stepped";
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  unit?: string;
  ticks?: number;
  onValueChange?: (value: number) => void;
  className?: string;
}

export function TacticalSlider({
  variant = "ruler",
  value,
  defaultValue = 64,
  min = 0,
  max = 100,
  step = 1,
  label,
  unit = "%",
  ticks = 21,
  onValueChange,
  className,
}: TacticalSliderProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value ?? internal;
  const pct = Math.max(0, Math.min(100, ((current - min) / (max - min)) * 100));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <div data-obs-control="slider" data-variant={variant} className={cn("w-full space-y-2.5", className)}>
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em]">
        <span className="text-[var(--obs-text-muted)]">{label ?? "CALIBRATION"}</span>
        <span className="obs-tabular border border-[var(--obs-ink)]/12 bg-[var(--obs-surface-elevated)] px-2 py-0.5 text-[var(--obs-text)]">
          {current}
          {unit}
        </span>
      </div>

      <div className="relative flex h-7 items-center">
        {/* Track Base */}
        <div className="obs-fui-slider-track relative h-2.5 w-full border border-[var(--obs-ink)]/14 bg-[var(--obs-bg)]">
          <div
            className="obs-fui-segments obs-anim-grow-x h-full bg-[var(--obs-accent)] transition-[width] duration-75"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Native accessible range overlay */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          onChange={handleChange}
          aria-label={label ?? "Calibrated slider"}
          className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />

        {/* Visual mechanical handle; follows the native input's focus and press state */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 flex h-5 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-[var(--obs-text)] bg-[var(--obs-surface-elevated)]",
            "transition-[scale] duration-150 peer-active:scale-y-110 motion-reduce:transition-none",
            "peer-focus-visible:ring-1 peer-focus-visible:ring-[var(--obs-accent)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--obs-bg)]"
          )}
          style={{ left: `${pct}%` }}
        >
          <span className="h-2.5 w-px bg-[var(--obs-accent)]" />
        </div>
      </div>

      {/* Calibrated Tick Ruler */}
      <div
        aria-hidden="true"
        className="obs-anim-fade flex items-start justify-between px-0.5"
      >
        {Array.from({ length: ticks }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "w-px",
              i % 5 === 0 ? "h-2 bg-[var(--obs-ink)]/30" : "h-1 bg-[var(--obs-ink)]/12"
            )}
          />
        ))}
      </div>
    </div>
  );
}
