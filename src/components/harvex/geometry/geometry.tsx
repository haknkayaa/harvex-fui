"use client";

import * as React from "react";
import { r2, scaleLinear, type Vec2 } from "../core/math";
import { labelProps, tone, useStroke, type PrimitiveBase, type Tone } from "../core/graphic";
import { DataFlow } from "../core/motion";

/* -------------------------------------------------------------------------- */
/*  End caps shared by line-like primitives                                   */
/* -------------------------------------------------------------------------- */

export type LineCap = "none" | "tick" | "dot" | "arrow" | "open-arrow" | "ring" | "bar";

function capPath(cap: LineCap, x: number, y: number, angle: number, size: number) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const rot = (dx: number, dy: number): Vec2 => [x + dx * ca - dy * sa, y + dx * sa + dy * ca];
  switch (cap) {
    case "tick": {
      const [a, b] = [rot(0, -size), rot(0, size)];
      return { d: `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`, fill: false };
    }
    case "bar": {
      const [a, b] = [rot(0, -size * 1.6), rot(0, size * 1.6)];
      return { d: `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`, fill: false };
    }
    case "arrow": {
      const [a, b] = [rot(-size * 2, -size * 0.8), rot(-size * 2, size * 0.8)];
      return { d: `M${r2(x)} ${r2(y)}L${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}Z`, fill: true };
    }
    case "open-arrow": {
      const [a, b] = [rot(-size * 1.8, -size), rot(-size * 1.8, size)];
      return { d: `M${r2(a[0])} ${r2(a[1])}L${r2(x)} ${r2(y)}L${r2(b[0])} ${r2(b[1])}`, fill: false };
    }
    default:
      return null;
  }
}

function Cap({ cap, x, y, angle, size, color, sw }: { cap: LineCap; x: number; y: number; angle: number; size: number; color: string; sw: number }) {
  if (cap === "none") return null;
  if (cap === "dot") return <circle cx={x} cy={y} r={size * 0.55} fill={color} />;
  if (cap === "ring") return <circle cx={x} cy={y} r={size * 0.8} fill="none" stroke={color} strokeWidth={sw} />;
  const p = capPath(cap, x, y, angle, size);
  if (!p) return null;
  return <path d={p.d} fill={p.fill ? color : "none"} stroke={p.fill ? "none" : color} strokeWidth={sw} />;
}

/* -------------------------------------------------------------------------- */
/*  TechnicalLine                                                             */
/* -------------------------------------------------------------------------- */

export interface TechnicalLineProps extends PrimitiveBase {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  startCap?: LineCap;
  endCap?: LineCap;
  capSize?: number;
  dash?: string;
  label?: string;
  /** 0–1 position of the label along the line. */
  labelAt?: number;
}

