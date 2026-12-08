"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useGraphic, useStroke, type GraphicProps, type Tone } from "../core/graphic";
import { r2 } from "../core/math";

/** Frame props every scientific chart forwards to its <Graphic>. */
export type ChartFrameProps = Pick<
  GraphicProps,
  "size" | "fluid" | "x" | "y" | "accent" | "monochrome" | "strokeScale" | "animate" | "title" | "className" | "style"
> & {
  /** Coordinate-space width (user units). */
  width?: number;
  /** Coordinate-space height (user units). */
  height?: number;
};

const FRAME_KEYS = ["size", "fluid", "x", "y", "accent", "monochrome", "strokeScale", "animate", "title", "className", "style", "width", "height"] as const;

/**
 * Builds a chart component whose body renders inside its own <Graphic>, so
 * hooks see the chart's strokeScale / motion. `width`/`height` set the
 * coordinate space (the body reads them via useGraphic()); display size
 * defaults to 1.2× for legible 5–7 unit technical type.
 */
export function defineChart<P extends object>(name: string, dims: { width: number; height: number }, Body: (p: P) => React.ReactNode) {
  function Chart(props: P & ChartFrameProps) {
    const frame: Record<string, unknown> = {};
    const rest: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(props)) {
      if ((FRAME_KEYS as readonly string[]).includes(k)) frame[k] = v;
      else rest[k] = v;
    }
    const f = frame as ChartFrameProps;
    const w = f.width ?? dims.width;
    const h = f.height ?? dims.height;
    return (
      <Graphic {...f} width={w} height={h} size={f.size ?? (f.fluid ? undefined : Math.round(w * 1.2))} title={f.title ?? name}>
        <Body {...(rest as P)} />
      </Graphic>
    );
  }
  Chart.displayName = name;
  return Chart;
}

export interface PlotArea {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  w: number;
  h: number;
}

/** Plot rectangle inside the Graphic after margins [top, right, bottom, left]. */
export function usePlotArea(m: [number, number, number, number] = [22, 14, 22, 30]): PlotArea {
  const { width, height } = useGraphic();
  const [t, r, b, l] = m;
  return { x0: l, y0: t, x1: width - r, y1: height - b, w: width - l - r, h: height - t - b };
}

/** Title line: label at left, readouts right-aligned. */
export function ChartHeader({ title, readouts = [], y = 9 }: { title?: string; readouts?: { label: string; value: string; tone?: Tone }[]; y?: number }) {
  const { width } = useGraphic();
  let x = width - 4;
  const items: React.ReactNode[] = [];
  for (let i = readouts.length - 1; i >= 0; i--) {
    const r = readouts[i];
    const vw = r.value.length * 3.9;
    items.push(
      <g key={r.label}>
        <text x={x} y={y} textAnchor="end" {...labelProps(6.5, r.tone ?? "ink", 0.04)}>
          {r.value}
        </text>
        <text x={x - vw - 3} y={y} textAnchor="end" {...labelProps(5, "ink-3", 0.16)}>
          {r.label}
        </text>
      </g>
    );
    x -= vw + r.label.length * 3.8 + 12;
  }
  return (
    <g>
      {title && (
        <text x={4} y={y} {...labelProps(5.5, "ink-2", 0.22)}>
          {title}
        </text>
      )}
      {items}
    </g>
  );
}

/** Open frame around the plot: corner ticks only, optional hairline baseline. */
export function PlotCorners({ a, size = 5, t = "ink-3" }: { a: PlotArea; size?: number; t?: Tone }) {
  const sw = useStroke();
  const { x0, y0, x1, y1 } = a;
  return (
    <path
      d={`M${x0} ${y0 + size}V${y0}H${x0 + size}M${x1 - size} ${y0}H${x1}V${y0 + size}M${x1} ${y1 - size}V${y1}H${x1 - size}M${x0 + size} ${y1}H${x0}V${y1 - size}`}
      fill="none"
      stroke={tone(t)}
      strokeWidth={sw("fine")}
    />
  );
}

/** Horizontal legend row. */
export function Legend({ x, y, items, anchor = "start" }: { x: number; y: number; items: { label: string; tone?: Tone; dash?: string; swatch?: "line" | "box" | "hatch"; fill?: string }[]; anchor?: "start" | "end" }) {
  const sw = useStroke();
  const widths = items.map((it) => 12 + it.label.length * 3.6 + 8);
  const total = widths.reduce((a, b) => a + b, 0);
  let cx = anchor === "end" ? x - total : x;
  return (
    <g>
      {items.map((it, i) => {
        const gx = cx;
        cx += widths[i];
        return (
          <g key={it.label}>
            {it.swatch === "box" || it.swatch === "hatch" ? (
              <rect x={gx} y={y - 2.5} width={7} height={5} fill={it.fill ?? tone(it.tone ?? "ink")} stroke={it.swatch === "hatch" ? tone(it.tone ?? "ink-2") : "none"} strokeWidth={sw("hair")} />
            ) : (
              <line x1={gx} y1={y} x2={gx + 8} y2={y} stroke={tone(it.tone ?? "ink")} strokeWidth={sw("light")} strokeDasharray={it.dash} />
            )}
            <text x={gx + 11} y={y} dominantBaseline="central" {...labelProps(5, "ink-3", 0.14)}>
              {it.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** Numeric formatting with engineering prefixes. */
export function eng(v: number, digits = 1): string {
  const a = Math.abs(v);
  const units: [number, string][] = [
    [1e9, "G"],
    [1e6, "M"],
    [1e3, "k"],
    [1, ""],
    [1e-3, "m"],
    [1e-6, "µ"],
  ];
  for (const [k, u] of units) if (a >= k) return `${(v / k).toFixed(a / k >= 100 ? 0 : digits)}${u}`;
  return v.toFixed(digits);
}

export const pathOf = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${r2(p[0])} ${r2(p[1])}`).join("");
