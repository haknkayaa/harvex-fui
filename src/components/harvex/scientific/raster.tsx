"use client";

import * as React from "react";
import { labelProps, tone, useStroke } from "../core/graphic";
import { useActivation } from "../core/motion";
import { clamp, extent, r2 } from "../core/math";
import { CoordinateAxis } from "../geometry/geometry";
import { ChartHeader, defineChart, eng, usePlotArea } from "./base";

/* ========================================================================== */
/*  Spectrogram                                                               */
/* ========================================================================== */

export interface SpectrogramMarker {
  freq: number;
  label: string;
}

export interface SpectrogramProps {
  /** Row-major power matrix: rows = time (oldest first), cols = frequency. */
  data: ArrayLike<number>;
  rows: number;
  cols: number;
  /** Value range mapped onto the colour ramp (default: data extent). */
  domain?: [number, number];
  freqRange?: [number, number];
  /** Total duration in seconds. */
  duration?: number;
  unit?: string;
  markers?: SpectrogramMarker[];
  label?: string;
}

type RGB = [number, number, number];

function parseColor(s: string): RGB {
  const m = s.match(/[\d.]+/g)?.map(Number) ?? [];
  if (s.startsWith("color(")) return [m[0] * 255, m[1] * 255, m[2] * 255];
  return [m[0] ?? 200, m[1] ?? 200, m[2] ?? 200];
}

/** Luminance ramp: background → dim ink → accent → white. Reads in monochrome too. */
function ramp(bg: RGB, ink: RGB, acc: RGB) {
  const stops: [number, RGB][] = [
    [0, bg],
    [0.3, [bg[0] + (ink[0] - bg[0]) * 0.18, bg[1] + (ink[1] - bg[1]) * 0.18, bg[2] + (ink[2] - bg[2]) * 0.18]],
    [0.7, acc],
    [1, ink],
  ];
  return (t: number): RGB => {
    const v = clamp(t, 0, 1);
    for (let i = 1; i < stops.length; i++) {
      if (v <= stops[i][0]) {
        const [t0, c0] = stops[i - 1];
        const [t1, c1] = stops[i];
        const k = (v - t0) / (t1 - t0);
        return [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k];
      }
    }
    return ink;
  };
}

