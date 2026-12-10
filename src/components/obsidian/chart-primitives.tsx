"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  SERIES PALETTE                                                            */
/*  Fixed-order categorical hues, validated against the var(--obs-surface) chart surface */
/*  (OKLCH lightness band, chroma floor, CVD + normal-vision separation,      */
/*  3:1 contrast). Assign in order, never cycle: a 5th series should fold     */
/*  into "Other" or be split into small multiples.                            */
/* -------------------------------------------------------------------------- */

export const CHART_SERIES_COLORS = [
  "#5B9BE6", // cobalt
  "#D08A34", // ochre
  "#36AA8A", // teal
  "#A584E6", // violet
] as const;

/** Single-series marks follow the kit accent (steel by default). */
export const CHART_ACCENT = "var(--obs-accent, #8A9DB0)";
export const CHART_ACCENT_RGB = "var(--obs-accent-rgb, 138 157 176)";
export const CHART_THRESHOLD = "var(--obs-amber)";

export function seriesColor(index: number, total: number, override?: string) {
  if (override) return override;
  if (total <= 1) return CHART_ACCENT;
  return CHART_SERIES_COLORS[Math.min(index, CHART_SERIES_COLORS.length - 1)];
}

export interface ChartSeries {
  id: string;
  label: string;
  values: number[];
  /** Optional explicit color; defaults to the fixed-order palette. */
  color?: string;
}

/* -------------------------------------------------------------------------- */
/*  SCALE HELPERS                                                             */
/* -------------------------------------------------------------------------- */

/** Round-number tick values covering [min, max]. */
/** Coerces missing / NaN / ±Infinity to `fallback` (used for bar lengths). */
export function finiteOr(v: number | undefined | null, fallback = 0) {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

/** [min, max] over finite values only; `fallback` when there are none. */
export function finiteExtent(values: readonly number[], fallback: [number, number] = [0, 1]): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return lo <= hi ? [lo, hi] : fallback;
}

export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    min = 0;
    max = 1;
  }
  if (min > max) [min, max] = [max, min];
  if (min === max) {
    max = min + 1;
  }
  const span = max - min;
  const rawStep = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) {
    ticks.push(Number(v.toFixed(10)));
  }
  return ticks;
}

export function formatValue(v: number, unit = "") {
  if (!Number.isFinite(v)) return "—";
  const abs = Math.abs(v);
  const text =
    abs >= 1000
      ? `${(v / 1000).toFixed(abs >= 10000 ? 0 : 1)}k`
      : Number.isInteger(v)
        ? String(v)
        : v.toFixed(1);
  return `${text}${unit}`;
}

/** Tracks the rendered width of a container so SVG geometry stays 1:1 crisp. */
export function useElementWidth<T extends HTMLElement>(fallback = 560) {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(fallback);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth || fallback);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fallback]);

  return [ref, width] as const;
}

/* -------------------------------------------------------------------------- */
/*  FRAME, LEGEND, TOOLTIP, DATA TABLE                                        */
/* -------------------------------------------------------------------------- */

export interface ChartFrameProps {
  title?: string;
  code?: string;
  legend?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function ChartFrame({
  title,
  code,
  legend,
  className,
  children,
}: ChartFrameProps) {
  return (
    <div
      className={cn(
        "obs-fui-panel relative obs-anim-frame w-full min-w-0 border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] p-4 space-y-3",
        className
      )}
    >
      {(title || code) && (
        <div className="obs-fui-chart-header flex items-center justify-between border-b border-[var(--obs-ink)]/10 pb-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="text-[var(--obs-text-muted)]">{title}</span>
          {code && <span className="obs-tabular text-[var(--obs-text-dim)]">{code}</span>}
        </div>
      )}
      {legend}
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  POINT MARKERS                                                             */
/*  One shape per series slot so identity never rests on color alone.         */
/* -------------------------------------------------------------------------- */

export type ChartMarkerShape = "square" | "diamond" | "ring" | "triangle";

export const CHART_MARKER_SHAPES: ChartMarkerShape[] = ["square", "diamond", "ring", "triangle"];

export function markerShape(index: number, total: number): ChartMarkerShape {
  if (total <= 1) return "square";
  return CHART_MARKER_SHAPES[Math.min(index, CHART_MARKER_SHAPES.length - 1)];
}

export function ChartMarker({
  x,
  y,
  shape = "square",
  size = 7,
  color,
  ring = "var(--obs-surface)",
  className,
  style,
}: {
  x: number;
  y: number;
  shape?: ChartMarkerShape;
  size?: number;
  color: string;
  /** Surface-colored outline that separates the marker from lines beneath it. */
  ring?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const h = size / 2;
  const common = { stroke: ring, strokeWidth: 2, paintOrder: "stroke" as const, className, style };
  switch (shape) {
    case "diamond": {
      const d = h * 1.25;
      return <polygon points={`${x},${y - d} ${x + d},${y} ${x},${y + d} ${x - d},${y}`} fill={color} {...common} />;
    }
    case "ring":
      return (
        <g className={className} style={style}>
          <circle cx={x} cy={y} r={h + 1} fill={ring} />
          <circle cx={x} cy={y} r={h - 0.5} fill="none" stroke={color} strokeWidth={2} />
        </g>
      );
    case "triangle": {
      const t = h * 1.3;
      return <polygon points={`${x},${y - t} ${x + t},${y + t * 0.8} ${x - t},${y + t * 0.8}`} fill={color} {...common} />;
    }
    default:
      return <rect x={x - h} y={y - h} width={size} height={size} fill={color} {...common} />;
  }
}

function LegendSwatch({ color, shape }: { color: string; shape: ChartMarkerShape }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="shrink-0 overflow-visible">
      <ChartMarker x={5} y={5} size={7} shape={shape} color={color} ring="transparent" />
    </svg>
  );
}

export function ChartLegend({
  items,
}: {
  items: { id: string; label: string; color: string; dashed?: boolean; shape?: ChartMarkerShape }[];
}) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--obs-text)]">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-1.5">
          {item.dashed ? (
            <span className="h-0 w-3 border-t border-dashed" style={{ borderColor: item.color }} />
          ) : item.shape ? (
            <LegendSwatch color={item.color} shape={item.shape} />
          ) : (
            <span className="h-2 w-2" style={{ backgroundColor: item.color }} />
          )}
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export interface ChartTooltipRow {
  id: string;
  label: string;
  value: string;
  color?: string;
}

export function ChartTooltip({
  x,
  y,
  containerWidth,
  heading,
  rows,
}: {
  x: number;
  y: number;
  containerWidth: number;
  heading: string;
  rows: ChartTooltipRow[];
}) {
  const flip = x > containerWidth - 180;
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute z-10 min-w-[148px] border border-[var(--obs-ink)]/18 bg-[var(--obs-surface-elevated)]/96 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
      style={{
        left: flip ? undefined : x + 14,
        right: flip ? containerWidth - x + 14 : undefined,
        top: Math.max(0, y - 12),
      }}
    >
      <div className="mb-1.5 border-b border-[var(--obs-ink)]/10 pb-1 text-[var(--obs-text-muted)]">
        {heading}
      </div>
      <div className="space-y-1">
        {rows.map((row) => (
          <div key={row.id} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--obs-text)]">
              {row.color && (
                <span className="h-1.5 w-1.5" style={{ backgroundColor: row.color }} />
              )}
              {row.label}
            </span>
            <span className="obs-tabular text-[var(--obs-text)]">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Screen-reader table mirroring the plotted data (identity is never color-only). */
export function ChartDataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((cell, j) =>
              j === 0 ? (
                <th key={j} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={j}>{cell}</td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
