/**
 * Harvex spatial engine — a small, dependency-free Canvas2D renderer for
 * points, line segments, polylines and projected labels.
 *
 * Coordinates are model units; scenes are authored to fit roughly inside the
 * unit cube [-1, 1]³. Y is up. The camera orbits the origin (yaw around Y,
 * then pitch around X) with perspective or orthographic projection.
 *
 * Canvas2D is used deliberately: at the budgets the graphics layer targets
 * (≤ ~20k points, a few thousand segments) it is fast, needs no WebGL context
 * (no context-loss handling, no limit on instances per page) and composites
 * transparently over SVG instruments.
 */

/* -------------------------------------------------------------------------- */
/*  Tones                                                                     */
/* -------------------------------------------------------------------------- */

/** Tone indices used by layers (match the SVG graphics tone hierarchy). */
export const TONE = {
  ink: 0,
  ink2: 1,
  ink3: 2,
  ink4: 3,
  accent: 4,
  accent2: 5,
  warn: 6,
  alert: 7,
} as const;
export type ToneIndex = (typeof TONE)[keyof typeof TONE];

/** Base colours (rgb) + tone alpha multipliers, resolved from CSS at runtime. */
export interface Palette {
  ink: [number, number, number];
  accent: [number, number, number];
  warn: [number, number, number];
  alert: [number, number, number];
}

const TONE_ALPHA = [1, 0.64, 0.38, 0.18, 1, 0.58, 1, 1];

export function toneRgb(p: Palette, t: number): [number, number, number] {
  if (t === TONE.accent || t === TONE.accent2) return p.accent;
  if (t === TONE.warn) return p.warn;
  if (t === TONE.alert) return p.alert;
  return p.ink;
}

export const DEFAULT_PALETTE: Palette = {
  ink: [230, 233, 238],
  accent: [138, 157, 176],
  warn: [194, 149, 78],
  alert: [194, 94, 94],
};

/* -------------------------------------------------------------------------- */
/*  Layers                                                                    */
/* -------------------------------------------------------------------------- */

export interface PointLayer {
  kind: "points";
  /** xyz triples. */
  positions: Float32Array;
  /** Number of points to draw (defaults to positions.length / 3). */
  count?: number;
  /** Per-point tone indices (overrides `tone`). */
  tones?: Uint8Array;
  tone?: number;
  /** Per-point alpha multiplier 0–1. */
  values?: Float32Array;
  alpha?: number;
  /** Size multiplier on the view's point size. */
  size?: number;
  /** Ignore the view's render budget (small, important layers such as nodes). */
  exempt?: boolean;
}

export interface LineLayer {
  kind: "lines";
  /** Segments as xyz xyz (6 floats each). */
  positions: Float32Array;
  count?: number;
  tone?: number;
  alpha?: number;
  width?: number;
  dash?: number[];
  /** Fade with depth (default true). */
  depthFade?: boolean;
}

export interface PolylineLayer {
  kind: "polylines";
  /** Each path is xyz triples. */
  paths: Float32Array[];
  closed?: boolean;
  tone?: number;
  alpha?: number;
  width?: number;
  dash?: number[];
  depthFade?: boolean;
}

export interface SpatialLabel {
  p: [number, number, number];
  text: string;
  tone?: number;
  /** Screen offset of the label from its anchor (px). */
  offset?: [number, number];
  align?: CanvasTextAlign;
  /** Draw a leader from anchor to text. */
  leader?: boolean;
  /** Anchor marker. */
  marker?: "none" | "dot" | "ring" | "cross";
}

export interface LabelLayer {
  kind: "labels";
  items: SpatialLabel[];
  size?: number;
  alpha?: number;
}

export type SpatialLayer = PointLayer | LineLayer | PolylineLayer | LabelLayer;

export interface SpatialScene {
  layers: SpatialLayer[];
  /**
   * Advance the simulation to time `t` (ms). Mutate layer buffers in place.
   * Called every running frame; called once with `staticTime` when motion
   * is off so the static frame is complete.
   */
  update?: (t: number, dt: number) => void;
  /** Time used for the static (reduced-motion) frame. */
  staticTime?: number;
}

