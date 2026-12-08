"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Composition surfaces: how a graphic sits on the page. Graphics never need
 * an opaque card — pick the lightest mode that keeps the hierarchy legible.
 *
 *  transparent  nothing but the content
 *  frameless    header row + partial hairline divider, open on all sides
 *  instrument   open registration corners and side reference ticks
 *  panel        chamfered technical panel drawn in SVG, with a header strip
 *  overlay      translucent, blurred plate for graphics layered over others
 *  dense        tight padding, edge micro-rulers and a sub-grid
 */
export type SurfaceMode = "transparent" | "frameless" | "instrument" | "panel" | "overlay" | "dense";

const INK = "var(--obs-text)";
/** Locale-independent uppercase (CSS `uppercase` under lang="tr" turns i → İ). */
const up = (s: string) => s.toUpperCase();
const ink = (a: number) => `rgb(var(--obs-ink-rgb) / ${a})`;

/** Element size via ResizeObserver (0×0 during SSR). */
function useSize<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/* -------------------------------------------------------------------------- */
/*  Annotation                                                                */
/* -------------------------------------------------------------------------- */

export interface AnnotationProps {
  /** Anchor position in % of the positioned parent. */
  x: number;
  y: number;
  /** Label offset from the anchor in px (elbow leader). */
  dx?: number;
  dy?: number;
  title: string;
  value?: React.ReactNode;
  /** Accent the anchor and value. */
  accent?: boolean;
  className?: string;
}

