"use client";

import * as React from "react";
import {
  angleSteps,
  arcPath,
  clamp,
  polar,
  r2,
  radialLine,
  rng,
  sectorPath,
} from "../core/math";
import {
  FONT_MONO,
  labelProps,
  tone,
  useDefId,
  useGraphic,
  useStroke,
  type PrimitiveBase,
  type Tone,
  type Weight,
} from "../core/graphic";
import { useActivation, useAngleTween, useTween } from "../core/motion";
import { useHatch } from "../core/defs";

/* -------------------------------------------------------------------------- */
/*  Shared radial props                                                       */
/* -------------------------------------------------------------------------- */

export interface RadialBase extends PrimitiveBase {
  /** Centre; defaults to the Graphic centre. */
  cx?: number;
  cy?: number;
  /** Start / end angle in degrees (0 = 12 o'clock, clockwise). */
  start?: number;
  end?: number;
  /** Angular offset added to start/end. */
  rotate?: number;
}

export type Direction = "cw" | "ccw";

function useCenter(cx?: number, cy?: number) {
  const g = useGraphic();
  return [cx ?? g.cx, cy ?? g.cy] as const;
}

/** Maps a 0–1 fraction onto [start, end] honouring direction. */
export function angleAt(t: number, start: number, end: number, direction: Direction = "cw") {
  return direction === "cw" ? start + (end - start) * t : end - (end - start) * t;
}

const frac = (v: number, min: number, max: number) => (max === min ? 0 : clamp((v - min) / (max - min), 0, 1));

/* -------------------------------------------------------------------------- */
/*  RadialGrid                                                                */
/* -------------------------------------------------------------------------- */

export interface RadialGridProps extends RadialBase {
  r0?: number;
  r1: number;
  /** Ring count between r0 and r1 (or explicit radii). */
  rings?: number | number[];
  /** Spoke count across the span. */
  spokes?: number;
  /** Dash pattern for the minor rings. */
  ringDash?: string;
  /** Inset spokes start at this radius (keeps the centre clean). */
  spokeInset?: number;
}

