/**
 * Harvex graphics math. Angle convention everywhere in the graphics layer:
 * degrees, 0° = 12 o'clock, increasing clockwise (instrument convention).
 */

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export type Vec2 = [number, number];

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const fmt = (v: number, digits = 0) =>
  Number.isFinite(v) ? v.toFixed(digits) : "—";
export const pad = (v: number, len = 3, digits = 0) => {
  const s = Math.abs(v).toFixed(digits);
  const [i, d] = s.split(".");
  return (v < 0 ? "−" : "") + i.padStart(len, "0") + (d ? "." + d : "");
};
/** Round to 2 decimals: keeps SVG path strings short and SSR-stable. */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** Point on a circle. 0° = top, clockwise. */
export function polar(cx: number, cy: number, r: number, deg: number): Vec2 {
  const a = (deg - 90) * DEG;
  // Quantised so server (Node) and client trig agree bit-for-bit during hydration.
  return [q3(cx + r * Math.cos(a)), q3(cy + r * Math.sin(a))];
}

/** Round to 3 decimals. */
export const q3 = (v: number) => Math.round(v * 1000) / 1000;

/** Open arc path from a0 to a1 (degrees, clockwise when a1 > a0). Handles full circles. */
export function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  if (r <= 0) return "";
  const sweep = a1 - a0;
  if (Math.abs(sweep) >= 359.999) {
    const [x0, y0] = polar(cx, cy, r, a0);
    const [x1, y1] = polar(cx, cy, r, a0 + 180);
    return `M${r2(x0)} ${r2(y0)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(x1)} ${r2(y1)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(x0)} ${r2(y0)}`;
  }
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const dir = sweep >= 0 ? 1 : 0;
  return `M${r2(x0)} ${r2(y0)}A${r2(r)} ${r2(r)} 0 ${large} ${dir} ${r2(x1)} ${r2(y1)}`;
}

/** Closed annular sector (ring segment) between radii r0 < r1. */
export function sectorPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  const sweep = a1 - a0;
  if (Math.abs(sweep) >= 359.999) {
    return `${arcPath(cx, cy, r1, a0, a0 + 360)}${r0 > 0 ? arcPath(cx, cy, r0, a0, a0 + 360) : ""}Z`;
  }
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const [ax, ay] = polar(cx, cy, r1, a0);
  const [bx, by] = polar(cx, cy, r1, a1);
  if (r0 <= 0) {
    return `M${r2(cx)} ${r2(cy)}L${r2(ax)} ${r2(ay)}A${r2(r1)} ${r2(r1)} 0 ${large} 1 ${r2(bx)} ${r2(by)}Z`;
  }
  const [cx2, cy2] = polar(cx, cy, r0, a1);
  const [dx, dy] = polar(cx, cy, r0, a0);
  return `M${r2(ax)} ${r2(ay)}A${r2(r1)} ${r2(r1)} 0 ${large} 1 ${r2(bx)} ${r2(by)}L${r2(cx2)} ${r2(cy2)}A${r2(r0)} ${r2(r0)} 0 ${large} 0 ${r2(dx)} ${r2(dy)}Z`;
}

/** Radial line segment at angle `deg` from r0 to r1. */
export function radialLine(cx: number, cy: number, r0: number, r1: number, deg: number): string {
  const [x0, y0] = polar(cx, cy, r0, deg);
  const [x1, y1] = polar(cx, cy, r1, deg);
  return `M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}`;
}

/** Angles from a0 to a1 at `step`, inclusive of the end when it lands on the grid. */
export function angleSteps(a0: number, a1: number, step: number): number[] {
  const out: number[] = [];
  if (step <= 0) return out;
  const full = Math.abs(a1 - a0) >= 359.999;
  const n = Math.floor((a1 - a0) / step + 1e-6);
  for (let i = 0; i <= n; i++) {
    if (full && i === n && n * step >= 359.999) break;
    out.push(a0 + i * step);
  }
  return out;
}

/** Polyline from points. */
export function linePath(points: Vec2[], close = false): string {
  if (!points.length) return "";
  let d = `M${r2(points[0][0])} ${r2(points[0][1])}`;
  for (let i = 1; i < points.length; i++) d += `L${r2(points[i][0])} ${r2(points[i][1])}`;
  return close ? d + "Z" : d;
}

/** Monotone-ish smooth curve (Catmull-Rom → cubic Bézier). */
export function smoothPath(points: Vec2[], tension = 0.5): string {
  if (points.length < 3) return linePath(points);
  let d = `M${r2(points[0][0])} ${r2(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = tension / 3;
    const c1: Vec2 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: Vec2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += `C${r2(c1[0])} ${r2(c1[1])} ${r2(c2[0])} ${r2(c2[1])} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d;
}

/* -------------------------------------------------------------------------- */
/*  Scales                                                                    */
/* -------------------------------------------------------------------------- */

export interface LinearScale {
  (v: number): number;
  domain: [number, number];
  range: [number, number];
  invert: (px: number) => number;
  ticks: (count?: number) => number[];
}

export function scaleLinear(domain: [number, number], range: [number, number], clampOut = false): LinearScale {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  const s = ((v: number) => {
    const out = r0 + (v - d0) * k;
    return clampOut ? clamp(out, Math.min(r0, r1), Math.max(r0, r1)) : out;
  }) as LinearScale;
  s.domain = domain;
  s.range = range;
  s.invert = (px) => (k === 0 ? d0 : d0 + (px - r0) / k);
  s.ticks = (count = 5) => niceTicks(d0, d1, count);
  return s;
}

