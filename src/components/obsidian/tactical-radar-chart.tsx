"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  ChartDataTable,
  ChartFrame,
  ChartLegend,
  ChartMarker,
  ChartTooltip,
  markerShape,
  formatValue,
  seriesColor,
  type ChartSeries,
} from "./chart-primitives";

export interface TacticalRadarChartProps {
  /** Axis labels around the dial (3-12 recommended). */
  axes: string[];
  /** Up to 4 series; each `values` array aligns with `axes`. */
  series: ChartSeries[];
  /** Upper bound of every axis. */
  max?: number;
  /** Number of concentric reference rings. */
  rings?: number;
  unit?: string;
  size?: number;
  title?: string;
  code?: string;
  className?: string;
}

export function TacticalRadarChart({
  axes,
  series,
  max = 100,
  rings = 4,
  unit = "",
  size = 280,
  title = "CAPABILITY PROFILE // VECTOR",
  code = "CHT-03",
  className,
}: TacticalRadarChartProps) {
  const [hover, setHover] = React.useState<number | null>(null);
  const colors = series.map((s, i) => seriesColor(i, series.length, s.color));

  const c = size / 2;
  const r = size / 2 - 44;
  const n = axes.length;
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const point = (i: number, v: number) => {
    const k = max > 0 && Number.isFinite(v) ? Math.max(0, Math.min(1, v / max)) : 0;
    return [c + Math.cos(angle(i)) * r * k, c + Math.sin(angle(i)) * r * k] as const;
  };

  return (
    <ChartFrame
      title={title}
      code={code}
      className={className}
      legend={
        series.length > 1 ? (
          <ChartLegend items={series.map((s, i) => ({ id: s.id, label: s.label, color: colors[i], shape: markerShape(i, series.length) }))} />
        ) : undefined
      }
    >
      <div className="relative mx-auto" style={{ width: size, maxWidth: "100%" }}>
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label={`${title}: ${axes.join(", ")}`}
        >
          {/* Polygonal rings */}
          {Array.from({ length: rings }).map((_, ri) => {
            const k = (ri + 1) / rings;
            const pts = axes
              .map((__, i) => `${c + Math.cos(angle(i)) * r * k},${c + Math.sin(angle(i)) * r * k}`)
              .join(" ");
            return (
              <polygon
                key={ri}
                points={pts}
                fill="none"
                stroke={ri === rings - 1 ? "rgb(var(--obs-ink-rgb) / 0.22)" : "rgb(var(--obs-ink-rgb) / 0.07)"}
                strokeWidth={1}
              />
            );
          })}

          {/* Spokes + labels */}
          {axes.map((a, i) => {
            const ex = c + Math.cos(angle(i)) * r;
            const ey = c + Math.sin(angle(i)) * r;
            const lx = c + Math.cos(angle(i)) * (r + 16);
            const ly = c + Math.sin(angle(i)) * (r + 16);
            const cos = Math.cos(angle(i));
            return (
              <g key={a}>
                <line
                  x1={c}
                  y1={c}
                  x2={ex}
                  y2={ey}
                  stroke={hover === i ? "rgb(var(--obs-ink-rgb) / 0.4)" : "rgb(var(--obs-ink-rgb) / 0.08)"}
                  strokeWidth={1}
                />
                <text
                  x={lx}
                  y={ly}
                  dy="0.32em"
                  textAnchor={Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end"}
                  className={cn(
                    "font-mono text-[9px] uppercase tracking-[0.12em]",
                    hover === i ? "fill-[var(--obs-text)]" : "fill-[var(--obs-text-muted)]"
                  )}
                >
                  {a}
                </text>
              </g>
            );
          })}

          {/* Ring scale on the vertical spoke */}
          {Array.from({ length: rings - 1 }).map((_, ri) => {
            const v = (max * (ri + 1)) / rings;
            return (
              <text
                key={`s${ri}`}
                x={c + 4}
                y={c - (r * (ri + 1)) / rings}
                dy="-0.25em"
                className="fill-[var(--obs-text-dim)] font-mono text-[8px] obs-tabular"
              >
                {formatValue(v, unit)}
              </text>
            );
          })}

          {/* Series polygons */}
          {series.map((s, si) => {
            const pts = s.values.map((v, i) => point(i, v).join(",")).join(" ");
            return (
              <g key={s.id}>
                <polygon
                  points={pts}
                  fill={colors[si]}
                  fillOpacity={series.length > 1 ? 0.08 : 0.14}
                  stroke={colors[si]}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  className="obs-anim-pop"
                  style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${si * 90}ms` }}
                />
                {s.values.map((v, i) => {
                  const [px, py] = point(i, v);
                  return (
                    <ChartMarker
                      key={i}
                      x={px}
                      y={py}
                      shape={markerShape(si, series.length)}
                      size={hover === i ? 9 : 6}
                      color={colors[si]}
                      className="obs-chart-point"
                      style={{ animationDelay: `${i * 40}ms` }}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Hit wedges per axis */}
          {axes.map((a, i) => {
            const a0 = angle(i) - Math.PI / n;
            const a1 = angle(i) + Math.PI / n;
            const R = r + 24;
            return (
              <path
                key={`hit-${a}`}
                d={`M${c},${c} L${c + Math.cos(a0) * R},${c + Math.sin(a0) * R} A${R},${R} 0 0 1 ${c + Math.cos(a1) * R},${c + Math.sin(a1) * R} Z`}
                fill="transparent"
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
              />
            );
          })}
        </svg>

        {hover !== null && (
          <ChartTooltip
            x={point(hover, max)[0]}
            y={Math.min(point(hover, max)[1], size - 90)}
            containerWidth={size}
            heading={axes[hover]}
            rows={series.map((s, i) => ({
              id: s.id,
              label: s.label,
              value: formatValue(s.values[hover] ?? 0, unit),
              color: colors[i],
            }))}
          />
        )}
      </div>

      <ChartDataTable
        caption={title}
        columns={["", ...series.map((s) => s.label)]}
        rows={axes.map((a, i) => [a, ...series.map((s) => formatValue(s.values[i] ?? 0, unit))])}
      />
    </ChartFrame>
  );
}