/** HTML label pinned to a point of a graphic, joined by an elbow leader. */
export function Annotation({ x, y, dx = 48, dy = -28, title, value, accent, className }: AnnotationProps) {
  const right = dx >= 0;
  const elbow = Math.abs(dy) * 0.9;
  const w = Math.abs(dx);
  const h = Math.abs(dy);
  const color = accent ? "var(--obs-accent)" : ink(0.62);
  return (
    <div className={cn("pointer-events-none absolute z-10", className)} style={{ left: `${x}%`, top: `${y}%` }}>
      <svg
        className="absolute overflow-visible"
        style={{ left: right ? 0 : -w, top: dy < 0 ? -h : 0 }}
        width={Math.max(1, w)}
        height={Math.max(1, h)}
        aria-hidden="true"
      >
        <path
          d={
            right
              ? `M0 ${dy < 0 ? h : 0}L${Math.min(elbow, w)} ${dy < 0 ? 0 : h}H${w}`
              : `M${w} ${dy < 0 ? h : 0}L${w - Math.min(elbow, w)} ${dy < 0 ? 0 : h}H0`
          }
          fill="none"
          stroke={ink(0.4)}
          strokeWidth={0.75}
        />
      </svg>
      <span className="absolute -left-[3px] -top-[3px] h-[6px] w-[6px] rounded-full border" style={{ borderColor: color }} />
      <div
        className="absolute whitespace-nowrap font-mono leading-tight"
        style={{
          left: right ? dx + 4 : undefined,
          right: right ? undefined : -dx + 4,
          top: dy - 7,
          textAlign: right ? "left" : "right",
        }}
      >
        <div className="text-[9px] tracking-[0.18em]" style={{ color: ink(0.42) }}>
          {up(title)}
        </div>
        {value !== undefined && (
          <div className="obs-tabular text-[13px] tracking-tight" style={{ color: accent ? "var(--obs-accent)" : INK }}>
            {value}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  GraphicStack                                                              */
/* -------------------------------------------------------------------------- */

export interface GraphicStackProps {
  children: React.ReactNode;
  /** Alignment of the overlaid layers. */
  align?: "center" | "start";
  /** Annotations pinned over the stack. */
  annotations?: AnnotationProps[];
  className?: string;
}

/**
 * Layers graphics in one box: the first child is in flow and defines the
 * size, every following child is absolutely overlaid on it.
 */
export function GraphicStack({ children, align = "center", annotations, className }: GraphicStackProps) {
  const items = React.Children.toArray(children);
  return (
    <div className={cn("relative inline-block", className)}>
      {items[0]}
      {items.slice(1).map((child, i) => (
        <div
          key={i}
          className={cn("pointer-events-none absolute inset-0 flex", align === "center" ? "items-center justify-center" : "items-start justify-start")}
        >
          <div className="pointer-events-auto">{child}</div>
        </div>
      ))}
      {annotations?.map((a, i) => <Annotation key={i} {...a} />)}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Surface                                                                   */
/* -------------------------------------------------------------------------- */

export interface SurfaceProps {
  mode?: SurfaceMode;
  title?: string;
  /** Short index code, e.g. "SCI-04". */
  code?: string;
  /** Right-aligned readout in the header. */
  meta?: React.ReactNode;
  /** Annotations pinned over the content area. */
  annotations?: AnnotationProps[];
  /** Content padding in px (mode default otherwise). */
  padding?: number;
  className?: string;
  contentClassName?: string;
  children?: React.ReactNode;
}

function Header({ title, code, meta, divider }: { title?: string; code?: string; meta?: React.ReactNode; divider?: "partial" | "full" | "none" }) {
  if (!title && !code && !meta) return null;
  return (
    <div className="relative">
      <div className="flex items-baseline justify-between gap-3 pb-2 font-mono text-[10px] tracking-[0.18em]">
        <span className="flex items-baseline gap-2 truncate">
          {code && <span style={{ color: ink(0.38) }}>{up(code)}</span>}
          {title && <span style={{ color: ink(0.72) }}>{up(title)}</span>}
        </span>
        {meta !== undefined && (
          <span className="obs-tabular shrink-0" style={{ color: ink(0.5) }}>
            {typeof meta === "string" ? up(meta) : meta}
          </span>
        )}
      </div>
      {divider === "partial" && (
        <div aria-hidden="true" className="relative h-px">
          <span className="absolute left-0 top-0 h-px w-[38%]" style={{ background: ink(0.22) }} />
          <span className="absolute left-[38%] top-[-2px] h-[5px] w-px" style={{ background: ink(0.4) }} />
          <span className="absolute left-[calc(38%+6px)] top-0 h-px w-[6%]" style={{ background: ink(0.1) }} />
          <span className="absolute right-0 top-0 h-px w-[10%]" style={{ background: ink(0.22) }} />
          <span className="absolute right-[10%] top-[-2px] h-[5px] w-px" style={{ background: ink(0.4) }} />
        </div>
      )}
      {divider === "full" && <div aria-hidden="true" className="h-px" style={{ background: ink(0.12) }} />}
    </div>
  );
}

function Corners({ size = 12, inset = 0 }: { size?: number; inset?: number }) {
  const s = size;
  const base = "pointer-events-none absolute";
  const st = { width: s, height: s };
  const path = "M0.5 " + s + "V0.5H" + s;
  const corner = (cls: string, rot: number) => (
    <svg className={cn(base, cls)} style={{ ...st, margin: inset }} viewBox={`0 0 ${s} ${s}`} aria-hidden="true">
      <path d={path} fill="none" stroke={ink(0.55)} strokeWidth={1} transform={`rotate(${rot} ${s / 2} ${s / 2})`} />
    </svg>
  );
  return (
    <>
      {corner("left-0 top-0", 0)}
      {corner("right-0 top-0", 90)}
      {corner("bottom-0 right-0", 180)}
      {corner("bottom-0 left-0", 270)}
    </>
  );
}

function SideTicks() {
  const tick = "pointer-events-none absolute";
  return (
    <>
      <span className={cn(tick, "left-1/2 top-0 h-[5px] w-px")} style={{ background: ink(0.4) }} />
      <span className={cn(tick, "bottom-0 left-1/2 h-[5px] w-px")} style={{ background: ink(0.4) }} />
      <span className={cn(tick, "left-0 top-1/2 h-px w-[5px]")} style={{ background: ink(0.4) }} />
      <span className={cn(tick, "right-0 top-1/2 h-px w-[5px]")} style={{ background: ink(0.4) }} />
      {[0.25, 0.75].map((k) => (
        <React.Fragment key={k}>
          <span className={cn(tick, "left-0 h-px w-[3px]")} style={{ top: `${k * 100}%`, background: ink(0.22) }} />
          <span className={cn(tick, "right-0 h-px w-[3px]")} style={{ top: `${k * 100}%`, background: ink(0.22) }} />
        </React.Fragment>
      ))}
    </>
  );
}

function PanelFrame({ w, h, headerH }: { w: number; h: number; headerH: number }) {
  if (!w || !h) return null;
  const k = 12;
  const x0 = 0.5;
  const y0 = 0.5;
  const x1 = w - 0.5;
  const y1 = h - 0.5;
  const outline = `M${x0} ${y0}H${x1 - k}L${x1} ${y0 + k}V${y1}H${x0 + k}L${x0} ${y1 - k}Z`;
  const tabX = Math.min(180, w * 0.4);
  const strip = headerH ? `M${x0} ${headerH}H${tabX}L${tabX + 6} ${headerH - 6}H${x1 - 40}` : "";
  return (
    <svg className="pointer-events-none absolute inset-0" width={w} height={h} aria-hidden="true">
      <path d={outline} fill="color-mix(in srgb, var(--obs-surface) 92%, transparent)" stroke={ink(0.16)} strokeWidth={1} />
      {strip && <path d={strip} fill="none" stroke={ink(0.12)} strokeWidth={1} />}
      <path d={`M${x1 - k + 3} ${y0 + 1.5}L${x1 - 1.5} ${y0 + k - 3}`} stroke={ink(0.45)} strokeWidth={1} />
      <path d={`M${x0 + 1.5} ${y1 - k + 3}L${x0 + k - 3} ${y1 - 1.5}`} stroke={ink(0.45)} strokeWidth={1} />
      <path d={`M${x0} ${y0 + 18}V${y0}H${x0 + 18}`} fill="none" stroke={ink(0.5)} strokeWidth={1} />
    </svg>
  );
}

function Rulers({ w, h }: { w: number; h: number }) {
  if (!w || !h) return null;
  const step = 8;
  let top = "";
  let left = "";
  const labels: React.ReactNode[] = [];
  for (let x = 0; x <= w; x += step) {
    const major = x % (step * 10) === 0;
    top += `M${x + 0.5} 0v${major ? 6 : x % (step * 5) === 0 ? 4 : 2}`;
    if (major && x > 0 && x < w - 20)
      labels.push(
        <text key={`t${x}`} x={x + 3} y={8} fontSize={7} fill={ink(0.3)} fontFamily="var(--font-mono)">
          {x / step}
        </text>
      );
  }
  for (let y = 0; y <= h; y += step) {
    const major = y % (step * 10) === 0;
    left += `M0 ${y + 0.5}h${major ? 6 : y % (step * 5) === 0 ? 4 : 2}`;
  }
  return (
    <svg className="pointer-events-none absolute inset-0" width={w} height={h} aria-hidden="true">
      <path d={top} stroke={ink(0.28)} strokeWidth={1} />
      <path d={left} stroke={ink(0.28)} strokeWidth={1} />
      <path d={`M0 0.5H${w}M0.5 0V${h}`} stroke={ink(0.14)} strokeWidth={1} />
      {labels}
    </svg>
  );
}

export function Surface({ mode = "frameless", title, code, meta, annotations, padding, className, contentClassName, children }: SurfaceProps) {
  const [ref, size] = useSize<HTMLDivElement>();
  const content = (pad: number) => (
    <div className={cn("relative", contentClassName)} style={{ padding: pad }}>
      {children}
      {annotations?.map((a, i) => <Annotation key={i} {...a} />)}
    </div>
  );

  switch (mode) {
    case "transparent":
      return (
        <div className={cn("relative", className)} data-surface={mode}>
          {content(padding ?? 0)}
        </div>
      );

    case "frameless":
      return (
        <div className={cn("relative", className)} data-surface={mode}>
          <Header title={title} code={code} meta={meta} divider="partial" />
          {content(padding ?? 12)}
        </div>
      );

    case "instrument":
      return (
        <div className={cn("relative p-3", className)} data-surface={mode}>
          <Corners />
          <SideTicks />
          {(title || code || meta) && (
            <div className="px-3 pt-1">
              <Header title={title} code={code} meta={meta} divider="none" />
            </div>
          )}
          {content(padding ?? 8)}
        </div>
      );

    case "panel":
      return (
        <div ref={ref} className={cn("relative", className)} data-surface={mode}>
          <PanelFrame w={size.w} h={size.h} headerH={title || code || meta ? 34 : 0} />
          <div className="relative">
            {(title || code || meta) && (
              <div className="h-[34px] px-4 pt-[11px]">
                <Header title={title} code={code} meta={meta} divider="none" />
              </div>
            )}
            {content(padding ?? 16)}
          </div>
        </div>
      );

    case "overlay":
      return (
        <div
          className={cn("relative overflow-hidden backdrop-blur-sm", className)}
          style={{ background: "color-mix(in srgb, var(--obs-surface) 55%, transparent)", boxShadow: `inset 0 1px 0 ${ink(0.12)}` }}
          data-surface={mode}
        >
          <div className="obs-grid-bg pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
          <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px w-10" style={{ background: "var(--obs-accent)" }} />
          <div className="relative px-3 pt-2.5">
            <Header title={title} code={code} meta={meta} divider="none" />
          </div>
          <div className="relative">{content(padding ?? 10)}</div>
        </div>
      );

    case "dense":
      return (
        <div ref={ref} className={cn("relative", className)} data-surface={mode}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: `radial-gradient(${ink(0.1)} 0.6px, transparent 0.6px)`, backgroundSize: "8px 8px" }}
          />
          <Rulers w={size.w} h={size.h} />
          <div className="relative pl-3 pt-3">
            {(title || code || meta) && (
              <div className="px-1.5 pt-1">
                <Header title={title} code={code} meta={meta} divider="full" />
              </div>
            )}
            {content(padding ?? 4)}
          </div>
        </div>
      );
  }
}
