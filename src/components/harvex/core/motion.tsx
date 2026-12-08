"use client";

import * as React from "react";
import { useCountUp, useMountCountUp } from "../../obsidian/motion";
import { sectorPath } from "./math";
import { tone, useDefId, useGraphic, useStroke, type Tone, type Weight } from "./graphic";

/**
 * Motion is an enhancement layer: every primitive below renders a complete,
 * art-directed static frame when motion is off (reduced motion, FX toggle, or
 * `<Graphic animate={false}>`). Animations are CSS/SMIL so they cost nothing
 * on the main thread.
 */

export type RevealMode = "fade" | "sweep" | "rise" | "draw";

/** Value interpolation. `fromZero` counts up from 0 once on mount. */
export function useTween(value: number, { duration = 700, fromZero = true } = {}) {
  const { animate } = useGraphic();
  const mount = useMountCountUp(value, duration);
  const follow = useCountUp(value, duration);
  if (!animate) return value;
  return fromZero ? mount : follow;
}

/** Interpolated angle, taking the short way round. */
export function useAngleTween(deg: number, duration = 600) {
  const ref = React.useRef(deg);
  const prev = ref.current;
  let target = deg;
  const diff = ((((deg - prev) % 360) + 540) % 360) - 180;
  target = prev + diff;
  ref.current = target;
  return useCountUp(target, duration);
}

/**
 * Sequential geometry reveal. Each child is wrapped and revealed in order;
 * `sweep` rotates in around the graphic centre (radial assemblies), `rise`
 * nudges up (stacked layouts), `fade` just fades.
 */
export function Sequence({
  mode = "fade",
  stagger: step = 70,
  duration,
  origin,
  start = 0,
  children,
}: {
  mode?: Exclude<RevealMode, "draw">;
  stagger?: number;
  duration?: number;
  origin?: [number, number];
  start?: number;
  children: React.ReactNode;
}) {
  const { animate, cx, cy } = useGraphic();
  const items = React.Children.toArray(children);
  if (!animate) return <>{items}</>;
  const [ox, oy] = origin ?? [cx, cy];
  return (
    <>
      {items.map((child, i) => (
        <g
          key={i}
          className={`hx-anim hx-anim-${mode}`}
          style={
            {
              "--hx-i": start + i,
              "--hx-stagger": `${step}ms`,
              ...(duration ? { "--hx-dur": `${duration}ms` } : {}),
              transformBox: "view-box",
              transformOrigin: `${ox}px ${oy}px`,
            } as React.CSSProperties
          }
        >
          {child}
        </g>
      ))}
    </>
  );
}

/** Single-element reveal (same modes as Sequence). */
export function Reveal({
  mode = "fade",
  index = 0,
  origin,
  children,
}: {
  mode?: Exclude<RevealMode, "draw">;
  index?: number;
  origin?: [number, number];
  children: React.ReactNode;
}) {
  return (
    <Sequence mode={mode} start={index} origin={origin}>
      {children}
    </Sequence>
  );
}

/** Continuous rotation of a group around a point. Static when motion is off. */
export function Spin({
  cx,
  cy,
  period = 24,
  reverse,
  children,
}: {
  cx?: number;
  cy?: number;
  /** Seconds per revolution. */
  period?: number;
  reverse?: boolean;
  children: React.ReactNode;
}) {
  const g = useGraphic();
  if (!g.animate) return <g>{children}</g>;
  return (
    <g
      className={`hx-anim ${reverse ? "hx-anim-spin-rev" : "hx-anim-spin"}`}
      style={
        {
          "--hx-dur": `${period}s`,
          transformBox: "view-box",
          transformOrigin: `${cx ?? g.cx}px ${cy ?? g.cy}px`,
        } as React.CSSProperties
      }
    >
      {children}
    </g>
  );
}

/** Expanding signal rings from a point. Static: two fixed faint rings. */
export function SignalPulse({
  x,
  y,
  r = 24,
  rings = 2,
  period = 2.4,
  tone: t = "accent",
  weight,
}: {
  x: number;
  y: number;
  r?: number;
  rings?: number;
  period?: number;
  tone?: Tone;
  weight?: Weight;
}) {
  const { animate } = useGraphic();
  const sw = useStroke();
  const c = tone(t);
  if (!animate) {
    return (
      <g fill="none" stroke={c} strokeWidth={sw(weight, "hair")}>
        {Array.from({ length: rings }, (_, i) => (
          <circle key={i} cx={x} cy={y} r={(r * (i + 1)) / (rings + 0.6)} opacity={0.5 - i * 0.18} />
        ))}
      </g>
    );
  }
  return (
    <g fill="none" stroke={c} strokeWidth={sw(weight, "hair")}>
      {Array.from({ length: rings }, (_, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          className="hx-anim hx-anim-pulse"
          style={{ "--hx-dur": `${period}s`, "--hx-delay": `${(period / rings) * i}s` } as React.CSSProperties}
        />
      ))}
    </g>
  );
}

