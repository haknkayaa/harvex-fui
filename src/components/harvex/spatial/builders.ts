/**
 * Geometry builders shared by the spatial components. Everything is
 * deterministic (seeded) so frames are reproducible.
 */
import { fbm2, rng } from "../core/math";
import { TONE, type LabelLayer, type LineLayer, type SpatialLabel, type SpatialLayer } from "./engine";

const TAU = Math.PI * 2;

/* -------------------------------------------------------------------------- */
/*  Procedural point shapes                                                   */
/* -------------------------------------------------------------------------- */

export type ProceduralShape = "sphere" | "torus" | "terrain" | "helix" | "galaxy" | "knot" | "scan";

export function buildShape(shape: ProceduralShape, count: number, seed = 0x0b5d1a): Float32Array {
  const rnd = rng(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = rnd();
    const v = rnd();
    const w = rnd();
    let x = 0, y = 0, z = 0;
    switch (shape) {
      case "sphere": {
        const th = u * TAU;
        const ph = Math.acos(2 * v - 1);
        const r = 0.92 + (w - 0.5) * 0.04;
        x = r * Math.sin(ph) * Math.cos(th);
        y = r * Math.cos(ph);
        z = r * Math.sin(ph) * Math.sin(th);
        break;
      }
      case "torus": {
        const a = u * TAU, b = v * TAU;
        const r = 0.28 + (w - 0.5) * 0.03;
        x = (0.66 + r * Math.cos(b)) * Math.cos(a);
        y = r * Math.sin(b);
        z = (0.66 + r * Math.cos(b)) * Math.sin(a);
        break;
      }
      case "terrain": {
        x = u * 2 - 1;
        z = v * 2 - 1;
        y = 0.38 * fbm2(x * 1.4 + 3, z * 1.4 + 1, 5, 4) - 0.1 + (w - 0.5) * 0.01;
        break;
      }
      case "helix": {
        const t = u * TAU * 2.25;
        const strand = v < 0.5 ? 0 : Math.PI;
        const r = 0.46 + (w - 0.5) * 0.04;
        x = Math.cos(t + strand) * r;
        z = Math.sin(t + strand) * r;
        y = (u * 2 - 1) * 0.95;
        if (w > 0.86) {
          const k = (w - 0.86) / 0.14;
          x = Math.cos(t) * r * (1 - 2 * k);
          z = Math.sin(t) * r * (1 - 2 * k);
        }
        break;
      }
      case "galaxy": {
        const arm = Math.floor(v * 3);
        const d = Math.pow(u, 0.6);
        const ang = d * 5.2 + (arm * TAU) / 3 + (w - 0.5) * 0.5;
        const spread = 0.08 * (1 - d) + 0.03;
        x = Math.cos(ang) * d + (w - 0.5) * spread;
        z = Math.sin(ang) * d + (v * 3 - arm - 0.5) * spread;
        y = (w - 0.5) * 0.12 * (1 - d);
        break;
      }
      case "knot": {
        // (3,2) torus knot with a thin tube.
        const t = u * TAU;
        const rr = 0.42 + 0.2 * Math.cos(3 * t);
        const cx = rr * Math.cos(2 * t);
        const cz = rr * Math.sin(2 * t);
        const cy = 0.2 * Math.sin(3 * t);
        const a = v * TAU;
        const tube = 0.07 + (w - 0.5) * 0.01;
        x = (cx + tube * Math.cos(a) * Math.cos(2 * t)) * 1.5;
        z = (cz + tube * Math.cos(a) * Math.sin(2 * t)) * 1.5;
        y = (cy + tube * Math.sin(a)) * 1.5;
        break;
      }
      case "scan": {
        // A "room" scan: floor, two walls and a few boxes — lidar-like.
        const k = w;
        if (k < 0.4) {
          x = u * 2 - 1; z = v * 2 - 1; y = -0.6;
        } else if (k < 0.6) {
          x = -1; z = v * 2 - 1; y = -0.6 + u * 1.1;
        } else if (k < 0.75) {
          z = -1; x = v * 2 - 1; y = -0.6 + u * 1.1;
        } else {
          const box = Math.floor(((k - 0.75) / 0.25) * 3);
          const [bx, bz, bw, bh] = [[-0.3, 0.2, 0.3, 0.5], [0.45, -0.35, 0.22, 0.8], [0.35, 0.5, 0.25, 0.3]][box];
          const face = Math.floor(u * 5);
          const a = v * 2 - 1;
          const b = (u * 5 - face) * 2 - 1;
          if (face === 0) { x = bx + a * bw; z = bz + b * bw; y = -0.6 + bh; }
          else if (face === 1) { x = bx + bw; z = bz + a * bw; y = -0.6 + ((b + 1) / 2) * bh; }
          else if (face === 2) { x = bx - bw; z = bz + a * bw; y = -0.6 + ((b + 1) / 2) * bh; }
          else if (face === 3) { z = bz + bw; x = bx + a * bw; y = -0.6 + ((b + 1) / 2) * bh; }
          else { z = bz - bw; x = bx + a * bw; y = -0.6 + ((b + 1) / 2) * bh; }
        }
        x += (rnd() - 0.5) * 0.008;
        y += (rnd() - 0.5) * 0.008;
        z += (rnd() - 0.5) * 0.008;
        break;
      }
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/*  Height grids                                                              */
/* -------------------------------------------------------------------------- */

export interface HeightGrid {
  cols: number;
  rows: number;
  /** Row-major heights (any units; normalised by the consumer). */
  values: ArrayLike<number>;
}

export function proceduralHeights(cols: number, rows: number, seed = 4, ridged = false): HeightGrid {
  const values = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = (i / (cols - 1)) * 2 - 1;
      const z = (j / (rows - 1)) * 2 - 1;
      let h = fbm2(x * 1.3 + 5, z * 1.3 + 2, ridged ? 4 : 5, seed);
      if (ridged) h = 1 - Math.abs(fbm2(x * 0.9 + 5, z * 0.9 + 2, 4, seed) * 1.6) + 0.25 * h;
      h += 0.55 * Math.exp(-((x + 0.25) ** 2 + (z - 0.1) ** 2) / 0.12);
      values[j * cols + i] = h;
    }
  return { cols, rows, values };
}

/** Normalise heights to [lo, hi]. */
export function normalizeHeights(values: ArrayLike<number>, lo = -0.35, hi = 0.35) {
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i < values.length; i++) {
    if (values[i] < mn) mn = values[i];
    if (values[i] > mx) mx = values[i];
  }
  const out = new Float32Array(values.length);
  const span = mx - mn || 1;
  for (let i = 0; i < values.length; i++) out[i] = lo + ((values[i] - mn) / span) * (hi - lo);
  return out;
}

/* -------------------------------------------------------------------------- */
/*  Reference layers                                                          */
/* -------------------------------------------------------------------------- */

export interface GridOptions {
  /** Floor height. */
  y?: number;
  extent?: number;
  divisions?: number;
  /** Axis gizmo at the floor corner. */
  axes?: boolean;
  /** Tick labels along the front and side edges. */
  ticks?: boolean;
  /** Domain printed on ticks. */
  domain?: [number, number];
  unit?: string;
  axisLabels?: [string, string, string];
}

/** Floor grid + edge ticks + axis gizmo as engine layers. */
export function gridLayers({
  y = -1,
  extent = 1,
  divisions = 10,
  axes = true,
  ticks = true,
  domain = [-1, 1],
  unit = "",
  axisLabels = ["X", "Y", "Z"],
}: GridOptions = {}): SpatialLayer[] {
  const minor: number[] = [];
  const major: number[] = [];
  for (let i = 0; i <= divisions; i++) {
    const t = -extent + (2 * extent * i) / divisions;
    const target = i % 5 === 0 || i === divisions ? major : minor;
    target.push(t, y, -extent, t, y, extent, -extent, y, t, extent, y, t);
  }
  const layers: SpatialLayer[] = [
    { kind: "lines", positions: new Float32Array(minor), tone: TONE.ink4, alpha: 0.7, width: 0.5 },
    { kind: "lines", positions: new Float32Array(major), tone: TONE.ink3, alpha: 0.8, width: 0.6 },
  ];
  // Edge ticks (front edge along X, left edge along Z).
  const tick: number[] = [];
  const labels: SpatialLabel[] = [];
  if (ticks) {
    for (let i = 0; i <= divisions; i += Math.max(1, divisions / 5)) {
      const t = -extent + (2 * extent * i) / divisions;
      tick.push(t, y, extent, t, y, extent + 0.05, -extent - 0.05, y, t, -extent, y, t);
      const v = domain[0] + ((domain[1] - domain[0]) * i) / divisions;
      const txt = `${Number(v.toFixed(2))}${i === divisions ? unit : ""}`;
      labels.push({ p: [t, y, extent + 0.12], text: txt, tone: TONE.ink3, offset: [0, 0], marker: "none", leader: false, align: "center" });
    }
    layers.push({ kind: "lines", positions: new Float32Array(tick), tone: TONE.ink2, width: 0.6 });
  }
  if (axes) {
    const o = -extent;
    const L = 0.32;
    const ax = [o, y, o, o + L, y, o, o, y, o, o, y + L, o, o, y, o, o, y, o + L];
    layers.push({ kind: "lines", positions: new Float32Array(ax), tone: TONE.ink, width: 1, depthFade: false });
    labels.push(
      { p: [o + L + 0.05, y, o], text: axisLabels[0], tone: TONE.ink, offset: [0, 0], marker: "none", leader: false },
      { p: [o, y + L + 0.06, o], text: axisLabels[1], tone: TONE.ink, offset: [0, 0], marker: "none", leader: false },
      { p: [o, y, o + L + 0.06], text: axisLabels[2], tone: TONE.ink, offset: [0, 0], marker: "none", leader: false }
    );
  }
  if (labels.length) layers.push({ kind: "labels", items: labels, size: 8 } as LabelLayer);
  return layers;
}

/** Wireframe box (12 edges) with corner ticks only when `corners`. */
export function boxLayer(ext: [number, number, number] = [1, 1, 1], corners = false, tone: number = TONE.ink4): LineLayer {
  const [a, b, c] = ext;
  const pts: number[] = [];
  const v = [
    [-a, -b, -c], [a, -b, -c], [a, b, -c], [-a, b, -c],
    [-a, -b, c], [a, -b, c], [a, b, c], [-a, b, c],
  ];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (const [i, j] of edges) {
    const p = v[i], q = v[j];
    if (corners) {
      const k = 0.14;
      pts.push(p[0], p[1], p[2], p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k);
      pts.push(q[0], q[1], q[2], q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k, q[2] + (p[2] - q[2]) * k);
    } else pts.push(...p, ...q);
  }
  return { kind: "lines", positions: new Float32Array(pts), tone, width: corners ? 0.9 : 0.5 };
}

/** Quantile threshold of an array (0–1). */
export function quantile(values: ArrayLike<number>, q: number) {
  const s = Array.from(values).sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))] ?? 0;
}
