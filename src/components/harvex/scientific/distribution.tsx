"use client";

import * as React from "react";
import { labelProps, tone, useGraphic, useStroke, type Tone } from "../core/graphic";
import { Sequence, useActivation, useDrawOn } from "../core/motion";
import { arcPath, extent, mean, niceTicks, polar, r2, scaleLinear, sectorPath, std } from "../core/math";
import { useHatch } from "../core/defs";
import { CoordinateAxis } from "../geometry/geometry";
import { ChartHeader, Legend, PlotCorners, defineChart, pathOf, usePlotArea } from "./base";

/* ========================================================================== */
/*  SegmentedHistogram                                                        */
/* ========================================================================== */

export interface HistogramThreshold {
  value: number;
  label: string;
}

export interface SegmentedHistogramProps {
  samples: number[];
  domain: [number, number];
  bins?: number;
  /** Counts represented by one stacked block. */
  blockSize?: number;
  unit?: string;
  thresholds?: HistogramThreshold[];
  /** Overlay the fitted normal curve. */
  fit?: boolean;
  label?: string;
}

function SegmentedHistogramBody({ samples, domain, bins = 32, blockSize = 4, unit = "", thresholds = [], fit = true, label = "DISTRIBUTION" }: SegmentedHistogramProps) {
  const a = usePlotArea([22, 12, 24, 28]);
  const sw = useStroke();
  const act = useActivation();
  const draw = useDrawOn();
  const [d0, d1] = domain;
  const counts = new Array(bins).fill(0);
  for (const s of samples) {
    const k = Math.floor(((s - d0) / (d1 - d0)) * bins);
    if (k >= 0 && k < bins) counts[k]++;
  }
  const maxC = Math.max(...counts, 1);
  const yMax = Math.ceil(maxC / blockSize) * blockSize;
  const sx = scaleLinear(domain, [a.x0, a.x1]);
  const sy = scaleLinear([0, yMax], [a.y1, a.y0]);
  const bw = a.w / bins;
  const blockH = a.h / (yMax / blockSize);
  const mu = mean(samples);
  const sigma = std(samples);
  const sorted = [...samples].sort((p, q) => p - q);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  const binW = (d1 - d0) / bins;
  const curve = Array.from({ length: 121 }, (_, i) => {
    const x = d0 + ((d1 - d0) * i) / 120;
    const pdf = Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
    return [sx(x), sy(pdf * samples.length * binW)] as [number, number];
  });
  let blockIndex = 0;
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "N", value: `${samples.length}` }, { label: "μ", value: `${mu.toFixed(2)}${unit}` }, { label: "σ", value: `${sigma.toFixed(2)}`, tone: "accent" }]} />
      <g stroke={tone("ink-5")} strokeWidth={sw("hair")}>
        {niceTicks(0, yMax, 4).map((v) => (
          <line key={v} x1={a.x0} y1={r2(sy(v))} x2={a.x1} y2={r2(sy(v))} strokeDasharray="0.5 2.5" />
        ))}
      </g>
      {/* ±1σ band */}
      <rect x={r2(sx(mu - sigma))} y={a.y0} width={r2(sx(mu + sigma) - sx(mu - sigma))} height={a.h} fill={tone("ink-5")} />
      {counts.map((c, i) => {
        const full = Math.floor(c / blockSize);
        const part = (c % blockSize) / blockSize;
        const x = a.x0 + i * bw + 0.6;
        const inBand = Math.abs(d0 + (i + 0.5) * binW - mu) <= sigma;
        const t: Tone = inBand ? "ink-2" : "ink-3";
        return (
          <g key={i}>
            {Array.from({ length: full }, (_, b) => (
              <rect key={b} x={r2(x)} y={r2(a.y1 - (b + 1) * blockH + 0.6)} width={r2(bw - 1.2)} height={r2(blockH - 1.2)} fill={tone(t)} {...act(blockIndex++, 3)} />
            ))}
            {part > 0 && <rect x={r2(x)} y={r2(a.y1 - full * blockH - blockH * part + 0.6)} width={r2(bw - 1.2)} height={r2(Math.max(0.6, blockH * part - 1.2))} fill="none" stroke={tone(t)} strokeWidth={sw("hair")} />}
          </g>
        );
      })}
      {fit && <path d={pathOf(curve)} fill="none" stroke={tone("accent")} strokeWidth={sw("fine")} {...draw(1, 1200)} />}
      {[
        { v: mu, label: "μ", t: "accent" as Tone },
        { v: median, label: "MED", t: "ink-2" as Tone },
        ...thresholds.map((th) => ({ v: th.value, label: th.label, t: "warn" as Tone })),
      ].map((m, i) => (
        <g key={m.label}>
          <line x1={r2(sx(m.v))} y1={a.y0 + 2} x2={r2(sx(m.v))} y2={a.y1} stroke={tone(m.t)} strokeWidth={sw("hair")} strokeDasharray={m.label === "μ" ? undefined : "2 1.5"} />
          <text x={r2(sx(m.v) + 2)} y={a.y0 + 6 + i * 7} {...labelProps(5, m.t, 0.1)}>
            {m.label} {m.v.toFixed(1)}
          </text>
        </g>
      ))}
      <CoordinateAxis at={a.y1} range={[a.x0, a.x1]} domain={domain} ticks={8} label={unit} tickLength={3} />
      <CoordinateAxis orientation="left" at={a.x0} range={[a.y1, a.y0]} domain={[0, yMax]} ticks={4} tickLength={3} minorPerMajor={0} line={false} />
      <text x={a.x1} y={a.y0 - 2} textAnchor="end" {...labelProps(4.8, "ink-3", 0.12)}>
        ■ = {blockSize} SAMPLES
      </text>
    </>
  );
}

