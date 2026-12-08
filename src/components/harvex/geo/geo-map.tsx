"use client";

import * as React from "react";
import {
  Graphic,
  labelProps,
  tone,
  useDefId,
  useGraphic,
  useStroke,
  type GraphicProps,
  type PrimitiveBase,
  type Tone,
} from "../core/graphic";
import { DataFlow, SignalPulse } from "../core/motion";
import { useHatch } from "../core/defs";
import { TechSymbol } from "../symbols/symbols";
import { useInView } from "../../obsidian/motion";
import { LAND_RINGS } from "./data/land-110m";
import { BORDER_LINES } from "./data/borders-110m";
import { LAND_MASK_B64, LAND_MASK_H, LAND_MASK_W } from "./data/land-mask";
import {
  flatAspect,
  flatProjection,
  graticule,
  greatCircle,
  makeLandLookup,
  orthographic,
  pathFromLines,
  sphericalCap,
  unflatten,
  type GeoPoint,
  type GeoProjection,
  type LonLat,
  type ProjectionKind,
} from "./projection";

/* -------------------------------------------------------------------------- */
/*  Context                                                                   */
/* -------------------------------------------------------------------------- */

const GeoContext = React.createContext<GeoProjection | null>(null);

/** The active projection inside <OrthographicMap> / <FlatWorldMap>. */
export function useGeo(): GeoProjection {
  const ctx = React.useContext(GeoContext);
  if (!ctx) throw new Error("Geographic layers must be rendered inside <OrthographicMap> or <FlatWorldMap>.");
  return ctx;
}

const LAND = LAND_RINGS.map(unflatten);
/** 2-decimal rounding keeps SSR and client attributes identical. */
const rnd = (v: number) => Math.round(v * 100) / 100;
const BORDERS = BORDER_LINES.map(unflatten);

export interface LayerBase extends PrimitiveBase {
  visible?: boolean;
}

type MapFrameProps = Omit<GraphicProps, "width" | "height" | "children" | "size"> & {
  /** Coordinate width (user units); also display width unless `size`/`fluid`. */
  width?: number;
  /** Display width in px. */
  size?: number;
  children?: React.ReactNode;
};

/* -------------------------------------------------------------------------- */
/*  OrthographicMap                                                           */
/* -------------------------------------------------------------------------- */

export interface OrthographicMapProps extends MapFrameProps {
  /** View centre. */
  center?: GeoPoint;
  /** Screen roll, degrees. */
  roll?: number;
  /** Auto-rotation in degrees of longitude per second (motion only). */
  spin?: number;
  padding?: number;
  /** Draw the limb (horizon circle). */
  limb?: boolean;
  /** Faint disk fill behind everything (keeps back-side lines legible). */
  disk?: Tone | "none";
}

function GlobeBody({ center, roll, spin, padding, limb, disk, width, children }: Required<Pick<OrthographicMapProps, "center" | "roll" | "spin" | "padding" | "limb" | "disk" | "width">> & { children?: React.ReactNode }) {
  const g = useGraphic();
  const sw = useStroke();
  const [offset, setOffset] = React.useState(0);
  const [ref, inView] = useInView<SVGGElement>({ rootMargin: "60px" });
  const running = g.animate && spin !== 0 && inView;

  React.useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      acc += dt;
      // ~30 fps is plenty for a slow globe and halves the SVG work.
      if (acc >= 33) {
        const step = acc;
        acc = 0;
        setOffset((o) => (o + (spin * step) / 1000) % 360);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running, spin]);

  const proj = React.useMemo(
    () => orthographic({ width, height: width, center: [center.lon + offset, center.lat], roll, padding }),
    [width, center.lon, center.lat, offset, roll, padding]
  );
  const clipId = useDefId("globe-clip");
  return (
    <GeoContext.Provider value={proj}>
      <g ref={ref}>
        <defs>
          <clipPath id={clipId}>
            <path d={proj.outline()} />
          </clipPath>
        </defs>
        {disk !== "none" && <path d={proj.outline()} fill={tone(disk)} />}
        {children}
        {limb && <path d={proj.outline()} fill="none" stroke={tone("ink-2")} strokeWidth={sw("fine")} />}
      </g>
    </GeoContext.Provider>
  );
}