/** Path with dashes flowing along it (data in transit). */
export function DataFlow({
  d,
  dash = [2, 6],
  speed = 1.6,
  reverse,
  tone: t = "accent",
  weight,
  opacity = 1,
}: {
  d: string;
  dash?: [number, number];
  /** Seconds per dash cycle ×(dash total / 8). */
  speed?: number;
  reverse?: boolean;
  tone?: Tone;
  weight?: Weight;
  opacity?: number;
}) {
  const { animate } = useGraphic();
  const sw = useStroke();
  const total = dash[0] + dash[1];
  return (
    <path
      d={d}
      fill="none"
      stroke={tone(t)}
      strokeWidth={sw(weight, "light")}
      strokeDasharray={dash.join(" ")}
      opacity={opacity}
      className={animate ? "hx-anim hx-anim-flow" : undefined}
      style={animate ? ({ "--hx-flow": `${reverse ? total * 3 : -total * 3}px`, "--hx-dur": `${speed}s` } as React.CSSProperties) : undefined}
    />
  );
}

/** A marker travelling along a path (SMIL). Static: marker parked at `rest` (0–1). */
export function Courier({
  d,
  duration = 3,
  delay = 0,
  r = 1.6,
  rest = 0.6,
  tone: t = "accent",
}: {
  d: string;
  duration?: number;
  delay?: number;
  r?: number;
  rest?: number;
  tone?: Tone;
}) {
  const { animate } = useGraphic();
  const id = useDefId("courier");
  const pathRef = React.useRef<SVGPathElement>(null);
  const [pt, setPt] = React.useState<[number, number] | null>(null);
  React.useEffect(() => {
    if (animate || !pathRef.current) return;
    const p = pathRef.current;
    const q = p.getPointAtLength(p.getTotalLength() * rest);
    setPt([q.x, q.y]);
  }, [animate, d, rest]);
  return (
    <g>
      <path id={id} ref={pathRef} d={d} fill="none" stroke="none" />
      {animate ? (
        <circle r={r} fill={tone(t)} className="hx-anim-only">
          <animateMotion dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" rotate="auto">
            <mpath href={`#${id}`} />
          </animateMotion>
        </circle>
      ) : (
        pt && <circle cx={pt[0]} cy={pt[1]} r={r} fill={tone(t)} />
      )}
    </g>
  );
}

/**
 * Rotating radar-style sweep: a leading edge plus stepped trailing wedges
 * (no gradients or glow). Static: parked at `angle`.
 */
export function ScanSweep({
  cx,
  cy,
  r0 = 0,
  r1,
  angle = 40,
  trail = 36,
  period = 6,
  tone: t = "accent",
  weight,
}: {
  cx?: number;
  cy?: number;
  r0?: number;
  r1: number;
  angle?: number;
  trail?: number;
  period?: number;
  tone?: Tone;
  weight?: Weight;
}) {
  const g = useGraphic();
  const sw = useStroke();
  const x = cx ?? g.cx;
  const y = cy ?? g.cy;
  const c = tone(t);
  const steps = 6;
  const body = (
    <g>
      {Array.from({ length: steps }, (_, i) => (
        <path
          key={i}
          d={sectorPath(x, y, r0, r1, angle - (trail * (i + 1)) / steps, angle - (trail * i) / steps)}
          fill={c}
          opacity={0.16 * (1 - i / steps)}
        />
      ))}
      <line
        x1={x + r0 * Math.sin((angle * Math.PI) / 180)}
        y1={y - r0 * Math.cos((angle * Math.PI) / 180)}
        x2={x + r1 * Math.sin((angle * Math.PI) / 180)}
        y2={y - r1 * Math.cos((angle * Math.PI) / 180)}
        stroke={c}
        strokeWidth={sw(weight, "light")}
      />
    </g>
  );
  return (
    <Spin cx={x} cy={y} period={period}>
      {body}
    </Spin>
  );
}

/** Horizontal scanning line across a region. Static: hidden (no residue). */
export function ScanLine({
  x,
  y,
  width,
  height,
  period = 4,
  tone: t = "accent",
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  period?: number;
  tone?: Tone;
}) {
  const { animate } = useGraphic();
  const sw = useStroke();
  if (!animate) return null;
  return (
    <g
      className="hx-anim hx-anim-scan-x"
      style={{ "--hx-span": `${width}px`, "--hx-dur": `${period}s` } as React.CSSProperties}
    >
      <line x1={x} y1={y} x2={x} y2={y + height} stroke={tone(t)} strokeWidth={sw("fine")} opacity={0.7} />
      <rect x={x - 10} y={y} width={10} height={height} fill={tone(t)} opacity={0.06} />
    </g>
  );
}

/**
 * Segment activation: renders `count` children (via render prop) with a
 * stepped on-sequence. Static: all segments in their final state.
 */
export function useActivation() {
  const { animate } = useGraphic();
  return React.useCallback(
    (i: number, step = 22): { className?: string; style?: React.CSSProperties } =>
      animate
        ? { className: "hx-anim hx-anim-activate", style: { "--hx-i": i, "--hx-stagger": `${step}ms` } as React.CSSProperties }
        : {},
    [animate]
  );
}

/** Path drawn on (stroke reveal). Uses pathLength=1, so avoid on dashed paths. */
export function useDrawOn() {
  const { animate } = useGraphic();
  return React.useCallback(
    (i = 0, dur?: number): React.SVGProps<SVGPathElement> =>
      animate
        ? {
            pathLength: 1,
            className: "hx-anim hx-anim-draw",
            style: { "--hx-i": i, ...(dur ? { "--hx-dur": `${dur}ms` } : {}) } as React.CSSProperties,
          }
        : {},
    [animate]
  );
}