export const SegmentedHistogram = defineChart<SegmentedHistogramProps>("SegmentedHistogram", { width: 420, height: 220 }, SegmentedHistogramBody);

/* ========================================================================== */
/*  PolarRose                                                                 */
/* ========================================================================== */

export interface RoseClass {
  label: string;
  /** Share (%) per direction sector, length = sectors. */
  values: number[];
}

export interface PolarRoseProps {
  classes: RoseClass[];
  /** Max radial value (%); defaults to the largest stacked total. */
  max?: number;
  label?: string;
}

const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

function PolarRoseBody({ classes, max, label = "DIRECTIONAL DISTRIBUTION" }: PolarRoseProps) {
  const { width, height } = useGraphic();
  const sw = useStroke();
  const hatch = useHatch({ tone: "ink-2", spacing: 2 });
  const cx = width * 0.4;
  const cy = height / 2 + 6;
  const R = Math.min(cx, height / 2) - 18;
  const n = classes[0]?.values.length ?? 16;
  const totals = Array.from({ length: n }, (_, i) => classes.reduce((s, c) => s + (c.values[i] ?? 0), 0));
  const top = max ?? Math.ceil(Math.max(...totals) / 2) * 2;
  const rings = niceTicks(0, top, 4).filter((v) => v > 0 && v <= top);
  const step = 360 / n;
  const fills = [tone("ink-4"), tone("ink-3"), hatch.fill, tone("ink-2"), tone("accent")];
  const rOf = (v: number) => (v / top) * R;
  const maxDir = totals.reduce((b, v, i) => (v > totals[b] ? i : b), 0);
  return (
    <>
      {hatch.def}
      <ChartHeader title={label} />
      <Sequence mode="sweep" stagger={70} origin={[cx, cy]}>
        <g fill="none" stroke={tone("ink-4")} strokeWidth={sw("hair")}>
          {rings.map((v, i) => (
            <path key={v} d={arcPath(cx, cy, rOf(v), 0, 360)} strokeDasharray={i === rings.length - 1 ? undefined : "1 2"} />
          ))}
          {Array.from({ length: n }, (_, i) => (
            <line key={i} x1={cx} y1={cy} x2={r2(polar(cx, cy, R + 3, i * step)[0])} y2={r2(polar(cx, cy, R + 3, i * step)[1])} />
          ))}
        </g>
        <g>
          {Array.from({ length: n }, (_, i) => {
            let acc = 0;
            return (
              <g key={i}>
                {classes.map((c, k) => {
                  const r0 = rOf(acc);
                  acc += c.values[i] ?? 0;
                  const r1v = rOf(acc);
                  if (r1v - r0 < 0.05) return null;
                  const isTop = k === classes.length - 1;
                  return <path key={k} d={sectorPath(cx, cy, r0, r1v, i * step - step * 0.38, i * step + step * 0.38)} fill={fills[k % fills.length]} stroke={isTop && i === maxDir ? tone("accent") : tone("ink-3")} strokeWidth={sw("hair")} />;
                })}
              </g>
            );
          })}
        </g>
      </Sequence>
      {rings.map((v) => {
        const [x, y] = polar(cx, cy, rOf(v), 22.5 / 2 + 90);
        return (
          <text key={v} x={x} y={y - 2} {...labelProps(4.8, "ink-3", 0.02)}>
            {v}%
          </text>
        );
      })}
      {COMPASS.filter((_, i) => n === 16 || i % (16 / n) === 0).map((d, i) => {
        const a = i * step;
        const [x, y] = polar(cx, cy, R + 10, a);
        const major = i % (n / 4) === 0;
        return (
          <text key={d} x={x} y={y} textAnchor="middle" dominantBaseline="central" {...labelProps(major ? 6.5 : 4.8, major ? "ink" : "ink-3", 0.04)}>
            {d}
          </text>
        );
      })}
      {/* Legend column */}
      <g>
        {classes.map((c, k) => {
          const y = cy - (classes.length * 12) / 2 + k * 12;
          const lx = width - 70;
          return (
            <g key={c.label}>
              <rect x={lx} y={y - 3} width={8} height={6} fill={fills[k % fills.length]} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
              <text x={lx + 12} y={y} dominantBaseline="central" {...labelProps(5.5, "ink-2", 0.08)}>
                {c.label}
              </text>
            </g>
          );
        })}
        <text x={width - 70} y={cy + (classes.length * 12) / 2 + 10} {...labelProps(5, "ink-3", 0.14)}>
          PEAK {COMPASS[Math.round((maxDir * 16) / n) % 16]} {totals[maxDir].toFixed(1)}%
        </text>
      </g>
    </>
  );
}