/** Orthographic globe container. Children are geographic layers. */
export function OrthographicMap({
  width = 300,
  center = { lat: 20, lon: 10 },
  roll = 0,
  spin = 0,
  padding = 10,
  limb = true,
  disk = "ink-5",
  children,
  ...graphic
}: OrthographicMapProps) {
  return (
    <Graphic width={width} height={width} {...graphic}>
      <GlobeBody center={center} roll={roll} spin={spin} padding={padding} limb={limb} disk={disk} width={width}>
        {children}
      </GlobeBody>
    </Graphic>
  );
}

/* -------------------------------------------------------------------------- */
/*  FlatWorldMap                                                              */
/* -------------------------------------------------------------------------- */

export interface FlatWorldMapProps extends MapFrameProps {
  projection?: Exclude<ProjectionKind, "orthographic">;
  padding?: number;
  /** Draw the projection outline (sphere edge). */
  outline?: boolean;
}

function FlatBody({ projection, width, padding, outline, children }: { projection: Exclude<ProjectionKind, "orthographic">; width: number; padding: number; outline: boolean; children?: React.ReactNode }) {
  const sw = useStroke();
  const proj = React.useMemo(() => flatProjection(projection, { width, padding }), [projection, width, padding]);
  return (
    <GeoContext.Provider value={proj}>
      {children}
      {outline && <path d={proj.outline()} fill="none" stroke={tone("ink-3")} strokeWidth={sw("fine")} />}
    </GeoContext.Provider>
  );
}

/** Flat world map (Equal Earth by default). Same layer system as the globe. */
export function FlatWorldMap({ width = 640, projection = "equal-earth", padding = 6, outline = true, children, ...graphic }: FlatWorldMapProps) {
  const height = Math.round((width - 2 * padding) / flatAspect(projection) + 2 * padding);
  return (
    <Graphic width={width} height={height} {...graphic}>
      <FlatBody projection={projection} width={width} padding={padding} outline={outline}>
        {children}
      </FlatBody>
    </Graphic>
  );
}

/* -------------------------------------------------------------------------- */
/*  LatitudeLongitudeGrid                                                     */
/* -------------------------------------------------------------------------- */

export interface LatitudeLongitudeGridProps extends LayerBase {
  /** Degrees between lines. */
  step?: number;
  /** Draw the far side of a globe (dashed, faint). */
  backside?: boolean;
  /** Emphasise the equator and prime meridian. */
  emphasis?: boolean;
  /** Label meridians/parallels on flat maps. */
  labels?: boolean;
}

