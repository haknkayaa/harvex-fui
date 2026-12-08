"use client";

import * as React from "react";
import { useObsReducedMotion } from "../../obsidian/motion";

/* -------------------------------------------------------------------------- */
/*  Tones — a neutral ink hierarchy first, accent second.                     */
/*  Every tone is a CSS colour, so graphics stay themeable and still read in  */
/*  pure monochrome (set `monochrome` on <Graphic>).                          */
/* -------------------------------------------------------------------------- */

export type Tone =
  | "ink" // primary linework and readouts
  | "ink-2" // secondary structure
  | "ink-3" // tertiary scale work
  | "ink-4" // reference grids
  | "ink-5" // faintest fills / guides
  | "accent"
  | "accent-2" // accent at reduced strength
  | "accent-3"
  | "warn"
  | "alert"
  | "ok"
  | "none"
  | (string & {});

const INK = "var(--hx-ink, #E6E9EE)";
const ACCENT = "var(--hx-accent, var(--obs-accent, #8A9DB0))";
const mix = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

const TONES: Record<string, string> = {
  ink: INK,
  "ink-2": mix(INK, 64),
  "ink-3": mix(INK, 38),
  "ink-4": mix(INK, 18),
  "ink-5": mix(INK, 8),
  accent: ACCENT,
  "accent-2": mix(ACCENT, 58),
  "accent-3": mix(ACCENT, 26),
  warn: "var(--hx-warn, #C2954E)",
  alert: "var(--hx-alert, #C25E5E)",
  ok: "var(--hx-ok, #6D9C85)",
  none: "none",
};

/** Resolve a tone keyword (or any CSS colour) to a CSS colour string. */
export function tone(t: Tone | undefined, fallback: Tone = "ink"): string {
  const key = t ?? fallback;
  return TONES[key] ?? key;
}

/** Same tone at a given alpha (0–1). */
export function toneAlpha(t: Tone | undefined, alpha: number): string {
  return mix(tone(t), Math.round(alpha * 100));
}

/* -------------------------------------------------------------------------- */
/*  Line-weight hierarchy                                                     */
/* -------------------------------------------------------------------------- */

export type Weight = "hair" | "fine" | "light" | "regular" | "medium" | "bold" | number;

const WEIGHTS: Record<Exclude<Weight, number>, number> = {
  hair: 0.5,
  fine: 0.75,
  light: 1,
  regular: 1.35,
  medium: 2,
  bold: 3,
};

/* -------------------------------------------------------------------------- */
/*  Graphic context                                                           */
/* -------------------------------------------------------------------------- */

export interface GraphicContextValue {
  width: number;
  height: number;
  cx: number;
  cy: number;
  /** Multiplier for every stroke drawn by primitives. */
  strokeScale: number;
  /** Motion allowed: Graphic `animate` prop AND not reduced motion / FX off. */
  animate: boolean;
  /** Unique id prefix for defs (gradients, clip paths, text paths). */
  uid: string;
}

const GraphicContext = React.createContext<GraphicContextValue | null>(null);

const DEFAULT_CTX: GraphicContextValue = {
  width: 240,
  height: 240,
  cx: 120,
  cy: 120,
  strokeScale: 1,
  animate: false,
  uid: "hx",
};

export function useGraphic(): GraphicContextValue {
  return React.useContext(GraphicContext) ?? DEFAULT_CTX;
}

/** Stroke width in user units for a weight keyword, scaled by the Graphic. */
export function useStroke() {
  const { strokeScale } = useGraphic();
  return React.useCallback(
    (w: Weight | undefined, fallback: Weight = "fine") => {
      const key = w ?? fallback;
      return (typeof key === "number" ? key : WEIGHTS[key]) * strokeScale;
    },
    [strokeScale]
  );
}

/** Stable per-instance id for SVG defs. */
export function useDefId(name: string) {
  const { uid } = useGraphic();
  const local = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return `${uid}-${name}-${local}`;
}

/* -------------------------------------------------------------------------- */
/*  Typography                                                                */
/* -------------------------------------------------------------------------- */

export const FONT_MONO = "var(--hx-font-mono, var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace))";
export const FONT_SANS = "var(--hx-font-sans, var(--font-sans, ui-sans-serif, system-ui, sans-serif))";