export const PolarRose = defineChart<PolarRoseProps>("PolarRose", { width: 320, height: 240 }, PolarRoseBody);

/* ========================================================================== */
/*  ScatterPlot                                                               */
/* ========================================================================== */

export interface ScatterDatum {
  x: number;
  y: number;
  ex?: number;
  ey?: number;
}

export interface ScatterPlotProps {
  points: ScatterDatum[];
  xLabel?: string;
  yLabel?: string;
  /** Least-squares fit with 95 % confidence band. */
  fit?: boolean;
  /** Flag residuals beyond k·σ. */
  outlierSigma?: number;
  label?: string;
}

function linreg(pts: ScatterDatum[]) {
  const n = pts.length;
  const mx = mean(pts.map((p) => p.x));
  const my = mean(pts.map((p) => p.y));
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of pts) {
    sxx += (p.x - mx) ** 2;
    sxy += (p.x - mx) * (p.y - my);
    syy += (p.y - my) ** 2;
  }
  const b = sxy / (sxx || 1);
  const a = my - b * mx;
  const resid = pts.map((p) => p.y - (a + b * p.x));
  const se = Math.sqrt(resid.reduce((s, r) => s + r * r, 0) / Math.max(1, n - 2));
  const r2v = (sxy * sxy) / ((sxx * syy) || 1);
  return { a, b, se, mx, sxx, n, r2: r2v, resid };
}