export function LatitudeLongitudeGrid({ step = 15, backside = true, emphasis = true, labels = false, visible = true, tone: t = "ink-4", weight, opacity = 1, className }: LatitudeLongitudeGridProps) {
  const p = useGeo();
  const sw = useStroke();
  const { front, back, eq, label } = React.useMemo(() => {
    const { meridians, parallels } = graticule(step, 2, p.kind === "mercator" ? 80 : 90);
    const all = [...meridians, ...parallels];
    const isMain = (l: LonLat[]) => (l[0][0] === 0 && l[l.length - 1][0] === 0) || (l[0][1] === 0 && l[l.length - 1][1] === 0);
    const main = all.filter(isMain);
    const rest = all.filter((l) => !isMain(l));
    const lbl: { x: number; y: number; text: string; anchor: "middle" | "end" }[] = [];
    if (labels && !p.sphere) {
      for (const m of meridians) {
        const lon = m[0][0];
        if (lon % (step * 2) !== 0) continue;
        const pt = p.project(lon, p.kind === "mercator" ? -80 : -90);
        lbl.push({ x: pt.x, y: pt.y + 8, text: `${Math.abs(lon)}°${lon < 0 ? "W" : lon > 0 ? "E" : ""}`, anchor: "middle" });
      }
      for (const par of parallels) {
        const lat = par[0][1];
        const pt = p.project(-180, lat);
        lbl.push({ x: pt.x - 3, y: pt.y, text: `${Math.abs(lat)}°${lat < 0 ? "S" : lat > 0 ? "N" : ""}`, anchor: "end" });
      }
    }
    return {
      front: pathFromLines(rest.flatMap((l) => p.line(l))),
      back: p.sphere && backside ? pathFromLines(rest.flatMap((l) => p.backLine(l))) : "",
      eq: pathFromLines(main.flatMap((l) => p.line(l))),
      label: lbl,
    };
  }, [p, step, backside, labels]);
  if (!visible) return null;
  return (
    <g className={className} opacity={opacity} fill="none">
      {back && <path d={back} stroke={tone("ink-5")} strokeWidth={sw(weight, "hair")} strokeDasharray="1 2.5" />}
      <path d={front} stroke={tone(t)} strokeWidth={sw(weight, "hair")} />
      <path d={eq} stroke={tone(emphasis ? "ink-3" : t)} strokeWidth={sw(weight, emphasis ? "fine" : "hair")} />
      {label.map((l, i) => (
        <text key={i} x={rnd(l.x)} y={rnd(l.y)} textAnchor={l.anchor} dominantBaseline="central" {...labelProps(5, "ink-3", 0.06)}>
          {l.text}
        </text>
      ))}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  LandLayer / BorderLayer                                                   */
/* -------------------------------------------------------------------------- */

export interface LandLayerProps extends LayerBase {
  /** outline: coastlines; fill: solid land; dots: half-tone land mask. */
  variant?: "outline" | "fill" | "dots" | "hatch";
  /** Fill tone for fill/hatch variants. */
  fill?: Tone;
  /** Dot spacing in degrees (dots variant). */
  density?: number;
  /** Dot radius in user units. */
  dotSize?: number;
}

export function LandLayer({ variant = "outline", fill = "ink-5", density = 2, dotSize = 0.7, visible = true, tone: t = "ink-2", weight, opacity = 1, className }: LandLayerProps) {
  const p = useGeo();
  const sw = useStroke();
  const hatch = useHatch({ tone: t, spacing: 2.6, weight: 0.4 });
  const paths = React.useMemo(() => {
    if (variant === "dots") return { fillD: "", lineD: "", dots: landDots(p, density, dotSize) };
    return {
      fillD: variant === "fill" || variant === "hatch" ? LAND.map((r) => p.polygon(r)).join("") : "",
      lineD: pathFromLines(LAND.flatMap((r) => p.line([...r, r[0]]))),
      dots: null,
    };
  }, [p, variant, density, dotSize]);
  if (!visible) return null;
  if (paths.dots) {
    return (
      <g className={className} opacity={opacity}>
        {paths.dots.map((d, i) => (
          <path key={i} d={d.d} fill={tone(t)} opacity={d.alpha} />
        ))}
      </g>
    );
  }
  return (
    <g className={className} opacity={opacity}>
      {variant === "hatch" && hatch.def}
      {paths.fillD && <path d={paths.fillD} fill={variant === "hatch" ? hatch.fill : tone(fill)} fillRule="evenodd" />}
      <path d={paths.lineD} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "fine")} strokeLinejoin="round" />
    </g>
  );
}

/**
 * Land as a half-tone dot field from the 1° mask. Rows are spaced equally in
 * latitude and dots per row scale with cos(lat), so density is equal-area.
 * Globe dots are bucketed by depth for a cheap fade toward the limb.
 */
function landDots(p: GeoProjection, step: number, r: number) {
  const isLand = makeLandLookup(LAND_MASK_B64, LAND_MASK_W, LAND_MASK_H);
  const buckets = p.sphere ? 4 : 1;
  const ds = Array.from({ length: buckets }, () => "");
  const rr = Math.round(r * 100) / 100;
  const maxLat = p.kind === "mercator" ? 80 : 88;
  for (let lat = -maxLat + step / 2; lat < maxLat; lat += step) {
    const lonStep = step / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    const n = Math.floor(360 / lonStep);
    const off = (n * lonStep - 360) / 2;
    for (let i = 0; i < n; i++) {
      const lon = -180 + i * lonStep - off + lonStep / 2;
      if (!isLand(lon, lat)) continue;
      const pt = p.project(lon, lat);
      if (!pt.visible) continue;
      const b = p.sphere ? Math.min(buckets - 1, Math.floor(pt.depth * buckets)) : 0;
      const x = Math.round(pt.x * 100) / 100;
      const y = Math.round(pt.y * 100) / 100;
      ds[b] += `M${x - rr} ${y}a${rr} ${rr} 0 1 0 ${2 * rr} 0a${rr} ${rr} 0 1 0 ${-2 * rr} 0`;
    }
  }
  return ds.map((d, i) => ({ d, alpha: buckets === 1 ? 1 : 0.25 + (0.75 * (i + 1)) / buckets }));
}