/* -------------------------------------------------------------------------- */
/*  Camera / projection                                                       */
/* -------------------------------------------------------------------------- */

export type Projection = "perspective" | "orthographic";

export interface CameraState {
  yaw: number;
  pitch: number;
  /** Screen scale multiplier. */
  zoom: number;
  /** Camera distance (perspective strength; larger = flatter). */
  distance: number;
  projection: Projection;
}

export const DEFAULT_CAMERA: CameraState = {
  yaw: 0.62,
  pitch: 0.34,
  zoom: 1,
  distance: 3.4,
  projection: "perspective",
};

export type Projector = (x: number, y: number, z: number, out: Float64Array) => void;

/**
 * Returns a projector writing [screenX, screenY, depth01, perspScale] into
 * `out`. depth01: 0 = far, 1 = near (for a scene within the unit sphere).
 */
export function makeProjector(cam: CameraState, w: number, h: number): Projector {
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const scale = Math.min(w, h) * 0.4 * cam.zoom;
  const cx0 = w / 2;
  const cy0 = h / 2;
  const d = cam.distance;
  const persp = cam.projection === "perspective";
  return (x, y, z, out) => {
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const f = persp ? d / (d + z2) : 1;
    out[0] = cx0 + x1 * scale * f;
    out[1] = cy0 - y2 * scale * f;
    const dep = (1 - z2 / 1.5) / 2;
    out[2] = dep < 0 ? 0 : dep > 1 ? 1 : dep;
    out[3] = f;
  };
}

/* -------------------------------------------------------------------------- */
/*  Rendering                                                                 */
/* -------------------------------------------------------------------------- */

export interface RenderOptions {
  palette: Palette;
  /** Base point size in CSS px. */
  pointSize: number;
  /** 0 = flat, 1 = strong depth falloff in alpha and size. */
  depthAttenuation: number;
  /** Max points drawn across non-exempt point layers (deterministic stride). */
  maxPoints: number;
  fontFamily?: string;
}

export interface RenderStats {
  points: number;
  segments: number;
}

const ALPHA_BUCKETS = 8;
const tmp = new Float64Array(4);
const tmp2 = new Float64Array(4);

function rgba(c: [number, number, number], a: number) {
  return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
}