function ScatterPlotBody({ points, xLabel = "X", yLabel = "Y", fit = true, outlierSigma = 2, label = "CORRELATION" }: ScatterPlotProps) {
  const a = usePlotArea([22, 14, 26, 32]);
  const sw = useStroke();
  const draw = useDrawOn();
  const [x0, x1] = extent(points.map((p) => p.x));
  const [y0, y1] = extent(points.map((p) => p.y));
  const px = (x1 - x0) * 0.06;
  const py = (y1 - y0) * 0.1;
  const sx = scaleLinear([x0 - px, x1 + px], [a.x0, a.x1]);
  const sy = scaleLinear([y0 - py, y1 + py], [a.y1, a.y0]);
  const reg = linreg(points);
  const band = Array.from({ length: 41 }, (_, i) => {
    const x = x0 - px + ((x1 - x0 + 2 * px) * i) / 40;
    const yhat = reg.a + reg.b * x;
    const h = 1.96 * reg.se * Math.sqrt(1 / reg.n + (x - reg.mx) ** 2 / (reg.sxx || 1));
    return { x, lo: yhat - h, hi: yhat + h, yhat };
  });
  const bandD = pathOf(band.map((b) => [sx(b.x), sy(b.hi)])) + "L" + pathOf(band.slice().reverse().map((b) => [sx(b.x), sy(b.lo)])).slice(1) + "Z";
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "N", value: `${points.length}` }, { label: "R²", value: reg.r2.toFixed(3), tone: "accent" }, { label: "SLOPE", value: reg.b.toFixed(3) }]} />
      <g stroke={tone("ink-5")} strokeWidth={sw("hair")}>
        {sx.ticks(6).map((v) => (
          <line key={`x${v}`} x1={r2(sx(v))} y1={a.y0} x2={r2(sx(v))} y2={a.y1} strokeDasharray="0.5 2.5" />
        ))}
        {sy.ticks(5).map((v) => (
          <line key={`y${v}`} x1={a.x0} y1={r2(sy(v))} x2={a.x1} y2={r2(sy(v))} strokeDasharray="0.5 2.5" />
        ))}
      </g>
      <PlotCorners a={a} />
      {fit && (
        <g>
          <path d={bandD} fill={tone("accent-3")} opacity={0.5} />
          <path d={pathOf(band.map((b) => [sx(b.x), sy(b.yhat)]))} fill="none" stroke={tone("accent")} strokeWidth={sw("fine")} {...draw(0, 1000)} />
        </g>
      )}
      {points.map((p, i) => {
        const x = sx(p.x);
        const y = sy(p.y);
        const out = fit && Math.abs(reg.resid[i]) > outlierSigma * reg.se;
        return (
          <g key={i}>
            {p.ey !== undefined && <path d={`M${r2(x)} ${r2(sy(p.y - p.ey))}V${r2(sy(p.y + p.ey))}M${r2(x - 1.2)} ${r2(sy(p.y - p.ey))}h2.4M${r2(x - 1.2)} ${r2(sy(p.y + p.ey))}h2.4`} stroke={tone("ink-3")} strokeWidth={sw("hair")} />}
            {p.ex !== undefined && <path d={`M${r2(sx(p.x - p.ex))} ${r2(y)}H${r2(sx(p.x + p.ex))}`} stroke={tone("ink-3")} strokeWidth={sw("hair")} />}
            <rect x={r2(x - 1.3)} y={r2(y - 1.3)} width={2.6} height={2.6} fill={out ? "none" : tone("ink")} stroke={out ? tone("alert") : "none"} strokeWidth={sw("fine")} />
            {out && <circle cx={r2(x)} cy={r2(y)} r={4} fill="none" stroke={tone("alert")} strokeWidth={sw("hair")} />}
          </g>
        );
      })}
      {/* Rug marks */}
      <path d={points.map((p) => `M${r2(sx(p.x))} ${a.y1}v-3`).join("")} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
      <path d={points.map((p) => `M${a.x0} ${r2(sy(p.y))}h3`).join("")} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
      <CoordinateAxis at={a.y1 + 3} range={[a.x0, a.x1]} domain={sx.domain} ticks={6} label={xLabel} tickLength={3} line={false} />
      <CoordinateAxis orientation="left" at={a.x0 - 3} range={[a.y1, a.y0]} domain={sy.domain} ticks={5} tickLength={3} line={false} minorPerMajor={0} />
      <text x={a.x0 + 4} y={a.y0 + 7} {...labelProps(5, "ink-2", 0.16)}>
        ↑ {yLabel}
      </text>
      <Legend x={a.x1 - 2} y={a.y1 - 6} anchor="end" items={[{ label: "FIT", tone: "accent" }, { label: "95% CI", swatch: "box", tone: "accent-3" }, { label: `>${outlierSigma}σ`, tone: "alert", dash: "1 1" }]} />
    </>
  );
}

export const ScatterPlot = defineChart<ScatterPlotProps>("ScatterPlot", { width: 360, height: 240 }, ScatterPlotBody);

/* ========================================================================== */
/*  DeltaComparison                                                           */
/* ========================================================================== */

export interface DeltaItem {
  label: string;
  before: number;
  after: number;
}

