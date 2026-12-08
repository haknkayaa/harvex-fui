"use client";

import * as React from "react";
import { FONT_MONO, labelProps, tone, useStroke } from "../core/graphic";
import { useDrawOn } from "../core/motion";
import { extent, isoSegments, joinSegments, niceTicks, r2, scaleLinear, type Vec2 } from "../core/math";
import { CoordinateAxis } from "../geometry/geometry";
import { ChartHeader, PlotCorners, defineChart, pathOf, usePlotArea } from "./base";

/* ========================================================================== */
/*  VectorFieldPlot                                                           */
/* ========================================================================== */

export interface VectorGrid {
  cols: number;
  rows: number;
  /** Row-major components (row 0 = top). */
  u: ArrayLike<number>;
  v: ArrayLike<number>;
}

/** Samples a vector function onto a grid. y increases upward in data space. */
export function sampleVectorField(fn: (x: number, y: number) => [number, number], cols: number, rows: number, xDomain: [number, number], yDomain: [number, number]): VectorGrid {
  const u = new Float32Array(cols * rows);
  const v = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / (cols - 1);
      const y = yDomain[1] - ((yDomain[1] - yDomain[0]) * j) / (rows - 1);
      const [a, b] = fn(x, y);
      u[j * cols + i] = a;
      v[j * cols + i] = b;
    }
  return { cols, rows, u, v };
}

export interface VectorFieldPlotProps {
  field: VectorGrid;
  xDomain?: [number, number];
  yDomain?: [number, number];
  /** Streamline seed points in data coordinates. */
  seeds?: Vec2[];
  unit?: string;
  label?: string;
}