/** Draw a scene. The context must already carry the DPR transform. */
export function renderScene(
  ctx: CanvasRenderingContext2D,
  scene: SpatialScene,
  cam: CameraState,
  w: number,
  h: number,
  opts: RenderOptions
): RenderStats {
  ctx.clearRect(0, 0, w, h);
  const project = makeProjector(cam, w, h);
  const att = Math.max(0, Math.min(1, opts.depthAttenuation));
  const persp = cam.projection === "perspective";

  // Budget: shared stride across non-exempt point layers.
  let budgeted = 0;
  for (const l of scene.layers) if (l.kind === "points" && !l.exempt) budgeted += l.count ?? l.positions.length / 3;
  const stride = budgeted > opts.maxPoints ? Math.ceil(budgeted / opts.maxPoints) : 1;

  const stats: RenderStats = { points: 0, segments: 0 };

  for (const layer of scene.layers) {
    if (layer.kind === "points") {
      const n = layer.count ?? layer.positions.length / 3;
      const step = layer.exempt ? 1 : stride;
      const pos = layer.positions;
      const baseSize = opts.pointSize * (layer.size ?? 1);
      const layerAlpha = layer.alpha ?? 1;
      // Bucket by tone × alpha so each bucket is one fill() call.
      const buckets = new Map<number, number[]>();
      for (let i = 0; i < n; i += step) {
        const x = pos[i * 3];
        const y = pos[i * 3 + 1];
        const z = pos[i * 3 + 2];
        if (x !== x) continue; // NaN = hidden
        project(x, y, z, tmp);
        const sx = tmp[0];
        const sy = tmp[1];
        if (sx < -4 || sy < -4 || sx > w + 4 || sy > h + 4) continue;
        const depth = tmp[2];
        const t = layer.tones ? layer.tones[i] : layer.tone ?? TONE.ink2;
        let a = layerAlpha * TONE_ALPHA[t] * (1 - att + att * (0.15 + 0.85 * depth));
        if (layer.values) a *= layer.values[i];
        if (a <= 0.01) continue;
        const ab = Math.min(ALPHA_BUCKETS - 1, Math.floor(a * ALPHA_BUCKETS));
        const size = baseSize * (persp ? Math.min(1.6, Math.max(0.6, tmp[3])) : 1) * (1 + att * 0.6 * (depth - 0.5));
        const key = (t * ALPHA_BUCKETS + ab) * 2 + (size > baseSize * 1.08 ? 1 : 0);
        let arr = buckets.get(key);
        if (!arr) buckets.set(key, (arr = []));
        arr.push(sx, sy, size);
        stats.points++;
      }
      for (const [key, arr] of buckets) {
        const t = Math.floor(key / 2 / ALPHA_BUCKETS);
        const ab = Math.floor(key / 2) % ALPHA_BUCKETS;
        ctx.fillStyle = rgba(toneRgb(opts.palette, t), (ab + 0.5) / ALPHA_BUCKETS);
        ctx.beginPath();
        for (let k = 0; k < arr.length; k += 3) {
          const s = arr[k + 2];
          ctx.rect(arr[k] - s / 2, arr[k + 1] - s / 2, s, s);
        }
        ctx.fill();
      }
    } else if (layer.kind === "lines" || layer.kind === "polylines") {
      const t = layer.tone ?? TONE.ink3;
      const color = toneRgb(opts.palette, t);
      const baseA = (layer.alpha ?? 1) * TONE_ALPHA[t];
      const fade = layer.depthFade !== false && att > 0;
      const nb = fade ? 4 : 1;
      const paths: Path2D[] = Array.from({ length: nb }, () => new Path2D());
      const seg = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
        project(x0, y0, z0, tmp);
        project(x1, y1, z1, tmp2);
        const b = fade ? Math.min(nb - 1, Math.floor(((tmp[2] + tmp2[2]) / 2) * nb)) : 0;
        paths[b].moveTo(tmp[0], tmp[1]);
        paths[b].lineTo(tmp2[0], tmp2[1]);
        stats.segments++;
      };
      if (layer.kind === "lines") {
        const p = layer.positions;
        const n = layer.count ?? p.length / 6;
        for (let i = 0; i < n; i++) {
          const o = i * 6;
          if (p[o] !== p[o]) continue;
          seg(p[o], p[o + 1], p[o + 2], p[o + 3], p[o + 4], p[o + 5]);
        }
      } else {
        for (const path of layer.paths) {
          const m = path.length / 3;
          for (let i = 0; i < m - 1; i++) {
            const o = i * 3;
            if (path[o] !== path[o] || path[o + 3] !== path[o + 3]) continue;
            seg(path[o], path[o + 1], path[o + 2], path[o + 3], path[o + 4], path[o + 5]);
          }
          if (layer.closed && m > 2) seg(path[(m - 1) * 3], path[(m - 1) * 3 + 1], path[(m - 1) * 3 + 2], path[0], path[1], path[2]);
        }
      }
      ctx.lineWidth = layer.width ?? 0.75;
      ctx.setLineDash(layer.dash ?? []);
      for (let b = 0; b < nb; b++) {
        const depthMul = fade ? 1 - att + att * (0.2 + 0.8 * ((b + 0.5) / nb)) : 1;
        ctx.strokeStyle = rgba(color, baseA * depthMul);
        ctx.stroke(paths[b]);
      }
      ctx.setLineDash([]);
    } else if (layer.kind === "labels") {
      const size = layer.size ?? 9;
      ctx.font = `${size}px ${opts.fontFamily ?? '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace'}`;
      ctx.textBaseline = "middle";
      for (const it of layer.items) {
        project(it.p[0], it.p[1], it.p[2], tmp);
        const t = it.tone ?? TONE.ink2;
        const c = toneRgb(opts.palette, t);
        const a = (layer.alpha ?? 1) * TONE_ALPHA[t] * (1 - att * 0.6 + att * 0.6 * tmp[2]);
        const [dx, dy] = it.offset ?? [8, -8];
        const ax = tmp[0];
        const ay = tmp[1];
        ctx.strokeStyle = rgba(c, a * 0.7);
        ctx.fillStyle = rgba(c, a);
        ctx.lineWidth = 0.6;
        if (it.leader !== false && (dx !== 0 || dy !== 0)) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + dx * 0.7, ay + dy);
          ctx.lineTo(ax + dx, ay + dy);
          ctx.stroke();
        }
        const mk = it.marker ?? "ring";
        if (mk === "ring") {
          ctx.beginPath();
          ctx.arc(ax, ay, 2.6, 0, Math.PI * 2);
          ctx.stroke();
        } else if (mk === "dot") {
          ctx.beginPath();
          ctx.arc(ax, ay, 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (mk === "cross") {
          ctx.beginPath();
          ctx.moveTo(ax - 3, ay);
          ctx.lineTo(ax + 3, ay);
          ctx.moveTo(ax, ay - 3);
          ctx.lineTo(ax, ay + 3);
          ctx.stroke();
        }
        ctx.textAlign = it.align ?? (dx < 0 ? "right" : "left");
        ctx.fillText(it.text, ax + dx + (dx < 0 ? -3 : 3), ay + dy);
      }
    }
  }
  return stats;
}