export interface DeltaComparisonProps {
  items: DeltaItem[];
  unit?: string;
  beforeLabel?: string;
  afterLabel?: string;
  /** Whether an increase is an improvement (colours the delta). */
  increaseIs?: "good" | "bad";
  sort?: boolean;
  label?: string;
}

function DeltaComparisonBody({ items, unit = "", beforeLabel = "BEFORE", afterLabel = "AFTER", increaseIs = "good", sort = true, label = "DELTA" }: DeltaComparisonProps) {
  const a = usePlotArea([26, 52, 18, 64]);
  const sw = useStroke();
  const act = useActivation();
  const list = sort ? [...items].sort((p, q) => q.after - q.before - (p.after - p.before)) : items;
  const all = list.flatMap((d) => [d.before, d.after]);
  const [lo, hi] = extent(all);
  const pad = (hi - lo) * 0.08;
  const sx = scaleLinear([lo - pad, hi + pad], [a.x0, a.x1]);
  const rowH = a.h / Math.max(1, list.length);
  return (
    <>
      <ChartHeader title={label} />
      <Legend x={a.x0} y={18} items={[{ label: beforeLabel, tone: "ink-3", swatch: "line", dash: "1 1" }, { label: afterLabel, tone: "ink" }]} />
      {sx.ticks(6).map((v) => (
        <g key={v}>
          <line x1={r2(sx(v))} y1={a.y0} x2={r2(sx(v))} y2={a.y1} stroke={tone("ink-5")} strokeWidth={sw("hair")} strokeDasharray="0.5 2.5" />
          <text x={r2(sx(v))} y={a.y1 + 8} textAnchor="middle" {...labelProps(5, "ink-3", 0.02)}>
            {v}
          </text>
        </g>
      ))}
      <text x={a.x1} y={a.y1 + 15} textAnchor="end" {...labelProps(4.8, "ink-3", 0.16)}>
        {unit}
      </text>
      {list.map((d, i) => {
        const y = a.y0 + rowH * (i + 0.5);
        const delta = d.after - d.before;
        const good = increaseIs === "good" ? delta >= 0 : delta <= 0;
        const xb = sx(d.before);
        const xa = sx(d.after);
        const t: Tone = good ? "accent" : "alert";
        return (
          <g key={d.label} {...act(i, 60)}>
            <text x={a.x0 - 8} y={r2(y)} textAnchor="end" dominantBaseline="central" {...labelProps(5.5, "ink-2", 0.1)}>
              {d.label}
            </text>
            <line x1={a.x0} y1={r2(y)} x2={a.x1} y2={r2(y)} stroke={tone("ink-5")} strokeWidth={sw("hair")} />
            <line x1={r2(xb)} y1={r2(y)} x2={r2(xa)} y2={r2(y)} stroke={tone(t)} strokeWidth={sw("regular")} />
            <circle cx={r2(xb)} cy={r2(y)} r={2.2} fill="var(--hx-bg, #07090C)" stroke={tone("ink-2")} strokeWidth={sw("fine")} />
            <path d={`M${r2(xa)} ${r2(y - 2.6)}l2.6 2.6l-2.6 2.6l-2.6 -2.6Z`} fill={tone("ink")} />
            <text x={a.x1 + 6} y={r2(y)} dominantBaseline="central" {...labelProps(6.5, t, 0.02)}>
              {delta >= 0 ? "+" : "−"}
              {Math.abs(delta).toFixed(1)}
            </text>
            <text x={a.x1 + 34} y={r2(y)} dominantBaseline="central" {...labelProps(4.8, "ink-3", 0.02)}>
              {d.before !== 0 ? `${((delta / Math.abs(d.before)) * 100).toFixed(0)}%` : ""}
            </text>
          </g>
        );
      })}
      <line x1={a.x1 + 3} y1={a.y0} x2={a.x1 + 3} y2={a.y1} stroke={tone("ink-4")} strokeWidth={sw("hair")} />
      <text x={a.x1 + 6} y={a.y0 - 4} {...labelProps(4.8, "ink-3", 0.16)}>
        Δ
      </text>
    </>
  );
}

export const DeltaComparison = defineChart<DeltaComparisonProps>("DeltaComparison", { width: 380, height: 220 }, DeltaComparisonBody);

/* ========================================================================== */
/*  CorrelationMatrix                                                         */
/* ========================================================================== */