function VectorFieldPlotBody({ field, xDomain = [-1, 1], yDomain = [-1, 1], seeds = [], unit = "m/s", label = "VECTOR FIELD" }: VectorFieldPlotProps) {
  const a = usePlotArea([22, 40, 24, 28]);
  const sw = useStroke();
  const draw = useDrawOn();
  const { cols, rows, u, v } = field;
  const sx = scaleLinear(xDomain, [a.x0, a.x1]);
  const sy = scaleLinear(yDomain, [a.y1, a.y0]);
  const cw = a.w / (cols - 1);
  const ch = a.h / (rows - 1);
  let maxM = 0;
  for (let k = 0; k < u.length; k++) maxM = Math.max(maxM, Math.hypot(u[k], v[k]));
  const len = Math.min(cw, ch) * 0.86;
  // Bilinear sample in grid space for streamline integration.
  const sample = (x: number, y: number): [number, number] | null => {
    const gi = ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * (cols - 1);
    const gj = ((yDomain[1] - y) / (yDomain[1] - yDomain[0])) * (rows - 1);
    if (gi < 0 || gj < 0 || gi > cols - 1 || gj > rows - 1) return null;
    const i0 = Math.min(cols - 2, Math.floor(gi));
    const j0 = Math.min(rows - 2, Math.floor(gj));
    const fx = gi - i0;
    const fy = gj - j0;
    const at = (arr: ArrayLike<number>, i: number, j: number) => arr[j * cols + i];
    const bl = (arr: ArrayLike<number>) => at(arr, i0, j0) * (1 - fx) * (1 - fy) + at(arr, i0 + 1, j0) * fx * (1 - fy) + at(arr, i0, j0 + 1) * (1 - fx) * fy + at(arr, i0 + 1, j0 + 1) * fx * fy;
    return [bl(u), bl(v)];
  };
  const stream = (seed: Vec2) => {
    const pts: [number, number][] = [];
    let [x, y] = seed;
    const h = ((xDomain[1] - xDomain[0]) / cols) * 0.35;
    for (let s = 0; s < 220; s++) {
      const k1 = sample(x, y);
      if (!k1) break;
      const m1 = Math.hypot(k1[0], k1[1]) || 1;
      const k2 = sample(x + (k1[0] / m1) * h * 0.5, y + (k1[1] / m1) * h * 0.5);
      if (!k2) break;
      const m2 = Math.hypot(k2[0], k2[1]) || 1;
      pts.push([sx(x), sy(y)]);
      x += (k2[0] / m2) * h;
      y += (k2[1] / m2) * h;
      if (m1 < maxM * 0.01) break;
    }
    return pts;
  };
  let arrows = "";
  const strongHeads: string[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const m = Math.hypot(u[k], v[k]);
      if (m < 1e-9) continue;
      const t = m / (maxM || 1);
      const L = len * (0.25 + 0.75 * t);
      const ux = u[k] / m;
      const uy = -v[k] / m;
      const cx = a.x0 + i * cw;
      const cy = a.y0 + j * ch;
      const x0 = cx - (ux * L) / 2;
      const y0 = cy - (uy * L) / 2;
      const x1 = cx + (ux * L) / 2;
      const y1 = cy + (uy * L) / 2;
      const hs = 1.6;
      const d = `M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}M${r2(x1 - ux * hs * 1.6 - uy * hs)} ${r2(y1 - uy * hs * 1.6 + ux * hs)}L${r2(x1)} ${r2(y1)}L${r2(x1 - ux * hs * 1.6 + uy * hs)} ${r2(y1 - uy * hs * 1.6 - ux * hs)}`;
      if (t > 0.8) strongHeads.push(d);
      else arrows += d;
    }
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "|V| MAX", value: `${maxM.toFixed(2)} ${unit}`, tone: "accent" }, { label: "GRID", value: `${cols}×${rows}` }]} />
      <PlotCorners a={a} />
      <path d={arrows} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />
      <path d={strongHeads.join("")} fill="none" stroke={tone("ink")} strokeWidth={sw("fine")} />
      {seeds.map((s, i) => {
        const pts = stream(s);
        if (pts.length < 2) return null;
        return (
          <g key={i}>
            <path d={pathOf(pts)} fill="none" stroke={tone("accent")} strokeWidth={sw("fine")} {...draw(i, 1600)} />
            <circle cx={r2(pts[0][0])} cy={r2(pts[0][1])} r={1.5} fill="var(--hx-bg, #07090C)" stroke={tone("accent")} strokeWidth={sw("fine")} />
          </g>
        );
      })}
      <CoordinateAxis at={a.y1 + 3} range={[a.x0, a.x1]} domain={xDomain} ticks={6} tickLength={3} line={false} label="x" />
      <CoordinateAxis orientation="left" at={a.x0 - 3} range={[a.y1, a.y0]} domain={yDomain} ticks={4} tickLength={3} line={false} label="y" minorPerMajor={0} />
      {/* Magnitude key */}
      <g transform={`translate(${a.x1 + 8} ${a.y0 + 6})`}>
        {[1, 0.66, 0.33].map((t, i) => (
          <g key={t} transform={`translate(0 ${i * 14})`}>
            <path d={`M0 0h${r2(len * (0.25 + 0.75 * t))}`} stroke={tone(t > 0.8 ? "ink" : "ink-3")} strokeWidth={sw("fine")} />
            <text x={0} y={7} {...labelProps(4.8, "ink-3", 0.02)}>
              {(maxM * t).toFixed(1)}
            </text>
          </g>
        ))}
        <text x={0} y={46} {...labelProps(4.8, "ink-3", 0.12)}>
          {unit}
        </text>
      </g>
    </>
  );
}

export const VectorFieldPlot = defineChart<VectorFieldPlotProps>("VectorFieldPlot", { width: 340, height: 240 }, VectorFieldPlotBody);

/* ========================================================================== */
/*  ContourPlot                                                               */
/* ========================================================================== */

export interface ContourPlotProps {
  /** Row-major scalar grid (row 0 = top). */
  data: ArrayLike<number>;
  cols: number;
  rows: number;
  /** Explicit iso levels or a count. */
  levels?: number[] | number;
  /** Every Nth level is a labelled index contour. */
  indexEvery?: number;
  /** Highlight one level (e.g. a limit) in the accent. */
  highlight?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  unit?: string;
  label?: string;
}