/* -------------------------------------------------------------------------- */
/*  Palette resolution                                                        */
/* -------------------------------------------------------------------------- */

function parseColor(s: string): [number, number, number] | null {
  const m = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (m) return [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])];
  const srgb = s.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (srgb) return [Math.round(+srgb[1] * 255), Math.round(+srgb[2] * 255), Math.round(+srgb[3] * 255)];
  return null;
}

/**
 * Resolves the palette from CSS custom properties visible at `el`
 * (--hx-ink, --hx-accent → --obs-accent, --hx-warn, --hx-alert).
 */
export function resolvePalette(el: Element, opts: { accent?: string; monochrome?: boolean } = {}): Palette {
  if (typeof window === "undefined") return DEFAULT_PALETTE;
  const probe = document.createElement("span");
  probe.style.display = "none";
  el.appendChild(probe);
  const read = (css: string, fallback: [number, number, number]) => {
    probe.style.color = "";
    probe.style.color = css;
    return parseColor(getComputedStyle(probe).color) ?? fallback;
  };
  const ink = read("var(--hx-ink, #E6E9EE)", DEFAULT_PALETTE.ink);
  const accent = opts.monochrome ? ink : read(opts.accent ?? "var(--hx-accent, var(--obs-accent, #8A9DB0))", DEFAULT_PALETTE.accent);
  const warn = opts.monochrome ? ink : read("var(--hx-warn, #C2954E)", DEFAULT_PALETTE.warn);
  const alert = opts.monochrome ? ink : read("var(--hx-alert, #C25E5E)", DEFAULT_PALETTE.alert);
  probe.remove();
  return { ink, accent, warn, alert };
}

/* -------------------------------------------------------------------------- */
/*  Buffer helpers                                                            */
/* -------------------------------------------------------------------------- */

export type PointInput = Float32Array | ArrayLike<number> | [number, number, number][];

/** Accepts flat xyz arrays or [x, y, z] tuples. */
export function toFloat32(points: PointInput): Float32Array {
  if (points instanceof Float32Array) return points;
  const arr = points as ArrayLike<unknown>;
  if (arr.length && Array.isArray(arr[0])) {
    const tuples = points as [number, number, number][];
    const out = new Float32Array(tuples.length * 3);
    tuples.forEach((p, i) => {
      out[i * 3] = p[0];
      out[i * 3 + 1] = p[1];
      out[i * 3 + 2] = p[2];
    });
    return out;
  }
  return Float32Array.from(points as ArrayLike<number>);
}

/** Centre and uniformly scale points into [-extent, extent]³ (returns a copy). */
export function normalizePoints(src: Float32Array, extent = 0.95): Float32Array {
  const n = src.length / 3;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++) {
      const v = src[i * 3 + k];
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
  const span = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1;
  const s = (2 * extent) / span;
  const out = new Float32Array(src.length);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++) out[i * 3 + k] = (src[i * 3 + k] - (min[k] + max[k]) / 2) * s;
  return out;
}

/** Push a segment into a growable number array. */
export function pushSeg(a: number[], x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
  a.push(x0, y0, z0, x1, y1, z1);
}