export function TechnicalLine({
  x1, y1, x2, y2, startCap = "none", endCap = "none", capSize = 2.5, dash, label, labelAt = 0.5,
  tone: t = "ink-2", weight, opacity = 1, className,
}: TechnicalLineProps) {
  const sw = useStroke();
  const c = tone(t);
  const w = sw(weight, "fine");
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const lx = x1 + (x2 - x1) * labelAt;
  const ly = y1 + (y2 - y1) * labelAt;
  const deg = (ang * 180) / Math.PI;
  const upright = deg > 90 || deg < -90 ? deg + 180 : deg;
  return (
    <g className={className} opacity={opacity}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeDasharray={dash} />
      <Cap cap={startCap} x={x1} y={y1} angle={ang + Math.PI} size={capSize} color={c} sw={w} />
      <Cap cap={endCap} x={x2} y={y2} angle={ang} size={capSize} color={c} sw={w} />
      {label && (
        <text x={lx} y={ly - 3} textAnchor="middle" transform={`rotate(${r2(upright)} ${r2(lx)} ${r2(ly)})`} {...labelProps(6, "ink-2")}>
          {label}
        </text>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  MeasurementLine                                                           */
/* -------------------------------------------------------------------------- */

export interface MeasurementLineProps extends PrimitiveBase {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Perpendicular offset of the dimension line from the measured points. */
  offset?: number;
  label?: string;
  unit?: string;
  /** Value to print; defaults to the measured length in user units. */
  value?: number;
  digits?: number;
  cap?: "arrow" | "tick" | "open-arrow";
}

/** Engineering dimension: extension lines, dimension line, centred value with a gap. */
export function MeasurementLine({
  x1, y1, x2, y2, offset = 10, label, unit = "", value, digits = 1, cap = "tick",
  tone: t = "ink-2", weight, opacity = 1, className,
}: MeasurementLineProps) {
  const sw = useStroke();
  const c = tone(t);
  const w = sw(weight, "hair");
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const ax = x1 + nx * offset;
  const ay = y1 + ny * offset;
  const bx = x2 + nx * offset;
  const by = y2 + ny * offset;
  const ang = Math.atan2(dy, dx);
  const deg = (ang * 180) / Math.PI;
  const upright = deg > 90 || deg <= -90 ? deg + 180 : deg;
  const text = label ?? `${(value ?? len).toFixed(digits)}${unit}`;
  const gap = Math.min(len * 0.45, text.length * 2.6 + 4);
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const ext = Math.sign(offset) || 1;
  return (
    <g className={className} opacity={opacity} fill="none" stroke={c} strokeWidth={w}>
      <line x1={x1 + nx * 2 * ext} y1={y1 + ny * 2 * ext} x2={ax + nx * 3 * ext} y2={ay + ny * 3 * ext} />
      <line x1={x2 + nx * 2 * ext} y1={y2 + ny * 2 * ext} x2={bx + nx * 3 * ext} y2={by + ny * 3 * ext} />
      <line x1={ax} y1={ay} x2={mx - (dx / len) * gap} y2={my - (dy / len) * gap} />
      <line x1={mx + (dx / len) * gap} y1={my + (dy / len) * gap} x2={bx} y2={by} />
      <Cap cap={cap} x={ax} y={ay} angle={ang + Math.PI} size={2.4} color={c} sw={w * 1.4} />
      <Cap cap={cap} x={bx} y={by} angle={ang} size={2.4} color={c} sw={w * 1.4} />
      <text
        x={mx}
        y={my}
        textAnchor="middle"
        dominantBaseline="central"
        stroke="none"
        transform={`rotate(${r2(upright)} ${r2(mx)} ${r2(my)})`}
        {...labelProps(6.5, "ink")}
      >
        {text}
      </text>
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  CornerBracket / OpenFrame / BrokenFrame / ChamferedFrame                  */
/* -------------------------------------------------------------------------- */

export type Corner = "tl" | "tr" | "bl" | "br";

export interface CornerBracketProps extends PrimitiveBase {
  x: number;
  y: number;
  corner?: Corner;
  size?: number;
  /** Second, offset bracket for a doubled registration corner. */
  double?: boolean;
}

export function CornerBracket({ x, y, corner = "tl", size = 8, double, tone: t = "ink-2", weight, opacity = 1, className }: CornerBracketProps) {
  const sw = useStroke();
  const sx = corner === "tl" || corner === "bl" ? 1 : -1;
  const sy = corner === "tl" || corner === "tr" ? 1 : -1;
  const d = (o: number, s: number) => `M${x + sx * o} ${y + sy * (o + s)}V${y + sy * o}H${x + sx * (o + s)}`;
  return (
    <g className={className} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "light")} opacity={opacity}>
      <path d={d(0, size)} />
      {double && <path d={d(2.5, size * 0.45)} strokeWidth={sw(weight, "hair")} />}
    </g>
  );
}

export interface FrameBase extends PrimitiveBase {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface OpenFrameProps extends FrameBase {
  size?: number;
  /** Mid-side index ticks. */
  sideTicks?: boolean;
  double?: boolean;
}

/** Four registration corners and optional mid-side ticks — a frame implied, not drawn. */
export function OpenFrame({ x, y, width, height, size = 8, sideTicks = false, double, tone: t = "ink-2", weight, opacity = 1, className }: OpenFrameProps) {
  const sw = useStroke();
  return (
    <g className={className} opacity={opacity}>
      <CornerBracket x={x} y={y} corner="tl" size={size} tone={t} weight={weight} double={double} />
      <CornerBracket x={x + width} y={y} corner="tr" size={size} tone={t} weight={weight} double={double} />
      <CornerBracket x={x} y={y + height} corner="bl" size={size} tone={t} weight={weight} double={double} />
      <CornerBracket x={x + width} y={y + height} corner="br" size={size} tone={t} weight={weight} double={double} />
      {sideTicks && (
        <path
          d={`M${x + width / 2} ${y}v3M${x + width / 2} ${y + height}v-3M${x} ${y + height / 2}h3M${x + width} ${y + height / 2}h-3`}
          stroke={tone(t)}
          strokeWidth={sw(weight, "fine")}
        />
      )}
    </g>
  );
}

export interface FrameGap {
  side: "top" | "right" | "bottom" | "left";
  /** Gap start (0–1 along the side) and length in user units. */
  at: number;
  length: number;
  label?: string;
}

export interface BrokenFrameProps extends FrameBase {
  gaps?: FrameGap[];
  /** Small serifs at each break. */
  serifs?: boolean;
}

/** Rectangle interrupted where labels or data break through it. */
export function BrokenFrame({ x, y, width, height, gaps = [{ side: "top", at: 0.06, length: 60 }], serifs = true, tone: t = "ink-3", weight, opacity = 1, className }: BrokenFrameProps) {
  const sw = useStroke();
  const sides = {
    top: { p: [x, y] as Vec2, v: [1, 0] as Vec2, len: width, n: [0, 1] as Vec2 },
    right: { p: [x + width, y] as Vec2, v: [0, 1] as Vec2, len: height, n: [-1, 0] as Vec2 },
    bottom: { p: [x + width, y + height] as Vec2, v: [-1, 0] as Vec2, len: width, n: [0, -1] as Vec2 },
    left: { p: [x, y + height] as Vec2, v: [0, -1] as Vec2, len: height, n: [1, 0] as Vec2 },
  };
  let d = "";
  const labels: React.ReactNode[] = [];
  (Object.keys(sides) as (keyof typeof sides)[]).forEach((k) => {
    const s = sides[k];
    const gs = gaps
      .filter((g) => g.side === k)
      .map((g) => {
        const at = k === "bottom" || k === "left" ? 1 - g.at : g.at;
        const a = at * s.len - (k === "bottom" || k === "left" ? g.length : 0);
        return { a, b: a + g.length, label: g.label };
      })
      .sort((p, q) => p.a - q.a);
    let cur = 0;
    const pt = (u: number): Vec2 => [s.p[0] + s.v[0] * u, s.p[1] + s.v[1] * u];
    for (const g of gs) {
      const [ax, ay] = pt(cur);
      const [bx, by] = pt(g.a);
      d += `M${r2(ax)} ${r2(ay)}L${r2(bx)} ${r2(by)}`;
      if (serifs) {
        const [ex, ey] = pt(g.b);
        d += `M${r2(bx)} ${r2(by)}l${s.n[0] * 3} ${s.n[1] * 3}M${r2(ex)} ${r2(ey)}l${s.n[0] * 3} ${s.n[1] * 3}`;
      }
      if (g.label) {
        const [mx, my] = pt((g.a + g.b) / 2);
        labels.push(
          <text key={`${k}${g.a}`} x={mx} y={my} textAnchor="middle" dominantBaseline="central" {...labelProps(6.5, "ink-2", 0.18)}>
            {g.label}
          </text>
        );
      }
      cur = g.b;
    }
    const [ax, ay] = pt(cur);
    const [bx, by] = pt(s.len);
    d += `M${r2(ax)} ${r2(ay)}L${r2(bx)} ${r2(by)}`;
  });
  return (
    <g className={className} opacity={opacity}>
      <path d={d} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")} />
      {labels}
    </g>
  );
}

export interface ChamferedFrameProps extends FrameBase {
  /** Chamfer per corner [tl, tr, br, bl]. */
  chamfer?: number | [number, number, number, number];
  /** Inner offset outline. */
  inset?: number;
  /** Tab notch on the top edge: start (0–1) and width. */
  tab?: { at: number; width: number; depth?: number };
  fill?: Tone;
}

export function ChamferedFrame({ x, y, width, height, chamfer = [0, 10, 0, 10], inset, tab, fill = "none", tone: t = "ink-3", weight, opacity = 1, className }: ChamferedFrameProps) {
  const sw = useStroke();
  const path = (ox: number, oy: number, w: number, h: number, k: number) => {
    const [a, b, c, d] = (typeof chamfer === "number" ? [chamfer, chamfer, chamfer, chamfer] : chamfer).map((v) => Math.max(0, v - k * 0.4));
    let top = `M${ox + a} ${oy}`;
    if (tab && k === 0) {
      const tx = ox + w * tab.at;
      const dep = tab.depth ?? 3;
      top += `H${tx}L${tx + dep} ${oy + dep}H${tx + tab.width - dep}L${tx + tab.width} ${oy}`;
    }
    return `${top}H${ox + w - b}L${ox + w} ${oy + b}V${oy + h - c}L${ox + w - c} ${oy + h}H${ox + d}L${ox} ${oy + h - d}V${oy + a}Z`;
  };
  return (
    <g className={className} opacity={opacity}>
      <path d={path(x, y, width, height, 0)} fill={tone(fill)} stroke={tone(t)} strokeWidth={sw(weight, "fine")} />
      {inset !== undefined && (
        <path d={path(x + inset, y + inset, width - inset * 2, height - inset * 2, inset)} fill="none" stroke={tone("ink-5")} strokeWidth={sw(weight, "hair")} />
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  AnnotationConnector / TechnicalCallout                                    */
/* -------------------------------------------------------------------------- */

export interface AnnotationConnectorProps extends PrimitiveBase {
  /** Anchor on the subject. */
  x: number;
  y: number;
  /** Elbow point and label shelf end. */
  elbow: Vec2;
  shelf?: number;
  anchor?: "dot" | "ring" | "cross" | "none";
}

/** Leader line: anchor → elbow → horizontal shelf. */
export function AnnotationConnector({ x, y, elbow, shelf = 30, anchor = "ring", tone: t = "ink-2", weight, opacity = 1, className }: AnnotationConnectorProps) {
  const sw = useStroke();
  const c = tone(t);
  const dir = elbow[0] >= x ? 1 : -1;
  return (
    <g className={className} opacity={opacity} fill="none" stroke={c} strokeWidth={sw(weight, "hair")}>
      <path d={`M${x} ${y}L${elbow[0]} ${elbow[1]}H${elbow[0] + dir * shelf}`} />
      {anchor === "dot" && <circle cx={x} cy={y} r={1.4} fill={c} stroke="none" />}
      {anchor === "ring" && (
        <>
          <circle cx={x} cy={y} r={2.6} />
          <circle cx={x} cy={y} r={0.7} fill={c} stroke="none" />
        </>
      )}
      {anchor === "cross" && <path d={`M${x - 3} ${y}h6M${x} ${y - 3}v6`} />}
    </g>
  );
}

export interface TechnicalCalloutProps extends AnnotationConnectorProps {
  title: string;
  value?: string;
  note?: string;
}

export function TechnicalCallout({ x, y, elbow, shelf = 56, title, value, note, anchor = "ring", tone: t = "ink-2", weight, opacity = 1, className }: TechnicalCalloutProps) {
  const dir = elbow[0] >= x ? 1 : -1;
  const tx = dir > 0 ? elbow[0] + 2 : elbow[0] - 2;
  const anchorText = dir > 0 ? "start" : "end";
  return (
    <g className={className} opacity={opacity}>
      <AnnotationConnector x={x} y={y} elbow={elbow} shelf={shelf} anchor={anchor} tone={t} weight={weight} />
      <text x={tx} y={elbow[1] - 3} textAnchor={anchorText} {...labelProps(6, "ink-3", 0.18)}>
        {title}
      </text>
      {value && (
        <text x={tx} y={elbow[1] + 9} textAnchor={anchorText} {...labelProps(9, "ink", 0.02)}>
          {value}
        </text>
      )}
      {note && (
        <text x={tx} y={elbow[1] + 17} textAnchor={anchorText} {...labelProps(5.5, "ink-3")}>
          {note}
        </text>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  GeometryGrid / DotMatrix / HexGrid                                        */
/* -------------------------------------------------------------------------- */

export interface GeometryGridProps extends FrameBase {
  cell?: number;
  /** Every Nth line is major. */
  major?: number;
  /** Cross marks at major intersections instead of continuous major lines. */
  crosses?: boolean;
}

export function GeometryGrid({ x, y, width, height, cell = 10, major = 5, crosses = false, tone: t = "ink-5", weight, opacity = 1, className }: GeometryGridProps) {
  const sw = useStroke();
  let minor = "";
  let maj = "";
  const nx = Math.floor(width / cell);
  const ny = Math.floor(height / cell);
  for (let i = 0; i <= nx; i++) {
    const px = r2(x + i * cell);
    if (i % major === 0) maj += `M${px} ${y}V${y + height}`;
    else minor += `M${px} ${y}V${y + height}`;
  }
  for (let j = 0; j <= ny; j++) {
    const py = r2(y + j * cell);
    if (j % major === 0) maj += `M${x} ${py}H${x + width}`;
    else minor += `M${x} ${py}H${x + width}`;
  }
  let cross = "";
  if (crosses)
    for (let i = 0; i <= nx; i += major)
      for (let j = 0; j <= ny; j += major) cross += `M${x + i * cell - 2.5} ${y + j * cell}h5M${x + i * cell} ${y + j * cell - 2.5}v5`;
  return (
    <g className={className} opacity={opacity} fill="none">
      <path d={minor} stroke={tone(t)} strokeWidth={sw(weight, "hair")} />
      {!crosses && <path d={maj} stroke={tone("ink-4")} strokeWidth={sw(weight, "hair")} />}
      {crosses && <path d={cross} stroke={tone("ink-3")} strokeWidth={sw(weight, "hair")} />}
    </g>
  );
}

export interface DotMatrixProps extends FrameBase {
  spacing?: number;
  r?: number;
  /** Per-dot value 0–1 (column, row) → radius/opacity modulation. */
  value?: (col: number, row: number) => number;
  /** How the value is shown. */
  encode?: "radius" | "opacity" | "threshold";
  threshold?: number;
  activeTone?: Tone;
}

export function DotMatrix({ x, y, width, height, spacing = 6, r = 0.7, value, encode = "radius", threshold = 0.5, activeTone = "accent", tone: t = "ink-4", opacity = 1, className }: DotMatrixProps) {
  const cols = Math.floor(width / spacing) + 1;
  const rows = Math.floor(height / spacing) + 1;
  const base: React.ReactNode[] = [];
  let plain = "";
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const px = r2(x + i * spacing);
      const py = r2(y + j * spacing);
      if (!value) {
        plain += `M${px - r} ${py}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
        continue;
      }
      const v = Math.max(0, Math.min(1, value(i, j)));
      if (encode === "radius") {
        const rr = r * 0.4 + r * 1.6 * v;
        base.push(<circle key={`${i}-${j}`} cx={px} cy={py} r={r2(rr)} fill={tone(v > threshold ? activeTone : t)} />);
      } else if (encode === "opacity") {
        base.push(<circle key={`${i}-${j}`} cx={px} cy={py} r={r} fill={tone(activeTone)} opacity={0.08 + v * 0.92} />);
      } else {
        base.push(<circle key={`${i}-${j}`} cx={px} cy={py} r={v > threshold ? r * 1.4 : r * 0.7} fill={tone(v > threshold ? activeTone : t)} />);
      }
    }
  }
  return (
    <g className={className} opacity={opacity}>
      {plain && <path d={plain} fill={tone(t)} />}
      {base}
    </g>
  );
}

export interface HexGridProps extends FrameBase {
  /** Hex circumradius. */
  size?: number;
  /** Per-cell value 0–1 → inner fill scale. */
  value?: (col: number, row: number) => number;
  activeTone?: Tone;
}

export function HexGrid({ x, y, width, height, size = 8, value, activeTone = "accent", tone: t = "ink-4", weight, opacity = 1, className }: HexGridProps) {
  const sw = useStroke();
  const w = Math.sqrt(3) * size;
  const hgt = 1.5 * size;
  const cols = Math.ceil(width / w);
  const rows = Math.ceil(height / hgt);
  const hex = (cx: number, cy: number, s: number) => {
    let d = "";
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k - Math.PI / 2;
      d += `${k ? "L" : "M"}${r2(cx + s * Math.cos(a))} ${r2(cy + s * Math.sin(a))}`;
    }
    return d + "Z";
  };
  let outline = "";
  const fills: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const cx = x + i * w + (j % 2 ? w / 2 : 0) + w / 2;
      const cy = y + j * hgt + size;
      if (cx + w / 2 > x + width + 0.1 || cy + size > y + height + 0.1) continue;
      outline += hex(cx, cy, size);
      const v = value?.(i, j) ?? 0;
      if (v > 0.02) fills.push(<path key={`${i}-${j}`} d={hex(cx, cy, size * 0.78 * Math.min(1, v))} fill={tone(activeTone)} opacity={0.25 + v * 0.75} />);
    }
  }
  return (
    <g className={className} opacity={opacity}>
      <path d={outline} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")} />
      {fills}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  ReferenceMarker / Crosshair / RegistrationMark / AlignmentGuide           */
/* -------------------------------------------------------------------------- */

export interface PointBase extends PrimitiveBase {
  x: number;
  y: number;
  size?: number;
}

export interface ReferenceMarkerProps extends PointBase {
  label?: string;
  variant?: "datum" | "triangle" | "square" | "target";
}

/** Labelled datum point (engineering reference: A, B, C …). */
export function ReferenceMarker({ x, y, size = 6, label, variant = "datum", tone: t = "ink", weight, opacity = 1, className }: ReferenceMarkerProps) {
  const sw = useStroke();
  const c = tone(t);
  const w = sw(weight, "fine");
  let shape: React.ReactNode;
  if (variant === "datum") {
    shape = (
      <>
        <circle cx={x} cy={y} r={size} fill="none" stroke={c} strokeWidth={w} />
        <path d={`M${x - size} ${y}A${size} ${size} 0 0 1 ${x} ${y - size}V${y}Z M${x + size} ${y}A${size} ${size} 0 0 1 ${x} ${y + size}V${y}Z`} fill={c} />
      </>
    );
  } else if (variant === "triangle") {
    shape = <path d={`M${x} ${y - size}L${x + size * 0.9} ${y + size * 0.6}H${x - size * 0.9}Z`} fill="none" stroke={c} strokeWidth={w} />;
  } else if (variant === "square") {
    shape = (
      <>
        <rect x={x - size * 0.75} y={y - size * 0.75} width={size * 1.5} height={size * 1.5} fill="none" stroke={c} strokeWidth={w} transform={`rotate(45 ${x} ${y})`} />
        <circle cx={x} cy={y} r={0.9} fill={c} />
      </>
    );
  } else {
    shape = (
      <>
        <circle cx={x} cy={y} r={size} fill="none" stroke={c} strokeWidth={w} />
        <circle cx={x} cy={y} r={size * 0.45} fill="none" stroke={c} strokeWidth={w} />
        <path d={`M${x - size * 1.6} ${y}H${x - size * 0.6}M${x + size * 0.6} ${y}H${x + size * 1.6}M${x} ${y - size * 1.6}V${y - size * 0.6}M${x} ${y + size * 0.6}V${y + size * 1.6}`} stroke={c} strokeWidth={w * 0.7} />
      </>
    );
  }
  return (
    <g className={className} opacity={opacity}>
      {shape}
      {label && (
        <text x={x + size + 4} y={y - size} {...labelProps(7, "ink", 0.1)}>
          {label}
        </text>
      )}
    </g>
  );
}

export interface CrosshairProps extends PointBase {
  /** Clear zone around the centre. */
  gap?: number;
  variant?: "gap" | "circle" | "fine" | "bracket";
}

export function Crosshair({ x, y, size = 10, gap = 3, variant = "gap", tone: t = "ink-2", weight, opacity = 1, className }: CrosshairProps) {
  const sw = useStroke();
  const c = tone(t);
  const arms = `M${x - size} ${y}H${x - gap}M${x + gap} ${y}H${x + size}M${x} ${y - size}V${y - gap}M${x} ${y + gap}V${y + size}`;
  return (
    <g className={className} opacity={opacity} fill="none" stroke={c} strokeWidth={sw(weight, variant === "fine" ? "hair" : "fine")}>
      {variant === "fine" ? <path d={`M${x - size} ${y}H${x + size}M${x} ${y - size}V${y + size}`} /> : <path d={arms} />}
      {variant === "circle" && <circle cx={x} cy={y} r={size * 0.62} />}
      {variant === "bracket" && (
        <path
          d={`M${x - size * 0.7} ${y - size * 0.35}V${y - size * 0.7}H${x - size * 0.35}M${x + size * 0.35} ${y - size * 0.7}H${x + size * 0.7}V${y - size * 0.35}M${x + size * 0.7} ${y + size * 0.35}V${y + size * 0.7}H${x + size * 0.35}M${x - size * 0.35} ${y + size * 0.7}H${x - size * 0.7}V${y + size * 0.35}`}
        />
      )}
      <circle cx={x} cy={y} r={0.6} fill={c} stroke="none" />
    </g>
  );
}

/** Print-style registration mark: circle quartered by a cross. */
export function RegistrationMark({ x, y, size = 7, tone: t = "ink-2", weight, opacity = 1, className }: PointBase) {
  const sw = useStroke();
  const c = tone(t);
  return (
    <g className={className} opacity={opacity} fill="none" stroke={c} strokeWidth={sw(weight, "hair")}>
      <circle cx={x} cy={y} r={size * 0.62} />
      <circle cx={x} cy={y} r={size * 0.28} />
      <path d={`M${x - size} ${y}H${x + size}M${x} ${y - size}V${y + size}`} />
      <path d={`M${x} ${y - size * 0.28}A${size * 0.28} ${size * 0.28} 0 0 1 ${x + size * 0.28} ${y}H${x}Z`} fill={c} stroke="none" />
    </g>
  );
}

export interface AlignmentGuideProps extends PrimitiveBase {
  orientation: "horizontal" | "vertical";
  /** Position across the guide axis. */
  at: number;
  from: number;
  to: number;
  label?: string;
}

/** Dashed construction guide with terminal ticks and an end label. */
export function AlignmentGuide({ orientation, at, from, to, label, tone: t = "ink-4", weight, opacity = 1, className }: AlignmentGuideProps) {
  const sw = useStroke();
  const c = tone(t);
  const h = orientation === "horizontal";
  const d = h ? `M${from} ${at}H${to}` : `M${at} ${from}V${to}`;
  const ticks = h ? `M${from} ${at - 2}v4M${to} ${at - 2}v4` : `M${at - 2} ${from}h4M${at - 2} ${to}h4`;
  return (
    <g className={className} opacity={opacity} fill="none" stroke={c} strokeWidth={sw(weight, "hair")}>
      <path d={d} strokeDasharray="3 2 0.5 2" />
      <path d={ticks} />
      {label && (
        <text
          x={h ? to + 3 : at + 3}
          y={h ? at : to + 2}
          dominantBaseline={h ? "central" : "hanging"}
          stroke="none"
          {...labelProps(5.5, "ink-3")}
        >
          {label}
        </text>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  CoordinateAxis / ScaleRuler                                               */
/* -------------------------------------------------------------------------- */

export interface CoordinateAxisProps extends PrimitiveBase {
  orientation?: "bottom" | "left" | "top" | "right";
  /** Axis position: for bottom/top the y; for left/right the x. */
  at: number;
  /** Pixel range along the axis. */
  range: [number, number];
  domain: [number, number];
  ticks?: number[] | number;
  minorPerMajor?: number;
  format?: (v: number) => string;
  label?: string;
  tickLength?: number;
  /** Draw the baseline. */
  line?: boolean;
}

export function CoordinateAxis({
  orientation = "bottom", at, range, domain, ticks = 5, minorPerMajor = 4, format = (v) => String(v), label,
  tickLength = 4, line = true, tone: t = "ink-3", weight, opacity = 1, className,
}: CoordinateAxisProps) {
  const sw = useStroke();
  const s = scaleLinear(domain, range);
  const values = Array.isArray(ticks) ? ticks : s.ticks(ticks);
  const horiz = orientation === "bottom" || orientation === "top";
  const dir = orientation === "bottom" || orientation === "right" ? 1 : -1;
  const step = values.length > 1 ? values[1] - values[0] : 0;
  let minor = "";
  if (step && minorPerMajor > 0) {
    const ms = step / (minorPerMajor + 1);
    const [lo, hi] = [Math.min(...domain), Math.max(...domain)];
    for (let v = values[0] - step; v <= hi + 1e-9; v += ms) {
      if (v < lo - 1e-9) continue;
      const p = r2(s(v));
      minor += horiz ? `M${p} ${at}v${dir * tickLength * 0.5}` : `M${at} ${p}h${dir * tickLength * 0.5}`;
    }
  }
  let major = "";
  for (const v of values) {
    const p = r2(s(v));
    major += horiz ? `M${p} ${at}v${dir * tickLength}` : `M${at} ${p}h${dir * tickLength}`;
  }
  const [r0, r1] = range;
  return (
    <g className={className} opacity={opacity}>
      <g fill="none" stroke={tone(t)}>
        {line && <path d={horiz ? `M${r0} ${at}H${r1}` : `M${at} ${r0}V${r1}`} strokeWidth={sw(weight, "fine")} />}
        <path d={minor} strokeWidth={sw(weight, "hair")} />
        <path d={major} strokeWidth={sw(weight, "fine")} />
      </g>
      {values.map((v) => {
        const p = s(v);
        return (
          <text
            key={v}
            x={horiz ? p : at + dir * (tickLength + 3)}
            y={horiz ? at + dir * (tickLength + 3) : p}
            textAnchor={horiz ? "middle" : dir > 0 ? "start" : "end"}
            dominantBaseline={horiz ? (dir > 0 ? "hanging" : "auto") : "central"}
            {...labelProps(6, "ink-3", 0.04)}
          >
            {format(v)}
          </text>
        );
      })}
      {label && (
        <text
          x={horiz ? r1 : at + dir * (tickLength + 3)}
          y={horiz ? at + dir * (tickLength + 13) : Math.min(r0, r1) - 6}
          textAnchor={horiz ? "end" : dir > 0 ? "start" : "end"}
          dominantBaseline={horiz && dir > 0 ? "hanging" : "auto"}
          {...labelProps(5.5, "ink-2", 0.18)}
        >
          {label}
        </text>
      )}
    </g>
  );
}

export interface ScaleRulerProps extends PrimitiveBase {
  x: number;
  y: number;
  length: number;
  /** Units across the ruler and minor subdivisions per unit. */
  units?: number;
  subdivisions?: number;
  orientation?: "horizontal" | "vertical";
  /** Which side ticks hang from. */
  side?: 1 | -1;
  unitLabel?: string;
  start?: number;
}

export function ScaleRuler({
  x, y, length, units = 10, subdivisions = 10, orientation = "horizontal", side = 1, unitLabel, start = 0,
  tone: t = "ink-3", weight, opacity = 1, className,
}: ScaleRulerProps) {
  const sw = useStroke();
  const total = units * subdivisions;
  const step = length / total;
  const h = orientation === "horizontal";
  let d = h ? `M${x} ${y}H${x + length}` : `M${x} ${y}V${y + length}`;
  const labels: React.ReactNode[] = [];
  for (let i = 0; i <= total; i++) {
    const p = r2((h ? x : y) + i * step);
    const len = i % subdivisions === 0 ? 6 : i % (subdivisions / 2) === 0 ? 4 : 2;
    d += h ? `M${p} ${y}v${side * len}` : `M${x} ${p}h${side * len}`;
    if (i % subdivisions === 0) {
      const v = start + i / subdivisions;
      labels.push(
        <text
          key={i}
          x={h ? p : x + side * 9}
          y={h ? y + side * 9 : p}
          textAnchor={h ? "middle" : side > 0 ? "start" : "end"}
          dominantBaseline={h ? (side > 0 ? "hanging" : "auto") : "central"}
          {...labelProps(5.5, "ink-3", 0.02)}
        >
          {v}
          {i === total && unitLabel ? ` ${unitLabel}` : ""}
        </text>
      );
    }
  }
  return (
    <g className={className} opacity={opacity}>
      <path d={d} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")} />
      {labels}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  VectorArrow / ConnectorPath                                               */
/* -------------------------------------------------------------------------- */

export interface VectorArrowProps extends PrimitiveBase {
  x: number;
  y: number;
  /** Direction in degrees (0 = up, clockwise) and length. */
  angle: number;
  length: number;
  head?: "solid" | "open" | "half";
  headSize?: number;
  /** Origin marker. */
  origin?: boolean;
  label?: string;
}

export function VectorArrow({ x, y, angle, length, head = "solid", headSize = 3, origin = true, label, tone: t = "ink", weight, opacity = 1, className }: VectorArrowProps) {
  const sw = useStroke();
  const c = tone(t);
  const a = ((angle - 90) * Math.PI) / 180;
  const ex = x + Math.cos(a) * length;
  const ey = y + Math.sin(a) * length;
  const hx = (dx: number, dy: number): Vec2 => [ex + dx * Math.cos(a) - dy * Math.sin(a), ey + dx * Math.sin(a) + dy * Math.cos(a)];
  const [l, rgt] = [hx(-headSize * 2, -headSize * 0.85), hx(-headSize * 2, headSize * 0.85)];
  const headD =
    head === "half"
      ? `M${r2(ex)} ${r2(ey)}L${r2(l[0])} ${r2(l[1])}L${r2(hx(-headSize * 2, 0)[0])} ${r2(hx(-headSize * 2, 0)[1])}Z`
      : `M${r2(l[0])} ${r2(l[1])}L${r2(ex)} ${r2(ey)}L${r2(rgt[0])} ${r2(rgt[1])}${head === "solid" ? "Z" : ""}`;
  return (
    <g className={className} opacity={opacity}>
      <line x1={x} y1={y} x2={r2(head === "solid" ? hx(-headSize, 0)[0] : ex)} y2={r2(head === "solid" ? hx(-headSize, 0)[1] : ey)} stroke={c} strokeWidth={sw(weight, "fine")} />
      <path d={headD} fill={head === "open" ? "none" : c} stroke={head === "open" ? c : "none"} strokeWidth={sw(weight, "fine")} />
      {origin && <circle cx={x} cy={y} r={1.3} fill="none" stroke={c} strokeWidth={sw(weight, "hair")} />}
      {label && (
        <text x={ex + Math.cos(a) * 5} y={ey + Math.sin(a) * 5} textAnchor="middle" dominantBaseline="central" {...labelProps(6, "ink-2")}>
          {label}
        </text>
      )}
    </g>
  );
}

export interface ConnectorPathProps extends PrimitiveBase {
  points: Vec2[];
  /** Routing between successive points. */
  routing?: "straight" | "orthogonal" | "curved";
  /** Corner radius for orthogonal routing. */
  radius?: number;
  nodes?: boolean;
  flow?: boolean;
  dash?: string;
  startCap?: LineCap;
  endCap?: LineCap;
}

/** Route through points. Returns the path string too via `connectorD` for reuse. */
export function connectorD(points: Vec2[], routing: ConnectorPathProps["routing"] = "orthogonal", radius = 4): string {
  if (points.length < 2) return "";
  if (routing === "straight") return points.map((p, i) => `${i ? "L" : "M"}${r2(p[0])} ${r2(p[1])}`).join("");
  if (routing === "curved") {
    let d = `M${r2(points[0][0])} ${r2(points[0][1])}`;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const mx = (x0 + x1) / 2;
      d += `C${r2(mx)} ${r2(y0)} ${r2(mx)} ${r2(y1)} ${r2(x1)} ${r2(y1)}`;
    }
    return d;
  }
  // Orthogonal: horizontal-first elbows with rounded corners.
  const pts: Vec2[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = pts[pts.length - 1];
    const [x1, y1] = points[i];
    if (x0 !== x1 && y0 !== y1) pts.push([x1, y0]);
    pts.push([x1, y1]);
  }
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    const prev = pts[i - 1];
    const next = pts[i + 1];
    if (!next || radius <= 0) {
      d += `L${r2(p[0])} ${r2(p[1])}`;
      continue;
    }
    const l1 = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const l2 = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const rr = Math.min(radius, l1 / 2, l2 / 2);
    const a: Vec2 = [p[0] - ((p[0] - prev[0]) / (l1 || 1)) * rr, p[1] - ((p[1] - prev[1]) / (l1 || 1)) * rr];
    const b: Vec2 = [p[0] + ((next[0] - p[0]) / (l2 || 1)) * rr, p[1] + ((next[1] - p[1]) / (l2 || 1)) * rr];
    d += `L${r2(a[0])} ${r2(a[1])}Q${r2(p[0])} ${r2(p[1])} ${r2(b[0])} ${r2(b[1])}`;
  }
  return d;
}

export function ConnectorPath({
  points, routing = "orthogonal", radius = 4, nodes = true, flow = false, dash, startCap = "none", endCap = "open-arrow",
  tone: t = "ink-2", weight, opacity = 1, className,
}: ConnectorPathProps) {
  const sw = useStroke();
  const c = tone(t);
  const d = connectorD(points, routing, radius);
  const last = points[points.length - 1];
  const prev = points[points.length - 2] ?? points[0];
  const endAngle = routing === "orthogonal" && prev[1] !== last[1] ? Math.atan2(last[1] - prev[1], 0) : Math.atan2(last[1] - prev[1], last[0] - prev[0]);
  const first = points[0];
  const second = points[1] ?? first;
  const startAngle = Math.atan2(first[1] - second[1], routing === "orthogonal" ? first[0] - second[0] || 0 : first[0] - second[0]);
  return (
    <g className={className} opacity={opacity}>
      <path d={d} fill="none" stroke={c} strokeWidth={sw(weight, "fine")} strokeDasharray={dash} />
      {flow && <DataFlow d={d} tone="accent" weight="light" />}
      {nodes && points.slice(1, -1).map((p, i) => <rect key={i} x={p[0] - 1.5} y={p[1] - 1.5} width={3} height={3} fill="var(--hx-bg, #07090C)" stroke={c} strokeWidth={sw(weight, "hair")} />)}
      <Cap cap={startCap} x={first[0]} y={first[1]} angle={startAngle} size={2.5} color={c} sw={sw(weight, "fine")} />
      <Cap cap={endCap} x={last[0]} y={last[1]} angle={endAngle} size={2.5} color={c} sw={sw(weight, "fine")} />
    </g>
  );
}