/** Common SVG text props for compact technical labels. */
export function labelProps(size = 7, t: Tone = "ink-2", spacing = 0.12): React.SVGProps<SVGTextElement> {
  return {
    fontFamily: FONT_MONO,
    fontSize: size,
    fill: tone(t),
    letterSpacing: `${spacing}em`,
    style: { fontVariantNumeric: "tabular-nums" },
  };
}

/* -------------------------------------------------------------------------- */
/*  Shared motion stylesheet (hoisted + deduped by React 19)                  */
/* -------------------------------------------------------------------------- */

const GRAPHIC_CSS = `
.hx-graphic{overflow:visible}
.hx-graphic text{user-select:none}
@keyframes hx-reveal{from{opacity:0}}
@keyframes hx-sweep{from{opacity:0;transform:rotate(var(--hx-from,-24deg))}}
@keyframes hx-rise{from{opacity:0;transform:translateY(4px)}}
@keyframes hx-draw{from{stroke-dashoffset:1}}
@keyframes hx-grow{from{transform:scale(var(--hx-sx,1),var(--hx-sy,0))}}
@keyframes hx-spin{to{transform:rotate(360deg)}}
@keyframes hx-spin-rev{to{transform:rotate(-360deg)}}
@keyframes hx-flow{to{stroke-dashoffset:var(--hx-flow,-24)}}
@keyframes hx-pulse{0%{opacity:.9;transform:scale(.15)}80%{opacity:0}100%{opacity:0;transform:scale(1)}}
@keyframes hx-blink{0%,49%{opacity:1}50%,100%{opacity:.25}}
@keyframes hx-activate{from{opacity:.08}}
@keyframes hx-scan-x{from{transform:translateX(0)}to{transform:translateX(var(--hx-span,100px))}}
.hx-anim-reveal{animation:hx-reveal var(--hx-dur,520ms) cubic-bezier(.2,.7,.2,1) backwards;animation-delay:calc(var(--hx-i,0) * var(--hx-stagger,70ms))}
.hx-anim-sweep{animation:hx-sweep var(--hx-dur,900ms) cubic-bezier(.16,.84,.24,1) backwards;animation-delay:calc(var(--hx-i,0) * var(--hx-stagger,70ms))}
.hx-anim-rise{animation:hx-rise var(--hx-dur,520ms) cubic-bezier(.2,.7,.2,1) backwards;animation-delay:calc(var(--hx-i,0) * var(--hx-stagger,50ms))}
.hx-anim-draw{stroke-dasharray:1;animation:hx-draw var(--hx-dur,1100ms) cubic-bezier(.45,.05,.2,1) backwards;animation-delay:calc(var(--hx-i,0) * var(--hx-stagger,80ms))}
.hx-anim-grow{animation:hx-grow var(--hx-dur,700ms) cubic-bezier(.2,.7,.2,1) backwards;animation-delay:calc(var(--hx-i,0) * var(--hx-stagger,18ms))}
.hx-anim-activate{animation:hx-activate var(--hx-dur,260ms) steps(2,end) backwards;animation-delay:calc(var(--hx-i,0) * var(--hx-stagger,28ms))}
.hx-anim-spin{animation:hx-spin var(--hx-dur,24s) linear infinite}
.hx-anim-spin-rev{animation:hx-spin-rev var(--hx-dur,36s) linear infinite}
.hx-anim-flow{animation:hx-flow var(--hx-dur,1.6s) linear infinite}
.hx-anim-pulse{animation:hx-pulse var(--hx-dur,2.4s) cubic-bezier(.2,.6,.3,1) infinite;animation-delay:var(--hx-delay,0s);transform-box:fill-box;transform-origin:center}
.hx-anim-blink{animation:hx-blink var(--hx-dur,1.2s) steps(1,end) infinite}
.hx-anim-scan-x{animation:hx-scan-x var(--hx-dur,4s) linear infinite}
.hx-static .hx-anim,[data-obs-motion="off"] .hx-anim{animation:none!important}
.hx-static .hx-anim-only,[data-obs-motion="off"] .hx-anim-only{display:none}
@media (prefers-reduced-motion:reduce){.hx-anim{animation:none!important}.hx-anim-only{display:none}}
`;

export function GraphicStyles() {
  return (
    <style href="harvex-graphics" precedence="harvex">
      {GRAPHIC_CSS}
    </style>
  );
}

/* -------------------------------------------------------------------------- */
/*  <Graphic> — the coordinate space every primitive draws into               */
/* -------------------------------------------------------------------------- */