function ContourPlotBody({ data, cols, rows, levels = 12, indexEvery = 4, highlight, xDomain = [0, 1], yDomain = [0, 1], unit = "", label = "ISOLINES" }: ContourPlotProps) {
  const a = usePlotArea([22, 14, 24, 28]);
  const sw = useStroke();
  const [lo, hi] = extent(Array.from(data));
  const lv = Array.isArray(levels) ? levels : niceTicks(lo, hi, levels).filter((l) => l > lo && l < hi);
  const gx = (x: number) => a.x0 + (x / (cols - 1)) * a.w;
  const gy = (y: number) => a.y0 + (y / (rows - 1)) * a.h;
  // Extrema
  let maxI = 0;
  let minI = 0;
  for (let k = 0; k < data.length; k++) {
    if (data[k] > data[maxI]) maxI = k;
    if (data[k] < data[minI]) minI = k;
  }
  const contours = React.useMemo(
    () =>
      lv.map((level, idx) => {
        const lines = joinSegments(isoSegments(data, cols, rows, level));
        return { level, idx, lines };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, cols, rows, lv.join(",")]
  );
  const fmt = (v: number) => (Math.abs(v) < 10 ? v.toFixed(1) : v.toFixed(0));
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "MAX", value: `${fmt(hi)}${unit}`, tone: "accent" }, { label: "MIN", value: `${fmt(lo)}${unit}` }, { label: "Δ", value: `${fmt(lv[1] - lv[0])}` }]} />
      <PlotCorners a={a} />
      {contours.map(({ level, idx, lines }) => {
        const index = idx % indexEvery === 0;
        const hot = highlight !== undefined && Math.abs(level - highlight) < 1e-9;
        const t = hot ? "accent" : index ? "ink-2" : level < 0 ? "ink-4" : "ink-3";
        return (
          <g key={level}>
            {lines.map((ln, k) => {
              const pts = ln.map(([x, y]) => [gx(x), gy(y)] as [number, number]);
              return <path key={k} d={pathOf(pts)} fill="none" stroke={tone(t)} strokeWidth={sw(hot ? "light" : index ? "fine" : "hair")} strokeDasharray={level < 0 && !hot ? "2 1.5" : undefined} strokeLinejoin="round" />;
            })}
            {(index || hot) &&
              lines
                .filter((ln) => ln.length > 14)
                .slice(0, 2)
                .map((ln, k) => {
                  const p = ln[Math.floor(ln.length / 2)];
                  return (
                    <text
                      key={`l${k}`}
                      x={r2(gx(p[0]))}
                      y={r2(gy(p[1]))}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily={FONT_MONO}
                      fontSize={5}
                      fill={tone(hot ? "accent" : "ink")}
                      stroke="var(--hx-bg, #07090C)"
                      strokeWidth={2.4}
                      paintOrder="stroke"
                    >
                      {fmt(level)}
                    </text>
                  );
                })}
          </g>
        );
      })}
      {[
        { k: maxI, l: "H", t: "accent" as const },
        { k: minI, l: "L", t: "ink-2" as const },
      ].map(({ k, l, t }) => {
        const x = gx(k % cols);
        const y = gy(Math.floor(k / cols));
        return (
          <g key={l}>
            <path d={`M${r2(x - 3)} ${r2(y)}h6M${r2(x)} ${r2(y - 3)}v6`} stroke={tone(t)} strokeWidth={sw("fine")} />
            <text x={r2(x + 4)} y={r2(y - 4)} {...labelProps(6.5, t, 0.04)}>
              {l} {fmt(data[k])}
            </text>
          </g>
        );
      })}
      <CoordinateAxis at={a.y1 + 3} range={[a.x0, a.x1]} domain={xDomain} ticks={6} tickLength={3} line={false} />
      <CoordinateAxis orientation="left" at={a.x0 - 3} range={[a.y1, a.y0]} domain={yDomain} ticks={4} tickLength={3} line={false} minorPerMajor={0} />
    </>
  );
}

export const ContourPlot = defineChart<ContourPlotProps>("ContourPlot", { width: 340, height: 240 }, ContourPlotBody);
