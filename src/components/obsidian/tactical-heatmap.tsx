"use client";

import * as React from "react";
import {
  finiteExtent,
  CHART_ACCENT_RGB,
  ChartDataTable,
  ChartFrame,
  ChartTooltip,
  formatValue,
  useElementWidth,
} from "./chart-primitives";

export interface TacticalHeatmapProps {
  /** Row labels (top to bottom). */
  rows: string[];
  /** Column labels (left to right). */
  columns: string[];
  /** Matrix of values: `values[rowIndex][columnIndex]`. */
  values: number[][];
  /** Scale bounds; default to the data min / max. */
  min?: number;
  max?: number;
  /** Number of discrete intensity steps (sequential, single hue). */
  steps?: number;
  unit?: string;
  cellHeight?: number;
  title?: string;
  code?: string;
  className?: string;
}

const LEFT = 64;
const GAP = 2;

export function TacticalHeatmap({
  rows,
  columns,
  values,
  min,
  max,
  steps = 5,
  unit = "",
  cellHeight = 22,
  title = "ACTIVITY MATRIX // GRID",
  code = "CHT-05",
  className,
}: TacticalHeatmapProps) {
  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = React.useState<[number, number] | null>(null);

  const flat = values.flat();
  const [flo, fhi] = finiteExtent(flat);
  const lo = min ?? flo;
  const hi = max ?? fhi;
  const span = hi - lo || 1;

  // Sequential single-hue ramp: faint -> full accent (reads light on dark).
  const alphaFor = (v: number) => {
    if (!Number.isFinite(v)) return 0.04; // missing cell: empty slot
    const k = Math.max(0, Math.min(1, (v - lo) / span));
    const step = Math.min(steps - 1, Math.floor(k * steps));
    return 0.1 + (step / (steps - 1)) * 0.85;
  };

  const innerW = Math.max(40, width - LEFT);
  const cellW = (innerW - GAP * (columns.length - 1)) / columns.length;
  const topPad = 16;
  const totalH = topPad + rows.length * (cellHeight + GAP);
  const labelEvery = Math.max(1, Math.ceil(28 / Math.max(1, cellW)));

  return (
    <ChartFrame
      title={title}
      code={code}
      className={className}
      legend={
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--obs-text-muted)]">
          <span className="obs-tabular">{formatValue(lo, unit)}</span>
          <span className="flex gap-[2px]">
            {Array.from({ length: steps }).map((_, i) => (
              <span
                key={i}
                className="h-2 w-4"
                style={{ backgroundColor: `rgb(${CHART_ACCENT_RGB} / ${0.1 + (i / (steps - 1)) * 0.85})` }}
              />
            ))}
          </span>
          <span className="obs-tabular">{formatValue(hi, unit)}</span>
        </div>
      }
    >
      <div ref={wrapRef} className="relative w-full">
        <svg
          width={width}
          height={totalH}
          viewBox={`0 0 ${width} ${totalH}`}
          className="block overflow-visible"
          role="img"
          aria-label={title}
          onPointerLeave={() => setHover(null)}
        >
          {columns.map((c, ci) =>
            ci % labelEvery === 0 ? (
              <text
                key={c + ci}
                x={LEFT + ci * (cellW + GAP) + cellW / 2}
                y={10}
                textAnchor="middle"
                className={
                  hover?.[1] === ci
                    ? "fill-[var(--obs-text)] font-mono text-[9px] uppercase"
                    : "fill-[var(--obs-text-dim)] font-mono text-[9px] uppercase"
                }
              >
                {c}
              </text>
            ) : null
          )}

          {rows.map((r, ri) => {
            const yy = topPad + ri * (cellHeight + GAP);
            return (
              <g key={r}>
                <text
                  x={LEFT - 10}
                  y={yy + cellHeight / 2}
                  dy="0.32em"
                  textAnchor="end"
                  className={
                    hover?.[0] === ri
                      ? "fill-[var(--obs-text)] font-mono text-[9px] uppercase tracking-[0.1em]"
                      : "fill-[var(--obs-text-muted)] font-mono text-[9px] uppercase tracking-[0.1em]"
                  }
                >
                  {r}
                </text>
                {columns.map((c, ci) => {
                  const v = values[ri]?.[ci] ?? 0;
                  const active = hover?.[0] === ri && hover?.[1] === ci;
                  return (
                    <rect
                      key={c + ci}
                      x={LEFT + ci * (cellW + GAP)}
                      y={yy}
                      width={cellW}
                      height={cellHeight}
                      fill={`rgb(${CHART_ACCENT_RGB} / ${alphaFor(v)})`}
                      stroke={active ? "var(--obs-text)" : "none"}
                      strokeWidth={1}
                      onPointerEnter={() => setHover([ri, ci])}
                      // Cells resolve along the diagonal, once on mount.
                      className="obs-anim-fade"
                      style={{ animationDelay: `${(ri + ci) * 14}ms` }}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>

        {hover && (
          <ChartTooltip
            x={LEFT + hover[1] * (cellW + GAP) + cellW / 2}
            y={topPad + hover[0] * (cellHeight + GAP) + cellHeight}
            containerWidth={width}
            heading={`${rows[hover[0]]} · ${columns[hover[1]]}`}
            rows={[
              {
                id: "v",
                label: "VALUE",
                value: formatValue(values[hover[0]]?.[hover[1]] ?? 0, unit),
              },
            ]}
          />
        )}
      </div>

      <ChartDataTable
        caption={title}
        columns={["", ...columns]}
        rows={rows.map((r, ri) => [r, ...columns.map((_, ci) => formatValue(values[ri]?.[ci] ?? 0, unit))])}
      />
    </ChartFrame>
  );
}