export interface GraphicProps extends Omit<React.SVGProps<SVGSVGElement>, "width" | "height" | "viewBox" | "ref"> {
  /** Coordinate-space width (user units). Also the rendered width unless `fluid`. */
  width?: number;
  /** Coordinate-space height (user units). Defaults to `width`. */
  height?: number;
  /** Rendered size in px (square shorthand). Overrides width/height for display only. */
  size?: number;
  /** Stretch to the container width, keeping the aspect ratio. */
  fluid?: boolean;
  /** Position when nested inside another <Graphic> (shared coordinate space). */
  x?: number;
  y?: number;
  /** Override the accent colour for this graphic (any CSS colour). */
  accent?: string;
  /** Render accent tones as neutral ink. */
  monochrome?: boolean;
  /** Global stroke multiplier for every primitive inside. */
  strokeScale?: number;
  /** Enable motion (still gated by reduced-motion and the FX toggle). */
  animate?: boolean;
  /** Accessible name; when omitted the graphic is decorative. */
  title?: string;
  description?: string;
  children?: React.ReactNode;
}

/**
 * Root SVG coordinate space with a transparent background. Nest Graphics to
 * overlay several instruments in one coordinate system: a nested Graphic
 * renders an inner `<svg>` positioned at `x`/`y` in the parent's units.
 */
export function Graphic({
  width = 240,
  height,
  size,
  fluid,
  x,
  y,
  accent,
  monochrome,
  strokeScale,
  animate = true,
  title,
  description,
  className,
  style,
  children,
  ...rest
}: GraphicProps) {
  const parent = React.useContext(GraphicContext);
  const reduced = useObsReducedMotion();
  const h = height ?? width;
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const allowMotion = animate && !reduced && (parent ? parent.animate : true);
  const scale = (strokeScale ?? 1) * (parent?.strokeScale ?? 1);

  const ctx = React.useMemo<GraphicContextValue>(
    () => ({
      width,
      height: h,
      cx: width / 2,
      cy: h / 2,
      strokeScale: scale,
      animate: allowMotion,
      uid: `hx${id}`,
    }),
    [width, h, scale, allowMotion, id]
  );

  const vars: Record<string, string> = {};
  if (accent) vars["--hx-accent"] = accent;
  if (monochrome) {
    vars["--hx-accent"] = "var(--hx-ink, #E6E9EE)";
    vars["--hx-warn"] = "var(--hx-ink, #E6E9EE)";
    vars["--hx-alert"] = "var(--hx-ink, #E6E9EE)";
    vars["--hx-ok"] = "var(--hx-ink, #E6E9EE)";
  }

  const a11y = title
    ? { role: "img" as const, "aria-label": title }
    : { "aria-hidden": true as const };

  const cls = ["hx-graphic", allowMotion ? "" : "hx-static", className].filter(Boolean).join(" ");

  if (parent) {
    return (
      <GraphicContext.Provider value={ctx}>
        <svg
          x={x}
          y={y}
          width={size ?? width}
          height={size ? (size * h) / width : h}
          viewBox={`0 0 ${width} ${h}`}
          overflow="visible"
          className={cls}
          style={{ ...vars, ...style } as React.CSSProperties}
          {...rest}
        >
          {children}
        </svg>
      </GraphicContext.Provider>
    );
  }

  const displayW = size ?? width;
  const displayH = size ? (size * h) / width : h;

  return (
    <GraphicContext.Provider value={ctx}>
      <GraphicStyles />
      <svg
        viewBox={`0 0 ${width} ${h}`}
        width={fluid ? "100%" : displayW}
        height={fluid ? undefined : displayH}
        className={cls}
        style={{ display: "block", maxWidth: "100%", height: fluid ? "auto" : undefined, ...vars, ...style } as React.CSSProperties}
        {...a11y}
        {...rest}
      >
        {title && <title>{title}</title>}
        {description && <desc>{description}</desc>}
        {children}
      </svg>
    </GraphicContext.Provider>
  );
}

/** Inline style helper for staggered motion classes. */
export function stagger(i: number, extra?: React.CSSProperties): React.CSSProperties {
  return { ["--hx-i" as string]: i, ...extra } as React.CSSProperties;
}

/** Common props every primitive accepts. */
export interface PrimitiveBase {
  tone?: Tone;
  weight?: Weight;
  opacity?: number;
  className?: string;
}
