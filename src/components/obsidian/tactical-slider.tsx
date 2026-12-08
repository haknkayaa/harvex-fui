"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalSliderProps {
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
    <div className={cn("w-full space-y-2.5", className)}>
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em]">
        <span className="text-[#8E98A6]">{label ?? "CALIBRATION"}</span>
        <span className="obs-tabular border border-white/12 bg-[#0E1117] px-2 py-0.5 text-[#E6E9EE]">
          {current}
          {unit}
        </span>
      </div>

      <div className="relative flex h-7 items-center">
        {/* Track Base */}
        <div className="relative h-1.5 w-full border border-white/14 bg-[#090B0E]">
          <div
            className="h-full bg-[var(--obs-accent)] transition-[width] duration-75"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Visual Mechanical Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-5 w-3 -translate-x-1/2 -translate-y-1/2 border border-[#E6E9EE] bg-[#101319] flex items-center justify-center"
          style={{ left: `${pct}%` }}
        >
          <span className="h-2.5 w-px bg-[var(--obs-accent)]" />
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
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>

      {/* Calibrated Tick Ruler */}
      <div
        aria-hidden="true"
        className="flex items-start justify-between px-0.5"
      >
        {Array.from({ length: ticks }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "w-px",
              i % 5 === 0 ? "h-2 bg-white/30" : "h-1 bg-white/12"
            )}
          />
        ))}
      </div>
    </div>
  );
}