export interface CorrelationMatrixProps {
  labels: string[];
  /** Symmetric matrix of coefficients in [-1, 1]. */
  matrix: number[][];
  /** |r| at/above this is highlighted. */
  strong?: number;
  label?: string;
}

function CorrelationMatrixBody({ labels, matrix, strong = 0.7, label = "CORRELATION MATRIX" }: CorrelationMatrixProps) {
  const { width, height } = useGraphic();
  const sw = useStroke();
  const act = useActivation();
  const hatch = useHatch({ tone: "ink-2", spacing: 1.8 });
  const n = labels.length;
  const x0 = 52;
  const y0 = 22;
  const size = Math.min(width - x0 - 70, height - y0 - 30);
  const cell = size / n;
  let k = 0;
  return (
    <>
      {hatch.def}
      <ChartHeader title={label} />
      {labels.map((l, i) => (
        <g key={l}>
          <text x={x0 - 5} y={r2(y0 + cell * (i + 0.5))} textAnchor="end" dominantBaseline="central" {...labelProps(5.5, "ink-2", 0.08)}>
            {l}
          </text>
          <text
            x={r2(x0 + cell * (i + 0.5))}
            y={r2(y0 + cell * (i + 0.5))}
            textAnchor="middle"
            dominantBaseline="central"
            {...labelProps(4.8, "ink-3", 0.04)}
          >
            {String(i + 1).padStart(2, "0")}
          </text>
          <text x={r2(x0 + cell * (i + 0.5))} y={y0 + size + 8} textAnchor="middle" {...labelProps(4.8, "ink-3", 0.04)}>
            {String(i + 1).padStart(2, "0")}
          </text>
        </g>
      ))}
      {matrix.map((row, i) =>
        row.map((r, j) => {
          if (j >= i) return null;
          const cx = x0 + cell * (j + 0.5);
          const cy = y0 + cell * (i + 0.5);
          const s = Math.sqrt(Math.abs(r)) * cell * 0.82;
          const isStrong = Math.abs(r) >= strong;
          const neg = r < 0;
          return (
            <g key={`${i}-${j}`} {...act(k++, 12)}>
              <rect x={r2(x0 + cell * j)} y={r2(y0 + cell * i)} width={r2(cell)} height={r2(cell)} fill="none" stroke={tone("ink-5")} strokeWidth={sw("hair")} />
              <rect
                x={r2(cx - s / 2)}
                y={r2(cy - s / 2)}
                width={r2(s)}
                height={r2(s)}
                fill={neg ? hatch.fill : tone(isStrong ? "accent" : "ink-2")}
                stroke={neg ? tone(isStrong ? "accent" : "ink-2") : "none"}
                strokeWidth={sw("fine")}
              />
              {cell > 18 && (
                <text x={r2(cx)} y={r2(cy + cell * 0.36)} textAnchor="middle" {...labelProps(4.2, isStrong ? "ink" : "ink-3", 0)}>
                  {r.toFixed(2).replace("-", "−")}
                </text>
              )}
            </g>
          );
        })
      )}
      {/* Scale legend */}
      <g transform={`translate(${x0 + size + 14} ${y0 + 4})`}>
        {[1, 0.75, 0.5, 0.25, -0.25, -0.5, -0.75, -1].map((v, i) => {
          const s = Math.sqrt(Math.abs(v)) * 9;
          return (
            <g key={v} transform={`translate(0 ${i * 13})`}>
              <rect x={5 - s / 2} y={-s / 2} width={s} height={s} fill={v < 0 ? hatch.fill : tone(Math.abs(v) >= strong ? "accent" : "ink-2")} stroke={v < 0 ? tone("ink-2") : "none"} strokeWidth={sw("fine")} />
              <text x={14} y={0} dominantBaseline="central" {...labelProps(5, "ink-3", 0.02)}>
                {v > 0 ? "+" : "−"}
                {Math.abs(v).toFixed(2)}
              </text>
            </g>
          );
        })}
        <text x={0} y={8 * 13 + 4} {...labelProps(4.8, "ink-3", 0.14)}>
          r · |r|≥{strong}
        </text>
      </g>
    </>
  );
}

export const CorrelationMatrix = defineChart<CorrelationMatrixProps>("CorrelationMatrix", { width: 330, height: 250 }, CorrelationMatrixBody);