/** Polar reference grid: rings plus spokes, the drafting layer under instruments. */
export function RadialGrid({
  cx, cy, r0 = 0, r1, rings = 4, spokes = 12, start = 0, end = 360, rotate = 0,
  ringDash, spokeInset, tone: t = "ink-4", weight, opacity = 1, className,
}: RadialGridProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const radii = Array.isArray(rings)
    ? rings
    : Array.from({ length: rings }, (_, i) => r0 + ((r1 - r0) * (i + 1)) / rings);
  const full = Math.abs(end - start) >= 360;
  const n = full ? spokes : spokes + 1;
  const step = (end - start) / spokes;
  return (
    <g className={className} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")} opacity={opacity}>
      {radii.map((r, i) => (
        <path key={`r${i}`} d={arcPath(x, y, r, start + rotate, end + rotate)} strokeDasharray={i < radii.length - 1 ? ringDash : undefined} />
      ))}
      {Array.from({ length: n }, (_, i) => (
        <path key={`s${i}`} d={radialLine(x, y, spokeInset ?? r0, r1, start + rotate + step * i)} />
      ))}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Arc                                                                       */
/* -------------------------------------------------------------------------- */

export interface ArcProps extends RadialBase {
  r: number;
  dash?: string;
  cap?: "butt" | "round" | "square";
  /** End terminations. */
  ends?: "none" | "tick" | "dot" | "tick-in" | "tick-out";
  endLength?: number;
}

export function Arc({
  cx, cy, r, start = 0, end = 360, rotate = 0, dash, cap = "butt", ends = "none", endLength = 4,
  tone: t = "ink-2", weight, opacity = 1, className,
}: ArcProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const c = tone(t);
  const a0 = start + rotate;
  const a1 = end + rotate;
  const endMarks = ends !== "none" && Math.abs(end - start) < 360 ? [a0, a1] : [];
  const inner = ends === "tick-out" ? 0 : endLength;
  const outer = ends === "tick-in" ? 0 : endLength;
  return (
    <g className={className} opacity={opacity}>
      <path d={arcPath(x, y, r, a0, a1)} fill="none" stroke={c} strokeWidth={sw(weight, "fine")} strokeDasharray={dash} strokeLinecap={cap} />
      {endMarks.map((a, i) =>
        ends === "dot" ? (
          <circle key={i} cx={polar(x, y, r, a)[0]} cy={polar(x, y, r, a)[1]} r={sw(weight, "fine") * 1.6} fill={c} />
        ) : (
          <path key={i} d={radialLine(x, y, r - inner, r + outer, a)} stroke={c} strokeWidth={sw(weight, "fine")} />
        )
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  ArcTrack                                                                  */
/* -------------------------------------------------------------------------- */

export interface ArcTrackProps extends RadialBase {
  r: number;
  thickness?: number;
  /** Band fill: a tone, "hatch", or "none". */
  fill?: Tone | "hatch";
  /** Draw the radial end caps. */
  caps?: boolean;
}

/** Outlined band — the channel a data arc runs in. */
export function ArcTrack({
  cx, cy, r, thickness = 6, start = 0, end = 360, rotate = 0, fill = "none", caps = true,
  tone: t = "ink-4", weight, opacity = 1, className,
}: ArcTrackProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const hatch = useHatch({ tone: "ink-4", spacing: 2.5 });
  const a0 = start + rotate;
  const a1 = end + rotate;
  const ri = r - thickness / 2;
  const ro = r + thickness / 2;
  const full = Math.abs(end - start) >= 360;
  return (
    <g className={className} opacity={opacity}>
      {fill === "hatch" && hatch.def}
      {fill !== "none" && <path d={sectorPath(x, y, ri, ro, a0, a1)} fill={fill === "hatch" ? hatch.fill : tone(fill)} fillRule="evenodd" />}
      <g fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")}>
        <path d={arcPath(x, y, ro, a0, a1)} />
        <path d={arcPath(x, y, ri, a0, a1)} />
        {caps && !full && (
          <>
            <path d={radialLine(x, y, ri, ro, a0)} />
            <path d={radialLine(x, y, ri, ro, a1)} />
          </>
        )}
      </g>
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  DataArc                                                                   */
/* -------------------------------------------------------------------------- */

export interface DataArcProps extends RadialBase {
  r: number;
  value: number;
  min?: number;
  max?: number;
  thickness?: number;
  direction?: Direction;
  /** Draw the channel behind the value. */
  track?: boolean;
  /** Leading-edge index line that overshoots the band. */
  marker?: boolean;
  /** Start the fill at this value instead of `min` (bipolar arcs). */
  origin?: number;
}

export function DataArc({
  cx, cy, r, value, min = 0, max = 100, thickness = 4, start = -120, end = 120, rotate = 0,
  direction = "cw", track = true, marker = true, origin,
  tone: t = "accent", weight, opacity = 1, className,
}: DataArcProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const v = useTween(value);
  const a0 = start + rotate;
  const a1 = end + rotate;
  const aOrigin = angleAt(frac(origin ?? min, min, max), a0, a1, direction);
  const aVal = angleAt(frac(v, min, max), a0, a1, direction);
  const lo = Math.min(aOrigin, aVal);
  const hi = Math.max(aOrigin, aVal);
  const ri = r - thickness / 2;
  const ro = r + thickness / 2;
  return (
    <g className={className} opacity={opacity}>
      {track && <ArcTrack cx={x} cy={y} r={r} thickness={thickness} start={a0} end={a1} tone="ink-4" />}
      {hi - lo > 0.05 && <path d={sectorPath(x, y, ri, ro, lo, hi)} fill={tone(t)} />}
      {marker && <path d={radialLine(x, y, ri - 3, ro + 3, aVal)} stroke={tone(t)} strokeWidth={sw(weight, "light")} />}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  SegmentedArc                                                              */
/* -------------------------------------------------------------------------- */

export interface SegmentedArcProps extends RadialBase {
  r: number;
  thickness?: number;
  segments?: number;
  /** Gap between segments in degrees. */
  gap?: number;
  value?: number;
  min?: number;
  max?: number;
  direction?: Direction;
  /** Tone for inactive segments. */
  offTone?: Tone;
  /** Render the partially-filled segment proportionally. */
  partial?: boolean;
  /** Values above this get `warnTone` (in value units). */
  warnAt?: number;
  warnTone?: Tone;
}

export function SegmentedArc({
  cx, cy, r, thickness = 6, segments = 24, gap = 1.6, start = -135, end = 135, rotate = 0,
  value = 0, min = 0, max = 100, direction = "cw", offTone = "ink-5", partial = false, warnAt, warnTone = "warn",
  tone: t = "accent", opacity = 1, className,
}: SegmentedArcProps) {
  const [x, y] = useCenter(cx, cy);
  const v = useTween(value);
  const act = useActivation();
  const span = (end - start) / segments;
  const filled = frac(v, min, max) * segments;
  const warnIdx = warnAt === undefined ? Infinity : frac(warnAt, min, max) * segments;
  const ri = r - thickness / 2;
  const ro = r + thickness / 2;
  return (
    <g className={className} opacity={opacity}>
      {Array.from({ length: segments }, (_, i) => {
        const idx = direction === "cw" ? i : segments - 1 - i;
        const s0 = start + rotate + idx * span + gap / 2;
        const s1 = start + rotate + (idx + 1) * span - gap / 2;
        const on = i < Math.floor(filled);
        const part = !on && partial && i === Math.floor(filled) ? filled - i : 0;
        const onTone = i >= warnIdx ? warnTone : t;
        return (
          <g key={i} {...act(i)}>
            <path d={sectorPath(x, y, ri, ro, s0, s1)} fill={tone(on ? onTone : offTone)} />
            {part > 0.02 && (
              <path
                d={sectorPath(x, y, ri, ro, direction === "cw" ? s0 : s1 - (s1 - s0) * part, direction === "cw" ? s0 + (s1 - s0) * part : s1)}
                fill={tone(onTone)}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  SegmentRing                                                               */
/* -------------------------------------------------------------------------- */

export interface RingSegment {
  /** Relative angular share (default 1). */
  share?: number;
  /** 0–1 radial fill depth. Undefined = outline only. */
  value?: number;
  tone?: Tone;
  label?: string;
}

export interface SegmentRingProps extends RadialBase {
  r: number;
  thickness?: number;
  segments: number | RingSegment[];
  gap?: number;
  /** Show segment labels outside the ring. */
  labels?: boolean;
  labelOffset?: number;
}

/** Ring of independent segments: data-driven shares and radial fill depth per segment. */
export function SegmentRing({
  cx, cy, r, thickness = 8, segments, gap = 2, start = 0, end = 360, rotate = 0, labels = false, labelOffset = 8,
  tone: t = "ink-2", weight, opacity = 1, className,
}: SegmentRingProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const act = useActivation();
  const list: RingSegment[] = typeof segments === "number" ? Array.from({ length: segments }, () => ({})) : segments;
  const total = list.reduce((a, s) => a + (s.share ?? 1), 0);
  const ri = r - thickness / 2;
  const ro = r + thickness / 2;
  let acc = 0;
  return (
    <g className={className} opacity={opacity}>
      {list.map((s, i) => {
        const a0 = start + rotate + ((end - start) * acc) / total + gap / 2;
        acc += s.share ?? 1;
        const a1 = start + rotate + ((end - start) * acc) / total - gap / 2;
        const c = tone(s.tone ?? t);
        const depth = s.value === undefined ? 0 : clamp(s.value, 0, 1);
        const mid = (a0 + a1) / 2;
        const [lx, ly] = polar(x, y, ro + labelOffset, mid);
        return (
          <g key={i} {...act(i, 40)}>
            <path d={sectorPath(x, y, ri, ro, a0, a1)} fill="none" stroke={c} strokeWidth={sw(weight, "hair")} />
            {depth > 0 && <path d={sectorPath(x, y, ri, ri + thickness * depth, a0, a1)} fill={c} />}
            {labels && s.label && (
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" {...labelProps(6, "ink-3")}>
                {s.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  DashedRing                                                                */
/* -------------------------------------------------------------------------- */

export interface DashedRingProps extends RadialBase {
  r: number;
  /** Dash and gap length in user units (adjusted to tile the arc evenly). */
  dash?: number;
  gap?: number;
}

export function DashedRing({
  cx, cy, r, dash = 2, gap = 3, start = 0, end = 360, rotate = 0,
  tone: t = "ink-3", weight, opacity = 1, className,
}: DashedRingProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const len = (Math.abs(end - start) / 360) * 2 * Math.PI * r;
  const n = Math.max(1, Math.round(len / (dash + gap)));
  const k = len / (n * (dash + gap));
  return (
    <path
      className={className}
      d={arcPath(x, y, r, start + rotate, end + rotate)}
      fill="none"
      stroke={tone(t)}
      strokeWidth={sw(weight, "fine")}
      strokeDasharray={`${r2(dash * k)} ${r2(gap * k)}`}
      opacity={opacity}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  FragmentedRing                                                            */
/* -------------------------------------------------------------------------- */

export interface FragmentedRingProps extends RadialBase {
  r: number;
  /** Alternating on/off lengths in degrees; overrides the seeded pattern. */
  pattern?: number[];
  seed?: number;
  fragments?: number;
  /** Fraction of the span covered by fragments (0–1). */
  coverage?: number;
  /** Vary fragment weight and radial offset for a layered, machined look. */
  varied?: boolean;
  /** Radial step used when `varied`. */
  step?: number;
}

/** A ring broken into deliberate, deterministic fragments of varying length. */
export function FragmentedRing({
  cx, cy, r, pattern, seed = 7, fragments = 9, coverage = 0.72, varied = false, step = 2.5,
  start = 0, end = 360, rotate = 0, tone: t = "ink-2", weight, opacity = 1, className,
}: FragmentedRingProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const pieces = React.useMemo(() => {
    const span = end - start;
    const out: { a0: number; a1: number; w: number; dr: number }[] = [];
    if (pattern && pattern.length) {
      let a = start;
      let i = 0;
      while (a < end) {
        const len = pattern[i % pattern.length];
        if (i % 2 === 0) out.push({ a0: a, a1: Math.min(end, a + len), w: 1, dr: 0 });
        a += len;
        i++;
      }
      return out;
    }
    const rand = rng(seed * 9973 + fragments);
    const raw = Array.from({ length: fragments }, () => 0.25 + rand() * rand() * 3);
    const gaps = Array.from({ length: fragments }, () => 0.3 + rand());
    const sOn = raw.reduce((a, b) => a + b, 0);
    const sOff = gaps.reduce((a, b) => a + b, 0);
    let a = start;
    for (let i = 0; i < fragments; i++) {
      const len = (raw[i] / sOn) * span * coverage;
      const w = varied ? [0.6, 1, 1, 1.8, 2.6][Math.floor(rand() * 5)] : 1;
      const dr = varied ? [0, 0, -1, 1][Math.floor(rand() * 4)] * step : 0;
      out.push({ a0: a, a1: a + len, w, dr });
      a += len + (gaps[i] / sOff) * span * (1 - coverage);
    }
    return out;
  }, [pattern, seed, fragments, coverage, varied, step, start, end]);
  const base = sw(weight, "fine");
  return (
    <g className={className} fill="none" stroke={tone(t)} opacity={opacity}>
      {pieces.map((p, i) => (
        <path key={i} d={arcPath(x, y, r + p.dr, p.a0 + rotate, p.a1 + rotate)} strokeWidth={base * p.w} />
      ))}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  ConcentricRings                                                           */
/* -------------------------------------------------------------------------- */

export interface ConcentricRingsProps extends RadialBase {
  r0: number;
  r1: number;
  count?: number;
  /** Spacing progression from the centre outward. */
  progression?: "linear" | "geometric";
  /** Fade opacity outward. */
  fade?: boolean;
  /** Dash every other ring. */
  alternate?: string;
}

export function ConcentricRings({
  cx, cy, r0, r1, count = 5, progression = "linear", fade = false, alternate,
  start = 0, end = 360, rotate = 0, tone: t = "ink-4", weight, opacity = 1, className,
}: ConcentricRingsProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const radii = Array.from({ length: count }, (_, i) => {
    const k = count === 1 ? 0 : i / (count - 1);
    return progression === "linear" ? r0 + (r1 - r0) * k : r0 * Math.pow(r1 / Math.max(r0, 0.1), k);
  });
  return (
    <g className={className} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")} opacity={opacity}>
      {radii.map((r, i) => (
        <path
          key={i}
          d={arcPath(x, y, r, start + rotate, end + rotate)}
          opacity={fade ? 1 - (i / count) * 0.75 : 1}
          strokeDasharray={alternate && i % 2 === 1 ? alternate : undefined}
        />
      ))}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  RadialTicks                                                               */
/* -------------------------------------------------------------------------- */

export interface RadialTicksProps extends RadialBase {
  r: number;
  /** Either a tick count across the span or a step in degrees. */
  count?: number;
  step?: number;
  length?: number;
  /** Every Nth tick is major. */
  every?: number;
  majorLength?: number;
  majorTone?: Tone;
  orientation?: "in" | "out" | "center";
}

export function RadialTicks({
  cx, cy, r, count, step, length = 3, every, majorLength, majorTone, orientation = "in",
  start = 0, end = 360, rotate = 0, tone: t = "ink-3", weight, opacity = 1, className,
}: RadialTicksProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const s = step ?? (end - start) / Math.max(1, (count ?? 60) - (Math.abs(end - start) >= 360 ? 0 : 1));
  const angles = angleSteps(start, end, s);
  const seg = (a: number, len: number) => {
    const [a0, a1] = orientation === "in" ? [r - len, r] : orientation === "out" ? [r, r + len] : [r - len / 2, r + len / 2];
    return radialLine(x, y, a0, a1, a + rotate);
  };
  let minor = "";
  let major = "";
  angles.forEach((a, i) => {
    if (every && i % every === 0) major += seg(a, majorLength ?? length * 2);
    else minor += seg(a, length);
  });
  return (
    <g className={className} fill="none" opacity={opacity}>
      <path d={minor} stroke={tone(t)} strokeWidth={sw(weight, "hair")} />
      {major && <path d={major} stroke={tone(majorTone ?? t)} strokeWidth={sw(weight, "fine") * 1.2} />}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  DegreeScale                                                               */
/* -------------------------------------------------------------------------- */

export interface DegreeScaleProps extends RadialBase {
  r: number;
  /** Major / mid / minor tick steps in degrees of the scale's own value range. */
  major?: number;
  mid?: number;
  minor?: number;
  lengths?: [number, number, number];
  orientation?: "in" | "out";
  labels?: boolean;
  labelEvery?: number;
  labelOffset?: number;
  labelSize?: number;
  /** "upright" keeps text level; "radial" rotates text with the scale. */
  labelMode?: "upright" | "radial";
  format?: (v: number) => string;
  /** Map scale angle → displayed value (e.g. a 240° sweep showing 0–100). */
  valueRange?: [number, number];
  majorTone?: Tone;
}

/** Precision scale with three tick tiers and labels. */
export function DegreeScale({
  cx, cy, r, start = 0, end = 360, rotate = 0, major = 30, mid = 10, minor = 2,
  lengths = [7, 4.5, 2.5], orientation = "in", labels = true, labelEvery, labelOffset = 6, labelSize = 6.5,
  labelMode = "upright", format, valueRange, majorTone = "ink",
  tone: t = "ink-3", weight, opacity = 1, className,
}: DegreeScaleProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const [v0, v1] = valueRange ?? [start, end];
  const toAngle = (v: number) => start + ((v - v0) / (v1 - v0)) * (end - start) + rotate;
  const dir = orientation === "in" ? -1 : 1;
  const tick = (a: number, len: number) => radialLine(x, y, r, r + dir * len, a);
  const lo = Math.min(v0, v1);
  const hi = Math.max(v0, v1);
  const full = Math.abs(end - start) >= 360;
  const vals = (step: number) => {
    const out: number[] = [];
    const first = Math.ceil(lo / step - 1e-9) * step;
    for (let v = first; v <= hi + 1e-9; v += step) {
      if (full && Math.abs(v - hi) < 1e-9 && hi - lo >= 359.999) continue;
      out.push(Number(v.toFixed(6)));
    }
    return out;
  };
  const isMult = (v: number, s: number) => Math.abs(v / s - Math.round(v / s)) < 1e-6;
  let dMinor = "";
  let dMid = "";
  let dMajor = "";
  for (const v of vals(minor)) {
    const a = toAngle(v);
    if (isMult(v, major)) dMajor += tick(a, lengths[0]);
    else if (isMult(v, mid)) dMid += tick(a, lengths[1]);
    else dMinor += tick(a, lengths[2]);
  }
  const lblStep = labelEvery ?? major;
  const lr = orientation === "in" ? r - lengths[0] - labelOffset : r + lengths[0] + labelOffset;
  return (
    <g className={className} opacity={opacity} fill="none">
      <path d={dMinor} stroke={tone(t)} strokeWidth={sw(weight, "hair")} />
      <path d={dMid} stroke={tone(t)} strokeWidth={sw(weight, "fine")} />
      <path d={dMajor} stroke={tone(majorTone)} strokeWidth={sw(weight, "fine") * 1.25} />
      {labels &&
        vals(lblStep).map((v) => {
          const a = toAngle(v);
          const [lx, ly] = polar(x, y, lr, a);
          const txt = format ? format(v) : String(Math.round(((v % 360) + 360) % 360)).padStart(3, "0");
          const rot = labelMode === "radial" ? (((a % 360) + 360) % 360 > 90 && ((a % 360) + 360) % 360 < 270 ? a + 180 : a) : 0;
          return (
            <text
              key={v}
              x={r2(lx)}
              y={r2(ly)}
              textAnchor="middle"
              dominantBaseline="central"
              transform={rot ? `rotate(${r2(rot)} ${r2(lx)} ${r2(ly)})` : undefined}
              {...labelProps(labelSize, "ink-2", 0.06)}
            >
              {txt}
            </text>
          );
        })}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  PolarGrid                                                                 */
/* -------------------------------------------------------------------------- */

export interface PolarGridProps extends RadialBase {
  r: number;
  /** Ring values (data units) and the data max that maps to `r`. */
  rings?: number[];
  max?: number;
  /** Axis labels — one spoke per label. */
  axes?: string[];
  spokes?: number;
  ringLabels?: boolean;
  /** Angle at which ring labels are written. */
  ringLabelAngle?: number;
  format?: (v: number) => string;
  /** Polygonal (radar) rings instead of circles. */
  polygonal?: boolean;
}

export function PolarGrid({
  cx, cy, r, rings = [25, 50, 75, 100], max = 100, axes, spokes, ringLabels = true, ringLabelAngle = 8,
  format = (v) => String(v), polygonal = false, start = 0, end = 360, rotate = 0,
  tone: t = "ink-4", weight, opacity = 1, className,
}: PolarGridProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const n = axes?.length ?? spokes ?? 8;
  const full = Math.abs(end - start) >= 360;
  const stepA = (end - start) / (full ? n : Math.max(1, n - 1));
  const angles = Array.from({ length: n }, (_, i) => start + rotate + stepA * i);
  const ringPath = (rr: number) =>
    polygonal
      ? angles.map((a, i) => `${i ? "L" : "M"}${r2(polar(x, y, rr, a)[0])} ${r2(polar(x, y, rr, a)[1])}`).join("") + (full ? "Z" : "")
      : arcPath(x, y, rr, start + rotate, end + rotate);
  return (
    <g className={className} opacity={opacity}>
      <g fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")}>
        {rings.map((v, i) => (
          <path key={v} d={ringPath((v / max) * r)} strokeDasharray={i === rings.length - 1 ? undefined : "1 2"} />
        ))}
        {angles.map((a, i) => (
          <path key={i} d={radialLine(x, y, 0, r, a)} />
        ))}
      </g>
      {ringLabels &&
        rings.map((v) => {
          const [lx, ly] = polar(x, y, (v / max) * r, ringLabelAngle + rotate);
          return (
            <text key={v} x={lx + 2} y={ly - 1.5} {...labelProps(5.5, "ink-3")}>
              {format(v)}
            </text>
          );
        })}
      {axes?.map((label, i) => {
        const a = angles[i];
        const [lx, ly] = polar(x, y, r + 9, a);
        const norm = ((a % 360) + 360) % 360;
        const anchor = norm < 10 || norm > 350 || (norm > 170 && norm < 190) ? "middle" : norm < 180 ? "start" : "end";
        return (
          <text key={label} x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle" {...labelProps(6, "ink-2")}>
            {label}
          </text>
        );
      })}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  RadialMarkers                                                             */
/* -------------------------------------------------------------------------- */

export type MarkerShape = "tri" | "dot" | "bar" | "diamond" | "notch" | "ring";

export interface RadialMarker {
  angle: number;
  label?: string;
  shape?: MarkerShape;
  tone?: Tone;
}

export interface RadialMarkersProps extends Omit<RadialBase, "start" | "end"> {
  r: number;
  markers: RadialMarker[];
  size?: number;
  /** Which side of the radius the marker points from. */
  orientation?: "in" | "out";
  labelOffset?: number;
}

export function RadialMarkers({
  cx, cy, r, markers, size = 4, orientation = "out", labelOffset = 6, rotate = 0,
  tone: t = "accent", weight, opacity = 1, className,
}: RadialMarkersProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const dir = orientation === "out" ? 1 : -1;
  return (
    <g className={className} opacity={opacity}>
      {markers.map((m, i) => {
        const a = m.angle + rotate;
        const c = tone(m.tone ?? t);
        const shape = m.shape ?? "tri";
        const [px, py] = polar(x, y, r, a);
        let el: React.ReactNode;
        if (shape === "tri") {
          const [bx1, by1] = polar(x, y, r + dir * size * 1.4, a - (size / r) * 40);
          const [bx2, by2] = polar(x, y, r + dir * size * 1.4, a + (size / r) * 40);
          el = <path d={`M${r2(px)} ${r2(py)}L${r2(bx1)} ${r2(by1)}L${r2(bx2)} ${r2(by2)}Z`} fill={c} />;
        } else if (shape === "dot") {
          el = <circle cx={px} cy={py} r={size * 0.45} fill={c} />;
        } else if (shape === "ring") {
          el = <circle cx={px} cy={py} r={size * 0.6} fill="none" stroke={c} strokeWidth={sw(weight, "fine")} />;
        } else if (shape === "bar") {
          el = <path d={radialLine(x, y, r, r + dir * size * 2, a)} stroke={c} strokeWidth={sw(weight, "medium")} />;
        } else if (shape === "notch") {
          el = <path d={radialLine(x, y, r - size, r + size, a)} stroke={c} strokeWidth={sw(weight, "fine")} />;
        } else {
          const [ax, ay] = polar(x, y, r + dir * size, a);
          const [lx1, ly1] = polar(x, y, r + (dir * size) / 2, a - (size / r) * 28);
          const [lx2, ly2] = polar(x, y, r + (dir * size) / 2, a + (size / r) * 28);
          el = <path d={`M${r2(px)} ${r2(py)}L${r2(lx1)} ${r2(ly1)}L${r2(ax)} ${r2(ay)}L${r2(lx2)} ${r2(ly2)}Z`} fill="none" stroke={c} strokeWidth={sw(weight, "fine")} />;
        }
        const [tx, ty] = polar(x, y, r + dir * (size * 2 + labelOffset), a);
        return (
          <g key={i}>
            {el}
            {m.label && (
              <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" {...labelProps(6, m.tone ?? "ink-2")}>
                {m.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  RadialPointer                                                             */
/* -------------------------------------------------------------------------- */

export interface RadialPointerProps extends Omit<RadialBase, "rotate"> {
  r0?: number;
  r1: number;
  /** Direct angle in degrees … */
  angle?: number;
  /** … or a value mapped onto [start, end]. */
  value?: number;
  min?: number;
  max?: number;
  direction?: Direction;
  variant?: "needle" | "wedge" | "line" | "notch" | "chevron" | "split";
  hub?: boolean;
  width?: number;
}

export function RadialPointer({
  cx, cy, r0 = 0, r1, angle, value, min = 0, max = 100, start = -120, end = 120, direction = "cw",
  variant = "needle", hub = true, width = 3, tone: t = "ink", weight, opacity = 1, className,
}: RadialPointerProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const target = angle ?? angleAt(frac(value ?? min, min, max), start, end, direction);
  const a = useAngleTween(target);
  const c = tone(t);
  let body: React.ReactNode;
  const [tx, ty] = polar(x, y, r1, a);
  if (variant === "needle") {
    const [bx1, by1] = polar(x, y, width, a - 90);
    const [bx2, by2] = polar(x, y, width, a + 90);
    const [tailx, taily] = polar(x, y, Math.max(6, r1 * 0.14), a + 180);
    body = <path d={`M${r2(tx)} ${r2(ty)}L${r2(bx1)} ${r2(by1)}L${r2(tailx)} ${r2(taily)}L${r2(bx2)} ${r2(by2)}Z`} fill={c} />;
  } else if (variant === "wedge") {
    const half = (width / Math.max(r1, 1)) * 57.3;
    body = <path d={sectorPath(x, y, r0, r1, a - half, a + half)} fill={c} opacity={0.85} />;
  } else if (variant === "line") {
    body = <path d={radialLine(x, y, r0, r1, a)} stroke={c} strokeWidth={sw(weight, "light")} />;
  } else if (variant === "split") {
    body = (
      <g stroke={c} strokeWidth={sw(weight, "fine")}>
        <path d={radialLine(x, y, r0, r1 - (r1 - r0) * 0.38, a)} />
        <path d={radialLine(x, y, r1 - (r1 - r0) * 0.3, r1, a)} strokeWidth={sw(weight, "medium")} />
      </g>
    );
  } else if (variant === "notch") {
    const [b1x, b1y] = polar(x, y, r1 - width * 2, a - (width / r1) * 57.3);
    const [b2x, b2y] = polar(x, y, r1 - width * 2, a + (width / r1) * 57.3);
    body = <path d={`M${r2(tx)} ${r2(ty)}L${r2(b1x)} ${r2(b1y)}L${r2(b2x)} ${r2(b2y)}Z`} fill={c} />;
  } else {
    const [l1x, l1y] = polar(x, y, r1 - width * 2.2, a - (width / r1) * 70);
    const [l2x, l2y] = polar(x, y, r1 - width * 2.2, a + (width / r1) * 70);
    const [m1x, m1y] = polar(x, y, r1 - width * 1.2, a);
    body = (
      <path
        d={`M${r2(l1x)} ${r2(l1y)}L${r2(tx)} ${r2(ty)}L${r2(l2x)} ${r2(l2y)}M${r2(polar(x, y, r1 - width * 3.4, a - (width / r1) * 70)[0])} ${r2(polar(x, y, r1 - width * 3.4, a - (width / r1) * 70)[1])}L${r2(m1x)} ${r2(m1y)}L${r2(polar(x, y, r1 - width * 3.4, a + (width / r1) * 70)[0])} ${r2(polar(x, y, r1 - width * 3.4, a + (width / r1) * 70)[1])}`}
        fill="none"
        stroke={c}
        strokeWidth={sw(weight, "fine")}
      />
    );
  }
  return (
    <g className={className} opacity={opacity}>
      {body}
      {hub && variant !== "notch" && variant !== "chevron" && (
        <>
          <circle cx={x} cy={y} r={width * 1.3} fill="var(--hx-bg, #07090C)" stroke={c} strokeWidth={sw(weight, "fine")} />
          <circle cx={x} cy={y} r={0.8} fill={c} />
        </>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  RadialLabel                                                               */
/* -------------------------------------------------------------------------- */

export interface RadialLabelProps extends Omit<RadialBase, "start" | "end" | "weight"> {
  r: number;
  angle: number;
  text: string;
  /** arc: follows the circle; tangent: rotated tangentially; radial: points outward; upright: level text. */
  mode?: "arc" | "tangent" | "radial" | "upright";
  size?: number;
  spacing?: number;
  anchor?: "start" | "middle" | "end";
}

export function RadialLabel({
  cx, cy, r, angle, text, mode = "arc", size = 6.5, spacing = 0.18, anchor = "middle", rotate = 0,
  tone: t = "ink-2", opacity = 1, className,
}: RadialLabelProps) {
  const [x, y] = useCenter(cx, cy);
  const id = useDefId("rlabel");
  const a = angle + rotate;
  const norm = ((a % 360) + 360) % 360;
  const bottom = norm > 90 && norm < 270;
  const props = labelProps(size, t, spacing);
  if (mode === "arc") {
    // Text on an arc path; bottom-half labels run counter-clockwise so they read upright.
    const span = 170;
    const rr = bottom ? r + size * 0.35 : r;
    const d = bottom ? arcPath(x, y, rr, a + span / 2, a - span / 2) : arcPath(x, y, rr, a - span / 2, a + span / 2);
    return (
      <g className={className} opacity={opacity}>
        <defs>
          <path id={id} d={d} />
        </defs>
        <text {...props} dominantBaseline={bottom ? "hanging" : "auto"}>
          <textPath href={`#${id}`} startOffset="50%" textAnchor={anchor}>
            {text}
          </textPath>
        </text>
      </g>
    );
  }
  const [px, py] = polar(x, y, r, a);
  const rot = mode === "upright" ? 0 : mode === "tangent" ? (bottom ? a + 180 : a) : norm < 180 ? a - 90 : a + 90;
  return (
    <text
      className={className}
      x={r2(px)}
      y={r2(py)}
      textAnchor={mode === "radial" ? (norm < 180 ? "start" : "end") : anchor}
      dominantBaseline="central"
      transform={rot ? `rotate(${r2(rot)} ${r2(px)} ${r2(py)})` : undefined}
      opacity={opacity}
      {...props}
    >
      {text}
    </text>
  );
}

/* -------------------------------------------------------------------------- */
/*  CenterReadout                                                             */
/* -------------------------------------------------------------------------- */

export interface CenterReadoutProps {
  x?: number;
  y?: number;
  value: number;
  digits?: number;
  unit?: string;
  label?: string;
  sublabel?: string;
  /** Font size of the main figure. */
  size?: number;
  align?: "middle" | "start" | "end";
  /** Zero-pad the integer part to this many digits. */
  padTo?: number;
  tone?: Tone;
  unitTone?: Tone;
  className?: string;
}

export function CenterReadout({
  x, y, value, digits = 0, unit, label, sublabel, size = 22, align = "middle", padTo,
  tone: t = "ink", unitTone = "accent", className,
}: CenterReadoutProps) {
  const g = useGraphic();
  const px = x ?? g.cx;
  const py = y ?? g.cy;
  const v = useTween(value);
  const sign = v < 0 ? "−" : "";
  const [int, dec] = Math.abs(v).toFixed(digits).split(".");
  const intStr = padTo ? int.padStart(padTo, "0") : int;
  return (
    <g className={className}>
      {label && (
        <text x={px} y={py - size * 0.78} textAnchor={align} {...labelProps(size * 0.27, "ink-3", 0.2)}>
          {label}
        </text>
      )}
      <text
        x={px}
        y={py + size * 0.34}
        textAnchor={align}
        fontFamily={FONT_MONO}
        fontSize={size}
        fill={tone(t)}
        letterSpacing="-0.02em"
        style={{ fontVariantNumeric: "tabular-nums" }}
        fontWeight={300}
      >
        {sign}
        {intStr}
        {dec !== undefined && (
          <tspan fontSize={size * 0.55} fill={tone("ink-2")}>
            .{dec}
          </tspan>
        )}
        {unit && (
          <tspan fontSize={size * 0.32} fill={tone(unitTone)} dx={size * 0.12} letterSpacing="0.08em">
            {unit}
          </tspan>
        )}
      </text>
      {sublabel && (
        <text x={px} y={py + size * 0.95} textAnchor={align} {...labelProps(size * 0.25, "ink-3", 0.16)}>
          {sublabel}
        </text>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  RadialHistogram                                                           */
/* -------------------------------------------------------------------------- */

export interface RadialHistogramProps extends RadialBase {
  r0: number;
  r1: number;
  values: number[];
  max?: number;
  /** Bar width as a fraction of the bin angle. */
  barWidth?: number;
  /** Draw as stroked lines instead of filled wedges. */
  lines?: boolean;
  /** Values above this threshold get `thresholdTone`. */
  threshold?: number;
  thresholdTone?: Tone;
  /** Mirror bars inward from r0 (bipolar). */
  inward?: boolean;
}

export function RadialHistogram({
  cx, cy, r0, r1, values, max, barWidth = 0.62, lines = false, threshold, thresholdTone = "accent", inward = false,
  start = 0, end = 360, rotate = 0, tone: t = "ink-2", weight, opacity = 1, className,
}: RadialHistogramProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const act = useActivation();
  const m = max ?? Math.max(...values, 1e-9);
  const bin = (end - start) / values.length;
  return (
    <g className={className} opacity={opacity}>
      {values.map((v, i) => {
        const k = clamp(v / m, 0, 1);
        const a = start + rotate + bin * (i + 0.5);
        const half = (bin * barWidth) / 2;
        const ra = inward ? r0 - (r1 - r0) * k : r0;
        const rb = inward ? r0 : r0 + (r1 - r0) * k;
        const c = tone(threshold !== undefined && v >= threshold ? thresholdTone : t);
        return lines ? (
          <path key={i} d={radialLine(x, y, ra, rb, a)} stroke={c} strokeWidth={sw(weight, "fine")} {...act(i, 8)} />
        ) : (
          <path key={i} d={sectorPath(x, y, Math.min(ra, rb), Math.max(ra, rb) + 0.001, a - half, a + half)} fill={c} {...act(i, 8)} />
        );
      })}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  OrbitalPath                                                               */
/* -------------------------------------------------------------------------- */

export interface OrbitalPathProps extends PrimitiveBase {
  cx?: number;
  cy?: number;
  rx: number;
  ry: number;
  /** Rotation of the orbit plane in the view (degrees). */
  tilt?: number;
  /** Body position along the orbit (degrees, 0 = nearest point). */
  position?: number;
  bodyRadius?: number;
  /** Trailing arc length behind the body (degrees). */
  trail?: number;
  /** Dash the far half of the orbit to read as depth. */
  depth?: boolean;
  label?: string;
}

/** Point on a tilted elliptical orbit (same model as OrbitalPath). 0° = nearest point. */
export function orbitPoint(cx: number, cy: number, rx: number, ry: number, tilt: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  const ex = rx * Math.sin(a);
  const ey = ry * Math.cos(a);
  const tr = (tilt * Math.PI) / 180;
  return [Math.round((cx + ex * Math.cos(tr) - ey * Math.sin(tr)) * 1000) / 1000, Math.round((cy + ex * Math.sin(tr) + ey * Math.cos(tr)) * 1000) / 1000];
}

export function OrbitalPath({
  cx, cy, rx, ry, tilt = 0, position, bodyRadius = 2.2, trail = 40, depth = true, label,
  tone: t = "ink-2", weight, opacity = 1, className,
}: OrbitalPathProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const pt = (deg: number) => orbitPoint(x, y, rx, ry, tilt, deg);
  const seg = (a0: number, a1: number) => {
    let d = "";
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 4));
    for (let i = 0; i <= n; i++) {
      const p = pt(a0 + ((a1 - a0) * i) / n);
      d += `${i ? "L" : "M"}${r2(p[0])} ${r2(p[1])}`;
    }
    return d;
  };
  const c = tone(t);
  const w = sw(weight, "fine");
  const body = position !== undefined ? pt(position) : null;
  const tc = tone("accent");
  return (
    <g className={className} opacity={opacity} fill="none">
      {/* Near half solid, far half dashed. */}
      <path d={seg(-90, 90)} stroke={c} strokeWidth={w} />
      <path d={seg(90, 270)} stroke={c} strokeWidth={w * 0.8} strokeDasharray={depth ? "1.5 2.5" : undefined} opacity={depth ? 0.7 : 1} />
      {body && position !== undefined && (
        <>
          {trail > 0 &&
            [0, 1, 2].map((k) => (
              <path
                key={k}
                d={seg(position - (trail * (k + 1)) / 3, position - (trail * k) / 3)}
                stroke={tc}
                strokeWidth={w * (2 - k * 0.5)}
                opacity={0.85 - k * 0.28}
              />
            ))}
          <circle cx={body[0]} cy={body[1]} r={bodyRadius} fill="var(--hx-bg, #07090C)" stroke={tc} strokeWidth={w * 1.4} />
          <circle cx={body[0]} cy={body[1]} r={bodyRadius * 0.35} fill={tc} />
          {label && (
            <text x={body[0] + bodyRadius + 3} y={body[1] - bodyRadius - 2} {...labelProps(6, "ink-2")}>
              {label}
            </text>
          )}
        </>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  AngularIndicator                                                          */
/* -------------------------------------------------------------------------- */

export interface AngularIndicatorProps extends Omit<RadialBase, "start" | "end"> {
  r: number;
  from: number;
  to: number;
  label?: string;
  /** Extension line length towards the centre at both ends. */
  extend?: number;
  arrows?: boolean;
  /** Label radius (default r + 7) and placement along the arc. */
  labelRadius?: number;
  labelAt?: "mid" | "end";
}

/** Angular dimension: an arc with extension lines, arrowheads and a centred value. */
export function AngularIndicator({
  cx, cy, r, from, to, label, extend = 10, arrows = true, rotate = 0, labelRadius, labelAt = "mid",
  tone: t = "ink-2", weight, opacity = 1, className,
}: AngularIndicatorProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const a0 = from + rotate;
  const a1 = to + rotate;
  const c = tone(t);
  const w = sw(weight, "hair");
  const head = (a: number, dir: 1 | -1) => {
    const [px, py] = polar(x, y, r, a);
    const da = (3.2 / r) * 57.3 * dir;
    const [b1x, b1y] = polar(x, y, r - 1.6, a + da);
    const [b2x, b2y] = polar(x, y, r + 1.6, a + da);
    return `M${r2(b1x)} ${r2(b1y)}L${r2(px)} ${r2(py)}L${r2(b2x)} ${r2(b2y)}`;
  };
  const mid = labelAt === "mid" ? (a0 + a1) / 2 : a1 + Math.sign(a1 - a0 || 1) * (4 + (label?.length ?? 5) * 1.4 * (40 / r));
  const [lx, ly] = polar(x, y, labelRadius ?? r + 7, mid);
  const label0 = label ?? `${Math.abs(to - from).toFixed(1)}°`;
  return (
    <g className={className} opacity={opacity} fill="none" stroke={c} strokeWidth={w}>
      <path d={arcPath(x, y, r, a0, a1)} />
      <path d={radialLine(x, y, r - extend, r + 3, a0)} />
      <path d={radialLine(x, y, r - extend, r + 3, a1)} />
      {arrows && <path d={head(a0, 1) + head(a1, -1)} strokeWidth={w * 1.4} />}
      <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" stroke="none" {...labelProps(6, t)}>
        {label0}
      </text>
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  RadialSector                                                              */
/* -------------------------------------------------------------------------- */

export interface RadialSectorProps extends RadialBase {
  r0?: number;
  r1: number;
  fillOpacity?: number;
  /** Which edges to stroke. */
  edges?: "all" | "none" | "radial" | "outer";
  hatch?: boolean;
}

/** Filled sector wedge — field of view, coverage window, exclusion zone. */
export function RadialSector({
  cx, cy, r0 = 0, r1, start = -30, end = 30, rotate = 0, fillOpacity = 0.1, edges = "all", hatch = false,
  tone: t = "accent", weight, opacity = 1, className,
}: RadialSectorProps) {
  const [x, y] = useCenter(cx, cy);
  const sw = useStroke();
  const h = useHatch({ tone: t, spacing: 3 });
  const a0 = start + rotate;
  const a1 = end + rotate;
  const c = tone(t);
  return (
    <g className={className} opacity={opacity}>
      {hatch && h.def}
      <path d={sectorPath(x, y, r0, r1, a0, a1)} fill={hatch ? h.fill : c} fillOpacity={hatch ? 0.8 : fillOpacity} />
      <g fill="none" stroke={c} strokeWidth={sw(weight, "fine")}>
        {(edges === "all" || edges === "radial") && (
          <>
            <path d={radialLine(x, y, r0, r1, a0)} />
            <path d={radialLine(x, y, r0, r1, a1)} />
          </>
        )}
        {(edges === "all" || edges === "outer") && <path d={arcPath(x, y, r1, a0, a1)} />}
      </g>
    </g>
  );
}

export { useCenter as useRadialCenter };
