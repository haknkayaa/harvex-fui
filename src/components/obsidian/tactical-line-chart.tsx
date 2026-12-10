"use client";

import * as React from "react";
import {
  CHART_THRESHOLD,
  ChartDataTable,
  ChartFrame,
  ChartLegend,
  ChartMarker,
  ChartTooltip,
  markerShape,
  finiteExtent,
  formatValue,
  niceTicks,
  seriesColor,
  useElementWidth,
  type ChartSeries,
} from "./chart-primitives";

export interface TacticalLineChartProps {
  /** X-axis category labels (timestamps, sectors, cycles...). */
  labels: string[];
  /** Up to 4 series; each `values` array aligns with `labels`. */
  series: ChartSeries[];
  /** Fill the area beneath each line with a faint wash. */
  area?: boolean;
  /** Dashed amber reference line (limit, quota, alarm threshold). */
  threshold?: { value: number; label: string };
  unit?: string;
  height?: number;
  /** Force the y-axis to start at zero (recommended for areas). */
  zeroBaseline?: boolean;
  /**
   * Draw a marker on every data point. `"auto"` shows them only while points
   * are at least 18px apart, so dense series stay readable.
   */
  points?: boolean | "auto";
  title?: string;
  code?: string;
  className?: string;
}

const PAD = { top: 12, right: 16, bottom: 26, left: 40 };

