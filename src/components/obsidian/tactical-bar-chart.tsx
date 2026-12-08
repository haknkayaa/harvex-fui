"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  CHART_THRESHOLD,
  ChartDataTable,
  ChartFrame,
  ChartLegend,
  ChartTooltip,
  finiteExtent,
  finiteOr,
  formatValue,
  niceTicks,
  seriesColor,
  useElementWidth,
  type ChartSeries,
} from "./chart-primitives";

export interface TacticalBarChartProps {
  /** Category labels; each series `values` array aligns with these. */
  labels: string[];
  /** Up to 4 series. Multiple series render grouped, or stacked with `stacked`. */
  series: ChartSeries[];
  orientation?: "vertical" | "horizontal";
  stacked?: boolean;
  /** Dashed amber reference line (limit, quota). */
  threshold?: { value: number; label: string };
  unit?: string;
  /** Plot height (vertical) or row height in px (horizontal). */
  height?: number;
  title?: string;
  code?: string;
  className?: string;
}

const GAP = 2; // surface gap between adjacent fills

export function TacticalBarChart({
  labels,
  series,
  orientation = "vertical",
  stacked = false,
  threshold,
  unit = "",
  height,
  title = "LOAD DISTRIBUTION // SECTORS",
  code = "CHT-02",
  className,
}: TacticalBarChartProps) {
  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = React.useState<number | null>(null);

  const horizontal = orientation === "horizontal";
  const n = labels.length;
  const colors = series.map((s, i) => seriesColor(i, series.length, s.color));

  const totals = labels.map((_, i) =>
    series.reduce((acc, s) => acc + Math.max(0, finiteOr(s.values[i])), 0)
  );
  const peak = stacked
    ? Math.max(...totals)
    : finiteExtent(series.flatMap((s) => s.values), [0, 0])[1];
  const ticks = niceTicks(0, Math.max(peak, threshold?.value ?? 0), 4);
  const vMax = ticks[ticks.length - 1];

  const PAD = horizontal
    ? { top: 6, right: 20, bottom: 22, left: 104 }
    : { top: 12, right: 12, bottom: 26, left: 40 };

  const rowH = horizontal ? (height ?? (series.length > 1 && !stacked ? 30 : 22)) : 0;
  const plotH = horizontal ? n * rowH : (height ?? 220) - PAD.top - PAD.bottom;
  const totalH = plotH + PAD.top + PAD.bottom;
  const innerW = Math.max(40, width - PAD.left - PAD.right);

  const band = (horizontal ? plotH : innerW) / Math.max(1, n);
  const groupPad = band * 0.24;
  const groupSize = band - groupPad;
  const slots = stacked ? 1 : series.length;
  const barSize = Math.max(2, (groupSize - GAP * (slots - 1)) / slots);

  /** Map a value to pixel length along the value axis. */
  const len = (v: number) => (v / vMax) * (horizontal ? innerW : plotH);
  const valuePos = (v: number) =>
    horizontal ? PAD.left + len(v) : PAD.top + plotH - len(v);

  type Rect = { x: number; y: number; w: number; h: number; color: string; key: string };
  const rects: Rect[] = [];

  labels.forEach((_, i) => {
    const bandStart = (horizontal ? PAD.top : PAD.left) + i * band + groupPad / 2;
    let stackOffset = 0;
    series.forEach((s, si) => {
      const v = Math.max(0, finiteOr(s.values[i]));
      const l = len(v);
      if (l <= 0) return;
      const cross = stacked ? bandStart : bandStart + si * (barSize + GAP);
      // In stacks, leave a 2px surface gap between segments.
      const seg = stacked && stackOffset > 0 ? Math.max(0, l - GAP) : l;
      const start = stacked && stackOffset > 0 ? stackOffset + GAP : stackOffset;
      if (horizontal) {
        rects.push({ x: PAD.left + start, y: cross, w: seg, h: barSize, color: colors[si], key: `${i}-${s.id}` });
      } else {
        rects.push({ x: cross, y: PAD.top + plotH - start - seg, w: barSize, h: seg, color: colors[si], key: `${i}-${s.id}` });
      }
      if (stacked) stackOffset += l;
    });
  });

  const tooltipAnchor = (i: number) => {
    const center = (horizontal ? PAD.top : PAD.left) + i * band + band / 2;
    const top = stacked ? totals[i] : Math.max(0, ...series.map((s) => finiteOr(s.values[i])));
    return horizontal
      ? { x: Math.min(PAD.left + len(top), width - 8), y: center - 10 }
      : { x: center, y: PAD.top + plotH - len(top) };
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
              ...series.map((s, i) => ({ id: s.id, label: s.label, color: colors[i] })),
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
          height={totalH}
          viewBox={`0 0 ${width} ${totalH}`}
          className="block overflow-visible"
          role="img"
          aria-label={`${title}: ${series.map((s) => s.label).join(", ")}`}
        >
          {/* Value-axis grid */}
          {ticks.map((t) => {
            const p = valuePos(t);
            return horizontal ? (
              <g key={t}>
                <line x1={p} x2={p} y1={PAD.top} y2={PAD.top + plotH} stroke={t === 0 ? "rgb(var(--obs-ink-rgb) / 0.22)" : "rgb(var(--obs-ink-rgb) / 0.06)"} />
                <text x={p} y={totalH - 6} textAnchor="middle" className="fill-[var(--obs-text-dim)] font-mono text-[9px] obs-tabular">
                  {formatValue(t, unit)}
                </text>
              </g>
            ) : (
              <g key={t}>
                <line x1={PAD.left} x2={PAD.left + innerW} y1={p} y2={p} stroke={t === 0 ? "rgb(var(--obs-ink-rgb) / 0.22)" : "rgb(var(--obs-ink-rgb) / 0.06)"} />
                <text x={PAD.left - 8} y={p} dy="0.32em" textAnchor="end" className="fill-[var(--obs-text-dim)] font-mono text-[9px] obs-tabular">
                  {formatValue(t, unit)}
                </text>
              </g>
            );
          })}

          {/* Hover band */}
          {hover !== null && (
            <rect
              x={horizontal ? PAD.left : PAD.left + hover * band}
              y={horizontal ? PAD.top + hover * band : PAD.top}
              width={horizontal ? innerW : band}
              height={horizontal ? band : plotH}
              fill="rgb(var(--obs-ink-rgb) / 0.035)"
            />
          )}

          {/* Bars */}
          {rects.map((r) => (
            <rect
              key={r.key}
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              fill={r.color}
              opacity={hover === null || r.key.startsWith(`${hover}-`) ? 1 : 0.45}
              // Bars rise from the baseline once, staggered by category.
              className={cn("transition-opacity duration-150", horizontal ? "obs-anim-grow-x" : "obs-anim-grow-y")}
              style={{ animationDelay: `${(parseInt(r.key, 10) || 0) * 35}ms` }}
            />
          ))}

          {/* Category labels */}
          {labels.map((l, i) => {
            const center = (horizontal ? PAD.top : PAD.left) + i * band + band / 2;
            return horizontal ? (
              <text key={l + i} x={PAD.left - 10} y={center} dy="0.32em" textAnchor="end" className="fill-[var(--obs-text-muted)] font-mono text-[9px] uppercase tracking-[0.1em]">
                {l}
              </text>
            ) : (
              <text key={l + i} x={center} y={totalH - 8} textAnchor="middle" className="fill-[var(--obs-text-dim)] font-mono text-[9px] uppercase tracking-[0.1em]">
                {band < 34 && i % 2 === 1 ? "" : l}
              </text>
            );
          })}

          {/* Threshold */}
          {threshold &&
            (horizontal ? (
              <line x1={valuePos(threshold.value)} x2={valuePos(threshold.value)} y1={PAD.top} y2={PAD.top + plotH} stroke={CHART_THRESHOLD} strokeDasharray="4 4" />
            ) : (
              <line x1={PAD.left} x2={PAD.left + innerW} y1={valuePos(threshold.value)} y2={valuePos(threshold.value)} stroke={CHART_THRESHOLD} strokeDasharray="4 4" />
            ))}

          {/* Hit targets: whole category band, bigger than the bar */}
          {labels.map((l, i) => (
            <rect
              key={`hit-${i}`}
              x={horizontal ? 0 : PAD.left + i * band}
              y={horizontal ? PAD.top + i * band : PAD.top}
              width={horizontal ? width : band}
              height={horizontal ? band : plotH}
              fill="transparent"
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            />
          ))}
        </svg>

        {hover !== null && (
          <ChartTooltip
            {...tooltipAnchor(hover)}
            containerWidth={width}
            heading={labels[hover]}
            rows={[
              ...series.map((s, i) => ({
                id: s.id,
                label: s.label,
                value: formatValue(s.values[hover] ?? 0, unit),
                color: colors[i],
              })),
              ...(stacked && series.length > 1
                ? [{ id: "__total", label: "TOTAL", value: formatValue(totals[hover], unit) }]
                : []),
            ]}
          />
        )}
      </div>

      <ChartDataTable
        caption={title}
        columns={["", ...series.map((s) => s.label)]}
        rows={labels.map((l, i) => [l, ...series.map((s) => formatValue(s.values[i] ?? 0, unit))])}
      />
    </ChartFrame>
  );
}