/** Renders a matrix to a data URL on the client, refreshing when its palette changes (canvas is the right tool for dense rasters). */
function useRaster(data: ArrayLike<number>, rows: number, cols: number, domain: [number, number], probe: React.RefObject<SVGGElement | null>) {
  const [url, setUrl] = React.useState<string | null>(null);
  const [scale, setScale] = React.useState<string | null>(null);
  React.useEffect(() => {
    const el = probe.current;
    if (!el) return;
    const render = () => {
      const kids = el.children;
      const read = (i: number) => parseColor(getComputedStyle(kids[i] as Element).color);
      const fn = ramp(read(0), read(1), read(2));
      const cv = document.createElement("canvas");
      cv.width = cols;
      cv.height = rows;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const img = ctx.createImageData(cols, rows);
      const [lo, hi] = domain;
      for (let r = 0; r < rows; r++) {
        // Newest row drawn at the top.
        const src = rows - 1 - r;
        for (let c = 0; c < cols; c++) {
          const [R, G, B] = fn((data[src * cols + c] - lo) / (hi - lo || 1));
          const o = (r * cols + c) * 4;
          img.data[o] = R;
          img.data[o + 1] = G;
          img.data[o + 2] = B;
          img.data[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      setUrl(cv.toDataURL());
      const sc = document.createElement("canvas");
      sc.width = 1;
      sc.height = 64;
      const sctx = sc.getContext("2d");
      if (sctx) {
        const s = sctx.createImageData(1, 64);
        for (let i = 0; i < 64; i++) {
          const [R, G, B] = fn(1 - i / 63);
          s.data.set([R, G, B, 255], i * 4);
        }
        sctx.putImageData(s, 0, 0);
        setScale(sc.toDataURL());
      }
    };
    render();
    const observer = new MutationObserver(render);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
    observer.observe(el.closest("svg") ?? el, { attributes: true, attributeFilter: ["style"] });
    return () => observer.disconnect();
  }, [data, rows, cols, domain, probe]);
  return { url, scale };
}

function SpectrogramBody({ data, rows, cols, domain, freqRange = [0, 24000], duration = 6.4, unit = "dB", markers = [], label = "SPECTROGRAM" }: SpectrogramProps) {
  const a = usePlotArea([20, 40, 24, 30]);
  const sw = useStroke();
  const probe = React.useRef<SVGGElement>(null);
  const dom = React.useMemo<[number, number]>(() => domain ?? extent(Array.from(data)), [domain, data]);
  const { url, scale } = useRaster(data, rows, cols, dom, probe);
  const fx = (f: number) => a.x0 + ((f - freqRange[0]) / (freqRange[1] - freqRange[0])) * a.w;
  const sbX = a.x1 + 12;
  return (
    <>
      <g ref={probe} aria-hidden="true">
        <g style={{ color: "var(--hx-bg, #07090C)" }} />
        <g style={{ color: tone("ink") }} />
        <g style={{ color: tone("accent") }} />
      </g>
      <ChartHeader title={label} readouts={[{ label: "BINS", value: `${cols}×${rows}` }, { label: "Δt", value: `${eng(duration / rows, 0)}s` }]} />
      {url ? (
        <image href={url} x={a.x0} y={a.y0} width={a.w} height={a.h} preserveAspectRatio="none" style={{ imageRendering: "pixelated" }} />
      ) : (
        <rect x={a.x0} y={a.y0} width={a.w} height={a.h} fill={tone("ink-5")} />
      )}
      <rect x={a.x0} y={a.y0} width={a.w} height={a.h} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />
      {markers.map((m) => (
        <g key={m.label}>
          <line x1={r2(fx(m.freq))} y1={a.y0} x2={r2(fx(m.freq))} y2={a.y1} stroke={tone("ink")} strokeWidth={sw("hair")} strokeDasharray="2 2" opacity={0.7} />
          <path d={`M${r2(fx(m.freq) - 2.5)} ${a.y0 - 5}h5l-2.5 3.5Z`} fill={tone("ink")} />
          <text x={r2(fx(m.freq) + 4)} y={a.y0 - 2} {...labelProps(5, "ink-2", 0.1)}>
            {m.label}
          </text>
        </g>
      ))}
      <CoordinateAxis at={a.y1} range={[a.x0, a.x1]} domain={[freqRange[0] / 1000, freqRange[1] / 1000]} ticks={8} label="kHz" tickLength={3} line={false} />
      <CoordinateAxis orientation="left" at={a.x0} range={[a.y0, a.y1]} domain={[0, duration]} ticks={4} format={(v) => (v === 0 ? "NOW" : `−${v}`)} label="s" tickLength={3} line={false} />
      {/* Colour scale */}
      {scale && <image href={scale} x={sbX} y={a.y0} width={5} height={a.h} preserveAspectRatio="none" />}
      <rect x={sbX} y={a.y0} width={5} height={a.h} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />
      {[0, 0.25, 0.5, 0.75, 1].map((k) => (
        <g key={k}>
          <line x1={sbX + 5} y1={r2(a.y0 + a.h * (1 - k))} x2={sbX + 8} y2={r2(a.y0 + a.h * (1 - k))} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
          <text x={sbX + 10} y={r2(a.y0 + a.h * (1 - k))} dominantBaseline="central" {...labelProps(5, "ink-3", 0.02)}>
            {(dom[0] + (dom[1] - dom[0]) * k).toFixed(0)}
          </text>
        </g>
      ))}
      <text x={sbX} y={a.y0 - 4} {...labelProps(5, "ink-3", 0.14)}>
        {unit}
      </text>
    </>
  );
}

export const Spectrogram = defineChart<SpectrogramProps>("Spectrogram", { width: 440, height: 240 }, SpectrogramBody);

/* ========================================================================== */
/*  DotMatrixHeatmap                                                          */
/* ========================================================================== */

export interface DotMatrixHeatmapProps {
  rows: string[];
  columns: string[];
  /** values[row][column] */
  values: number[][];
  min?: number;
  max?: number;
  /** Values at/above this are flagged with the accent and a ring. */
  threshold?: number;
  unit?: string;
  label?: string;
}

function DotMatrixHeatmapBody({ rows, columns, values, min, max, threshold, unit = "", label = "DENSITY MATRIX" }: DotMatrixHeatmapProps) {
  const a = usePlotArea([22, 40, 22, 40]);
  const sw = useStroke();
  const act = useActivation();
  const flat = values.flat();
  const lo = min ?? Math.min(...flat);
  const hi = max ?? Math.max(...flat);
  const cw = a.w / columns.length;
  const ch = a.h / rows.length;
  const rmax = Math.min(cw, ch) * 0.42;
  const k = (v: number) => clamp((v - lo) / (hi - lo || 1), 0, 1);
  const rowSum = values.map((r) => r.reduce((s, v) => s + v, 0));
  const colSum = columns.map((_, j) => values.reduce((s, r) => s + (r[j] ?? 0), 0));
  const maxRow = Math.max(...rowSum);
  const maxCol = Math.max(...colSum);
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "RANGE", value: `${lo.toFixed(0)}–${hi.toFixed(0)}${unit}` }]} />
      {values.map((row, i) =>
        row.map((v, j) => {
          const x = a.x0 + cw * (j + 0.5);
          const y = a.y0 + ch * (i + 0.5);
          const hot = threshold !== undefined && v >= threshold;
          const r = 0.5 + rmax * Math.sqrt(k(v));
          return (
            <g key={`${i}-${j}`} {...act(i * row.length + j, 4)}>
              <circle cx={r2(x)} cy={r2(y)} r={0.45} fill={tone("ink-4")} />
              <circle cx={r2(x)} cy={r2(y)} r={r2(r)} fill={tone(hot ? "accent" : "ink-2")} opacity={hot ? 1 : 0.35 + k(v) * 0.6} />
              {hot && <circle cx={r2(x)} cy={r2(y)} r={r2(r + 1.8)} fill="none" stroke={tone("accent")} strokeWidth={sw("hair")} />}
            </g>
          );
        })
      )}
      {rows.map((r, i) => (
        <text key={i} x={a.x0 - 6} y={r2(a.y0 + ch * (i + 0.5))} textAnchor="end" dominantBaseline="central" {...labelProps(5.5, "ink-3", 0.12)}>
          {r}
        </text>
      ))}
      {columns.map((c, j) => (
        <text key={j} x={r2(a.x0 + cw * (j + 0.5))} y={a.y1 + 8} textAnchor="middle" {...labelProps(5, "ink-3", 0.06)}>
          {c}
        </text>
      ))}
      {/* Marginal totals */}
      {rowSum.map((s, i) => (
        <rect key={i} x={a.x1 + 6} y={r2(a.y0 + ch * (i + 0.5) - 1.2)} width={r2((s / maxRow) * 26)} height={2.4} fill={tone(s === maxRow ? "accent" : "ink-3")} />
      ))}
      {colSum.map((s, j) => (
        <rect key={j} x={r2(a.x0 + cw * (j + 0.5) - 1.2)} y={a.y0 - 4 - r2((s / maxCol) * 12)} width={2.4} height={r2((s / maxCol) * 12)} fill={tone(s === maxCol ? "accent" : "ink-4")} />
      ))}
      <line x1={a.x1 + 5} y1={a.y0} x2={a.x1 + 5} y2={a.y1} stroke={tone("ink-4")} strokeWidth={sw("hair")} />
      <text x={a.x1 + 6} y={a.y1 + 8} {...labelProps(4.8, "ink-3", 0.14)}>
        Σ ROW
      </text>
    </>
  );
}

export const DotMatrixHeatmap = defineChart<DotMatrixHeatmapProps>("DotMatrixHeatmap", { width: 420, height: 220 }, DotMatrixHeatmapBody);