export function TacticalLineChart({
  labels,
  series,
  area = false,
  threshold,
  unit = "",
  height = 220,
  zeroBaseline = area,
  points = "auto",
  title = "SIGNAL TRACE // TIMELINE",
  code = "CHT-01",
  className,
}: TacticalLineChartProps) {
  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = React.useState<number | null>(null);
  const gradId = React.useId().replace(/:/g, "");

  // Non-finite samples (NaN, ±Infinity) are gaps, never part of the scale.
  const all = series.flatMap((s) => s.values);
  if (threshold) all.push(threshold.value);
  const [lo, hi] = finiteExtent(all);
  const rawMin = zeroBaseline ? Math.min(0, lo) : lo;
  const rawMax = hi;
  const ticks = niceTicks(rawMin, rawMax, 4);
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];

  const innerW = Math.max(40, width - PAD.left - PAD.right);
  const innerH = height - PAD.top - PAD.bottom;
  const n = labels.length;
  const x = (i: number) => PAD.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin)) * innerH;

  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(innerW / 64))));

  const colors = series.map((s, i) => seriesColor(i, series.length, s.color));
  const shapes = series.map((_, i) => markerShape(i, series.length));
  const spacing = n > 1 ? innerW / (n - 1) : innerW;
  const showPoints = points === "auto" ? spacing >= 18 : points;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const idx = Math.round((px / rect.width) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, idx)));
  };

  return (
    <ChartFrame
      title={title}
      code={code}
      className={className}
      legend={
        series.length > 1 || threshold ? (
          <ChartLegend
            items={[
              ...series.map((s, i) => ({ id: s.id, label: s.label, color: colors[i], shape: shapes[i] })),
              ...(threshold
                ? [{ id: "__th", label: threshold.label, color: CHART_THRESHOLD, dashed: true }]
                : []),
            ]}
          />
        ) : undefined
      }
    >
      <div ref={wrapRef} className="relative w-full">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="block overflow-visible"
          role="img"
          aria-label={`${title}: ${series.map((s) => s.label).join(", ")}`}
        >
          {area && (
            <defs>
              {series.map((s, i) => (
                <linearGradient key={s.id} id={`${gradId}-${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors[i]} stopOpacity={series.length > 1 ? 0.24 : 0.34} />
                  <stop offset="100%" stopColor={colors[i]} stopOpacity={0.035} />
                </linearGradient>
              ))}
            </defs>
          )}

          {/* Recessive grid + y ticks */}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={PAD.left + innerW}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? "rgb(var(--obs-ink-rgb) / 0.22)" : "rgb(var(--obs-ink-rgb) / 0.06)"}
                strokeWidth={1}
              />
              <text
                x={PAD.left - 8}
                y={y(t)}
                dy="0.32em"
                textAnchor="end"
                className="fill-[var(--obs-text-dim)] font-mono text-[9px] obs-tabular"
              >
                {formatValue(t, unit)}
              </text>
            </g>
          ))}

          {/* X labels */}
          {labels.map((l, i) =>
            (i % labelEvery === 0 && n - 1 - i >= labelEvery / 2) || i === n - 1 ? (
              <text
                key={l + i}
                x={x(i)}
                y={height - 8}
                textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
                className="fill-[var(--obs-text-dim)] font-mono text-[9px] uppercase tracking-[0.1em]"
              >
                {l}
              </text>
            ) : null
          )}

          {/* Threshold */}
          {threshold && (
            <line
              x1={PAD.left}
              x2={PAD.left + innerW}
              y1={y(threshold.value)}
              y2={y(threshold.value)}
              stroke={CHART_THRESHOLD}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          )}

          {/* Areas then lines */}
          {series.map((s, i) => {
            let line = "";
            s.values.forEach((v, j) => {
              if (!Number.isFinite(v)) return;
              const joined = j > 0 && Number.isFinite(s.values[j - 1]) && line !== "";
              line += `${joined ? " L" : line ? " M" : "M"}${x(j)},${y(v)}`;
            });
            if (!line) return null;
            const gapless = s.values.length > 0 && s.values.every(Number.isFinite);
            return (
              <g key={s.id}>
                {area && gapless && (
                  <path
                    d={`${line} L${x(s.values.length - 1)},${y(Math.max(yMin, 0))} L${x(0)},${y(Math.max(yMin, 0))} Z`}
                    fill={`url(#${gradId}-${i})`}
                    className="obs-anim-fade"
                    style={{ animationDelay: "320ms" }}
                  />
                )}
                <path
                  d={line}
                  fill="none"
                  stroke={colors[i]}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  opacity={hover !== null ? 1 : 0.95}
                  // Draws once on mount; data updates morph without replaying.
                  pathLength={1}
                  className="obs-anim-draw"
                  style={{ animationDelay: `${i * 90}ms` }}
                />
              </g>
            );
          })}

          {/* Crosshair */}
          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={PAD.top}
              y2={PAD.top + innerH}
              stroke="rgb(var(--obs-ink-rgb) / 0.32)"
              strokeWidth={1}
              pointerEvents="none"
            />
          )}

          {/* Point markers — every point when space allows, always on hover */}
          <g pointerEvents="none">
            {series.map((s, i) =>
              s.values.map((v, j) => {
                const active = hover === j;
                if (!Number.isFinite(v) || (!showPoints && !active)) return null;
                return (
                  <ChartMarker
                    key={`${s.id}-${j}`}
                    x={x(j)}
                    y={y(v)}
                    shape={shapes[i]}
                    size={active ? 9 : 6}
                    color={colors[i]}
                    className="obs-chart-point"
                    style={{ animationDelay: `${Math.min(j * 28, 600)}ms` }}
                  />
                );
              })
            )}
          </g>

          {/* Hit layer */}
          <rect
            x={PAD.left}
            y={PAD.top}
            width={innerW}
            height={innerH}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>

        {hover !== null && (
          <ChartTooltip
            x={x(hover)}
            y={Math.min(PAD.top + innerH, ...series.filter((s) => Number.isFinite(s.values[hover])).map((s) => y(s.values[hover])))}
            containerWidth={width}
            heading={labels[hover]}
            rows={series.map((s, i) => ({
              id: s.id,
              label: s.label,
              value: formatValue(s.values[hover], unit),
              color: colors[i],
            }))}
          />
        )}
      </div>

      <ChartDataTable
        caption={title}
        columns={["", ...series.map((s) => s.label)]}
        rows={labels.map((l, i) => [l, ...series.map((s) => formatValue(s.values[i], unit))])}
      />
    </ChartFrame>
  );
}