export function BorderLayer({ visible = true, tone: t = "ink-4", weight, opacity = 1, className }: LayerBase) {
  const p = useGeo();
  const sw = useStroke();
  const d = React.useMemo(() => pathFromLines(BORDERS.flatMap((l) => p.line(l))), [p]);
  if (!visible) return null;
  return <path className={className} d={d} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")} strokeDasharray="2 1" opacity={opacity} />;
}

/* -------------------------------------------------------------------------- */
/*  GeographicMarker                                                          */
/* -------------------------------------------------------------------------- */

export interface GeographicMarkerProps extends LayerBase, GeoPoint {
  label?: string;
  sublabel?: string;
  /** Marker glyph: a built-in shape or any TechSymbol name. */
  symbol?: "dot" | "ring" | "cross" | "diamond" | (string & {});
  size?: number;
  pulse?: boolean;
  /** Label offset direction. */
  labelSide?: "right" | "left";
}

export function GeographicMarker({ lat, lon, label, sublabel, symbol = "ring", size = 5, pulse = false, labelSide = "right", visible = true, tone: t = "accent", weight, opacity = 1, className }: GeographicMarkerProps) {
  const p = useGeo();
  const sw = useStroke();
  const pt = p.project(lon, lat);
  if (!visible || !pt.visible) return null;
  const c = tone(t);
  const x = Math.round(pt.x * 100) / 100;
  const y = Math.round(pt.y * 100) / 100;
  // Fade markers toward the limb so they sit on the sphere.
  const fade = p.sphere ? 0.45 + 0.55 * Math.min(1, pt.depth * 2.5) : 1;
  let glyph: React.ReactNode;
  if (symbol === "dot") glyph = <circle cx={x} cy={y} r={size * 0.35} fill={c} />;
  else if (symbol === "ring")
    glyph = (
      <>
        <circle cx={x} cy={y} r={size * 0.55} fill="none" stroke={c} strokeWidth={sw(weight, "fine")} />
        <circle cx={x} cy={y} r={size * 0.16} fill={c} />
      </>
    );
  else if (symbol === "cross") glyph = <path d={`M${x - size * 0.6} ${y}h${size * 1.2}M${x} ${y - size * 0.6}v${size * 1.2}`} stroke={c} strokeWidth={sw(weight, "fine")} />;
  else if (symbol === "diamond") glyph = <path d={`M${x} ${y - size * 0.6}l${size * 0.6} ${size * 0.6}l${-size * 0.6} ${size * 0.6}l${-size * 0.6} ${-size * 0.6}Z`} fill="none" stroke={c} strokeWidth={sw(weight, "fine")} />;
  else glyph = <TechSymbol name={symbol} x={x} y={y} size={size * 1.6} tone={t} weight={weight} />;
  const dir = labelSide === "right" ? 1 : -1;
  return (
    <g className={className} opacity={opacity * fade}>
      {pulse && <SignalPulse x={x} y={y} r={size * 2.4} rings={2} tone={t} />}
      {glyph}
      {label && (
        <>
          <path d={`M${x + dir * size * 0.8} ${y}l${dir * 4} -4h${dir * 3}`} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />
          <text x={x + dir * (size * 0.8 + 8)} y={y - 4} textAnchor={dir > 0 ? "start" : "end"} dominantBaseline="central" {...labelProps(5.5, "ink", 0.12)}>
            {label}
          </text>
          {sublabel && (
            <text x={x + dir * (size * 0.8 + 8)} y={y + 3} textAnchor={dir > 0 ? "start" : "end"} dominantBaseline="central" {...labelProps(4.5, "ink-3", 0.08)}>
              {sublabel}
            </text>
          )}
        </>
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  GeographicConnection                                                      */
/* -------------------------------------------------------------------------- */

export interface GeographicConnectionProps extends LayerBase {
  from: GeoPoint;
  to: GeoPoint;
  /** Arc altitude as a fraction of the globe radius at mid-route (globes), or px lift on flat maps scaled by distance. */
  lift?: number;
  /** Animated data flow along the route. */
  flow?: boolean;
  dash?: string;
}

export function GeographicConnection({ from, to, lift = 0.08, flow = false, dash, visible = true, tone: t = "accent", weight, opacity = 1, className }: GeographicConnectionProps) {
  const p = useGeo();
  const sw = useStroke();
  const lines = React.useMemo(() => {
    const route = greatCircle([from.lon, from.lat], [to.lon, to.lat]);
    const n = route.length - 1;
    if (p.sphere) {
      // Lifted arc: altitude follows sin(πt); keep the run visible while
      // it is in front of, or outside, the disk.
      const out: [number, number][][] = [];
      let cur: [number, number][] = [];
      route.forEach(([lo, la], i) => {
        const pr = p.project(lo, la, lift * Math.sin((Math.PI * i) / n));
        if (pr.visible) cur.push([pr.x, pr.y]);
        else if (cur.length) {
          out.push(cur);
          cur = [];
        }
      });
      if (cur.length) out.push(cur);
      return out.filter((l) => l.length > 1);
    }
    const runs = p.line(route);
    if (!lift || runs.length !== 1) return runs;
    // Flat maps: lift perpendicular in screen space, proportional to route length.
    const r = runs[0];
    const len = Math.hypot(r[r.length - 1][0] - r[0][0], r[r.length - 1][1] - r[0][1]);
    return [r.map(([x, y], i) => [x, y - len * lift * Math.sin((Math.PI * i) / (r.length - 1))] as [number, number])];
  }, [p, from.lat, from.lon, to.lat, to.lon, lift]);
  if (!visible || !lines.length) return null;
  const d = pathFromLines(lines);
  return (
    <g className={className} opacity={opacity}>
      <path d={d} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "fine")} strokeDasharray={dash} opacity={flow ? 0.45 : 1} />
      {flow && <DataFlow d={d} tone={t} weight={weight ?? "light"} dash={[3, 9]} speed={2.2} />}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  GeographicCoverage                                                        */
/* -------------------------------------------------------------------------- */

export interface GeographicCoverageProps extends LayerBase, GeoPoint {
  /** Ground radius of the footprint, km. */
  radiusKm: number;
  variant?: "outline" | "hatch" | "fill";
  /** Concentric inner rings (e.g. 3 → 1/3, 2/3 radius rings). */
  rings?: number;
  label?: string;
}

export function GeographicCoverage({ lat, lon, radiusKm, variant = "hatch", rings = 0, label, visible = true, tone: t = "accent", weight, opacity = 1, className }: GeographicCoverageProps) {
  const p = useGeo();
  const sw = useStroke();
  const hatch = useHatch({ tone: t, spacing: 2.8, weight: 0.45 });
  const { fillD, lineD, inner, labelPt } = React.useMemo(() => {
    const cap = sphericalCap([lon, lat], radiusKm);
    const innerLines = Array.from({ length: rings }, (_, i) => pathFromLines(p.line(sphericalCap([lon, lat], (radiusKm * (i + 1)) / (rings + 1)))));
    const top = p.project(lon, Math.min(89, lat + (radiusKm / 6371) * (180 / Math.PI)));
    return { fillD: p.polygon(cap.slice(0, -1)), lineD: pathFromLines(p.line(cap)), inner: innerLines, labelPt: top };
  }, [p, lat, lon, radiusKm, rings]);
  if (!visible || (!lineD && !fillD)) return null;
  return (
    <g className={className} opacity={opacity}>
      {variant === "hatch" && hatch.def}
      {variant !== "outline" && fillD && <path d={fillD} fill={variant === "hatch" ? hatch.fill : tone(t)} fillOpacity={variant === "fill" ? 0.1 : 0.7} fillRule="evenodd" />}
      <path d={lineD} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "fine")} />
      {inner.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={tone(t)} strokeWidth={sw(weight, "hair")} strokeDasharray="1 2" />
      ))}
      {label && labelPt.visible && (
        <text x={rnd(labelPt.x)} y={rnd(labelPt.y - 3)} textAnchor="middle" {...labelProps(5, t, 0.14)}>
          {label}
        </text>
      )}
    </g>
  );
}
