"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CHART_ACCENT, finiteExtent, formatValue, useElementWidth } from "./chart-primitives";

export interface TacticalSparklineProps {
  label: string;
  /** Headline value shown in the tile. Defaults to the last data point. */
  value?: number | string;
  unit?: string;
  /** Trend series plotted under the headline. */
  data: number[];
  /** Change vs previous period, e.g. +4.2 or -1.8 (rendered with arrow + sign). */
  delta?: number;
  /** Whether an increase is good (nominal) or bad (crimson). */
  deltaPositiveIs?: "good" | "bad";
  /** Suffix for the delta readout. */
  deltaUnit?: string;
  code?: string;
  height?: number;
  className?: string;
}

export function TacticalSparkline({
  label,
  value,
  unit = "",
  data,
  delta,
  deltaPositiveIs = "good",
  deltaUnit = "%",
  code,
  height = 40,
  className,
}: TacticalSparklineProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(200);
  const [hover, setHover] = React.useState<number | null>(null);

  const [min, max] = finiteExtent(data);
  const span = max - min || 1;
  const n = data.length;
  const x = (i: number) => (n <= 1 ? width / 2 : (i / (n - 1)) * (width - 4) + 2);
  const y = (v: number) => 3 + (1 - (v - min) / span) * (height - 6);
  let line = "";
  data.forEach((v, i) => {
    if (!Number.isFinite(v)) return;
    line += `${line && Number.isFinite(data[i - 1]) ? " L" : line ? " M" : "M"}${x(i)},${y(v)}`;
  });

  const shown = hover !== null ? data[hover] : (value ?? data[n - 1]);
  const display = typeof shown === "number" ? formatValue(shown, "") : shown;

  const good = delta !== undefined && (delta >= 0) === (deltaPositiveIs === "good");

  return (
    <div className={cn("w-full min-w-0 border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] p-4", className)}>
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="text-[var(--obs-text-muted)]">{label}</span>
        {code && <span className="obs-tabular text-[var(--obs-text-dim)]">{code}</span>}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-3">
        <span className="obs-tabular font-mono text-2xl font-medium tracking-tight text-[var(--obs-text)]">
          {display}
          <span className="ml-1 text-xs text-[var(--obs-text-muted)]">{unit}</span>
        </span>
        {delta !== undefined && hover === null && (
          <span
            className={cn(
              "obs-tabular font-mono text-[10px] tracking-[0.1em]",
              good ? "text-[var(--obs-nominal)]" : "text-[var(--obs-crimson)]"
            )}
          >
            {delta >= 0 ? "▲ +" : "▼ −"}
            {Math.abs(delta).toFixed(1)}
            {deltaUnit}
          </span>
        )}
        {hover !== null && (
          <span className="obs-tabular font-mono text-[10px] tracking-[0.1em] text-[var(--obs-text-dim)]">
            T-{String(n - 1 - hover).padStart(2, "0")}
          </span>
        )}
      </div>

      <div ref={ref} className="mt-3 w-full">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block overflow-visible"
          role="img"
          aria-label={`${label} trend: ${data.join(", ")}`}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const idx = Math.round(((e.clientX - rect.left) / rect.width) * (n - 1));
            setHover(Math.max(0, Math.min(n - 1, idx)));
          }}
          onPointerLeave={() => setHover(null)}
        >
          <path d={line} fill="none" stroke={CHART_ACCENT} strokeWidth={1.5} strokeLinejoin="round" pathLength={1} className="obs-anim-draw" />
          {(() => {
            const i = hover ?? n - 1;
            return (
              <>
                {hover !== null && (
                  <line x1={x(i)} x2={x(i)} y1={0} y2={height} stroke="rgb(var(--obs-ink-rgb) / 0.25)" />
                )}
                {Number.isFinite(data[i]) && <rect x={x(i) - 3} y={y(data[i]) - 3} width={6} height={6} fill={CHART_ACCENT} stroke="var(--obs-surface)" strokeWidth={1.5} />}
              </>
            );
          })()}
        </svg>
      </div>
    </div>
  );
}