export function scaleLog(domain: [number, number], range: [number, number]) {
  const l0 = Math.log10(domain[0]);
  const l1 = Math.log10(domain[1]);
  const lin = scaleLinear([l0, l1], range);
  const s = (v: number) => lin(Math.log10(Math.max(v, 1e-12)));
  s.invert = (px: number) => Math.pow(10, lin.invert(px));
  /** Decade ticks with 2–9 minors. */
  s.ticks = () => {
    const major: number[] = [];
    const minor: number[] = [];
    for (let e = Math.floor(l0); e <= Math.ceil(l1); e++) {
      for (let m = 1; m < 10; m++) {
        const v = m * Math.pow(10, e);
        if (v < domain[0] - 1e-9 || v > domain[1] + 1e-9) continue;
        (m === 1 ? major : minor).push(v);
      }
    }
    return { major, minor };
  };
  return s;
}

export function niceStep(span: number, count: number) {
  const raw = span / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(Math.abs(raw) || 1)));
  const norm = raw / mag;
  const nice = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
  return nice * mag;
}

export function niceTicks(a: number, b: number, count = 5): number[] {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (hi === lo) return [lo];
  const step = niceStep(hi - lo, count);
  const start = Math.ceil(lo / step - 1e-9) * step;
  const out: number[] = [];
  for (let v = start; v <= hi + step * 1e-6; v += step) out.push(Math.round(v / step) * step);
  return out.map((v) => Number(v.toPrecision(12)));
}

export function extent(values: number[]): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return lo === Infinity ? [0, 1] : [lo, hi];
}

export const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);
export const std = (v: number[]) => {
  const m = mean(v);
  return Math.sqrt(mean(v.map((x) => (x - m) ** 2)));
};

/* -------------------------------------------------------------------------- */
/*  Deterministic synthetic data                                              */
/* -------------------------------------------------------------------------- */

/** mulberry32 — stable across server and client renders. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gaussian sample (Box–Muller) from a uniform generator. */
export function gauss(rand: () => number, mu = 0, sigma = 1) {
  const u = Math.max(1e-9, rand());
  const v = rand();
  return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
}

/** Smooth 1D value noise in [-1, 1]. */
export function noise1(x: number, seed = 0) {
  const h = (i: number) => {
    const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  };
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
}

/** Smooth 2D value noise in [-1, 1]. */
export function noise2(x: number, y: number, seed = 0) {
  const h = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  };
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

/** Fractal noise (sum of octaves) in roughly [-1, 1]. */
export function fbm2(x: number, y: number, octaves = 4, seed = 0) {
  let amp = 0.5;
  let f = 1;
  let sum = 0;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise2(x * f, y * f, seed + o * 13);
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

/* -------------------------------------------------------------------------- */
/*  Marching squares (iso-lines)                                              */
/* -------------------------------------------------------------------------- */

/**
 * Iso-line segments for `level` over a row-major grid (rows × cols).
 * Returns segments in grid coordinates (x = column, y = row).
 */
export function isoSegments(grid: ArrayLike<number>, cols: number, rows: number, level: number): [Vec2, Vec2][] {
  const segs: [Vec2, Vec2][] = [];
  const v = (x: number, y: number) => grid[y * cols + x];
  const interp = (x0: number, y0: number, x1: number, y1: number): Vec2 => {
    const a = v(x0, y0);
    const b = v(x1, y1);
    const t = a === b ? 0.5 : (level - a) / (b - a);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  };
  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const tl = v(x, y) >= level ? 8 : 0;
      const tr = v(x + 1, y) >= level ? 4 : 0;
      const br = v(x + 1, y + 1) >= level ? 2 : 0;
      const bl = v(x, y + 1) >= level ? 1 : 0;
      const c = tl | tr | br | bl;
      if (c === 0 || c === 15) continue;
      const top = () => interp(x, y, x + 1, y);
      const right = () => interp(x + 1, y, x + 1, y + 1);
      const bottom = () => interp(x, y + 1, x + 1, y + 1);
      const left = () => interp(x, y, x, y + 1);
      switch (c) {
        case 1: case 14: segs.push([left(), bottom()]); break;
        case 2: case 13: segs.push([bottom(), right()]); break;
        case 3: case 12: segs.push([left(), right()]); break;
        case 4: case 11: segs.push([top(), right()]); break;
        case 5: segs.push([left(), top()], [bottom(), right()]); break;
        case 6: case 9: segs.push([top(), bottom()]); break;
        case 7: case 8: segs.push([left(), top()]); break;
        case 10: segs.push([top(), right()], [left(), bottom()]); break;
      }
    }
  }
  return segs;
}

/** Joins iso segments into polylines (so labels and dashes run continuously). */
export function joinSegments(segs: [Vec2, Vec2][], eps = 1e-6): Vec2[][] {
  const key = (p: Vec2) => `${Math.round(p[0] / eps / 1e4)}:${Math.round(p[1] / eps / 1e4)}`;
  const used = new Array(segs.length).fill(false);
  const byKey = new Map<string, number[]>();
  segs.forEach(([a, b], i) => {
    for (const p of [a, b]) {
      const k = key(p);
      const list = byKey.get(k);
      if (list) list.push(i);
      else byKey.set(k, [i]);
    }
  });
  const lines: Vec2[][] = [];
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const line: Vec2[] = [segs[i][0], segs[i][1]];
    for (const forward of [true, false]) {
      for (;;) {
        const end = forward ? line[line.length - 1] : line[0];
        const next = (byKey.get(key(end)) ?? []).find((j) => !used[j]);
        if (next === undefined) break;
        used[next] = true;
        const [a, b] = segs[next];
        const other = key(a) === key(end) ? b : a;
        if (forward) line.push(other);
        else line.unshift(other);
      }
    }
    lines.push(line);
  }
  return lines;
}
