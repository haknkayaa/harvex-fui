/**
 * Harvex geographic projections. Pure math, no React.
 *
 * Coordinates are [lon, lat] in degrees (GeoJSON order). Screen space is SVG
 * user units with y down.
 *
 *  - orthographic: true perspective-free globe with rotation (centre lon/lat +
 *    roll), back-hemisphere visibility and horizon clipping.
 *  - equirectangular (plate carrée), Equal Earth (Šavrič, Patterson & Jenny
 *    2018, exact polynomial form) and Mercator (clamped to ±82°).
 */

export type LonLat = [number, number];
export type Pt = [number, number];

/** Public-facing point type used by components. */
export interface GeoPoint {
  lat: number;
  lon: number;
}

export type ProjectionKind = "orthographic" | "equirectangular" | "equal-earth" | "mercator";

export interface Projected {
  x: number;
  y: number;
  /** On the visible side (always true for flat maps). */
  visible: boolean;
  /** -1 (far side) … 1 (facing viewer). 1 for flat maps. */
  depth: number;
}

export interface GeoProjection {
  kind: ProjectionKind;
  /** True for globe projections (has a limb and a far side). */
  sphere: boolean;
  width: number;
  height: number;
  cx: number;
  cy: number;
  /** Globe radius in user units (orthographic) or linear scale (flat). */
  radius: number;
  project(lon: number, lat: number, alt?: number): Projected;
  /** Visible screen polylines for a lon/lat polyline (split at horizon / antimeridian). */
  line(coords: LonLat[]): Pt[][];
  /** Back-side polylines (globes only), e.g. for see-through graticules. */
  backLine(coords: LonLat[]): Pt[][];
  /** SVG path for a filled ring (closed polygon). */
  polygon(ring: LonLat[]): string;
  /** SVG path of the projection's outline (limb circle or sphere edge). */
  outline(): string;
}

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
export const EARTH_RADIUS_KM = 6371.0088;

const q = (v: number) => Math.round(v * 100) / 100;

export function pathFromLines(lines: Pt[][], close = false): string {
  let d = "";
  for (const l of lines) {
    if (l.length < 2) continue;
    d += `M${q(l[0][0])} ${q(l[0][1])}`;
    for (let i = 1; i < l.length; i++) d += `L${q(l[i][0])} ${q(l[i][1])}`;
    if (close) d += "Z";
  }
  return d;
}

/** Flat [lon, lat, lon, lat, …] → LonLat[]. */
export function unflatten(flat: number[]): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
}

/* -------------------------------------------------------------------------- */
/*  Spherical helpers                                                         */
/* -------------------------------------------------------------------------- */

function toVec(lon: number, lat: number): [number, number, number] {
  const l = lon * D2R;
  const p = lat * D2R;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
}

function toLonLat(v: [number, number, number]): LonLat {
  const [x, y, z] = v;
  return [Math.atan2(y, x) * R2D, Math.atan2(z, Math.hypot(x, y)) * R2D];
}

/** Central angle between two points, radians. */
export function centralAngle(a: LonLat, b: LonLat) {
  const [l1, p1] = [a[0] * D2R, a[1] * D2R];
  const [l2, p2] = [b[0] * D2R, b[1] * D2R];
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const distanceKm = (a: LonLat, b: LonLat) => centralAngle(a, b) * EARTH_RADIUS_KM;

/** Great-circle path from a to b (spherical linear interpolation), n+1 points. */
export function greatCircle(a: LonLat, b: LonLat, n?: number): LonLat[] {
  const va = toVec(a[0], a[1]);
  const vb = toVec(b[0], b[1]);
  const w = centralAngle(a, b);
  const steps = n ?? Math.max(8, Math.ceil((w * R2D) / 2));
  if (w < 1e-9) return [a, b];
  const s = Math.sin(w);
  const out: LonLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ka = Math.sin((1 - t) * w) / s;
    const kb = Math.sin(t * w) / s;
    out.push(toLonLat([ka * va[0] + kb * vb[0], ka * va[1] + kb * vb[1], ka * va[2] + kb * vb[2]]));
  }
  return out;
}

/** Destination point from start, bearing (deg) and angular distance (rad). */
export function destination(start: LonLat, bearing: number, delta: number): LonLat {
  const l1 = start[0] * D2R;
  const p1 = start[1] * D2R;
  const th = bearing * D2R;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(delta) + Math.cos(p1) * Math.sin(delta) * Math.cos(th));
  const l2 = l1 + Math.atan2(Math.sin(th) * Math.sin(delta) * Math.cos(p1), Math.cos(delta) - Math.sin(p1) * Math.sin(p2));
  return [((((l2 * R2D) + 540) % 360) - 180), p2 * R2D];
}

/** Spherical cap boundary (coverage circle) of the given ground radius. */
export function sphericalCap(center: LonLat, radiusKm: number, n = 96): LonLat[] {
  const delta = radiusKm / EARTH_RADIUS_KM;
  const out: LonLat[] = [];
  for (let i = 0; i <= n; i++) out.push(destination(center, (360 * i) / n, delta));
  return out;
}

/** Graticule lines, densified every `sample` degrees. */
export function graticule(step = 15, sample = 2, maxLat = 90) {
  const meridians: LonLat[][] = [];
  const parallels: LonLat[][] = [];
  const latLimit = Math.min(maxLat, 90 - (maxLat >= 90 ? step / 3 : 0));
  for (let lon = -180; lon < 180; lon += step) {
    const line: LonLat[] = [];
    for (let lat = -latLimit; lat <= latLimit + 1e-9; lat += sample) line.push([lon, lat]);
    meridians.push(line);
  }
  for (let lat = -90 + step; lat < 90 - 1e-9; lat += step) {
    if (Math.abs(lat) > maxLat) continue;
    const line: LonLat[] = [];
    for (let lon = -180; lon <= 180 + 1e-9; lon += sample) line.push([lon, lat]);
    parallels.push(line);
  }
  return { meridians, parallels };
}

/* -------------------------------------------------------------------------- */
/*  Orthographic                                                              */
/* -------------------------------------------------------------------------- */

export interface OrthographicOptions {
  width: number;
  height?: number;
  /** View centre [lon, lat]. */
  center?: LonLat;
  /** Screen roll in degrees. */
  roll?: number;
  /** Globe radius; defaults to fit with padding. */
  radius?: number;
  padding?: number;
}

export function orthographic({ width, height = width, center = [0, 20], roll = 0, radius, padding = 8 }: OrthographicOptions): GeoProjection {
  const cx = width / 2;
  const cy = height / 2;
  const R = radius ?? Math.min(width, height) / 2 - padding;
  const l0 = center[0] * D2R;
  const p0 = center[1] * D2R;
  const cp0 = Math.cos(p0);
  const sp0 = Math.sin(p0);
  const cg = Math.cos(roll * D2R);
  const sg = Math.sin(roll * D2R);

  /** Rotated unit vector: x' toward viewer, (u, v) screen plane. */
  const rot = (lon: number, lat: number): [number, number, number] => {
    const l = lon * D2R - l0;
    const p = lat * D2R;
    const x = Math.cos(p) * Math.cos(l);
    const y = Math.cos(p) * Math.sin(l);
    const z = Math.sin(p);
    return [x * cp0 + z * sp0, y, -x * sp0 + z * cp0];
  };
  const screen = (u: number, v: number): Pt => [cx + R * (u * cg - v * sg), cy - R * (u * sg + v * cg)];

  const project = (lon: number, lat: number, alt = 0): Projected => {
    const [x, u, v] = rot(lon, lat);
    const k = 1 + alt;
    const [sx, sy] = screen(u * k, v * k);
    // Lifted points just behind the horizon stay visible while they clear the
    // limb; deeper far-side points are hidden so arcs don't loop round the disk.
    const visible = x >= 0 || (alt > 0 && Math.hypot(u, v) * k > 1 && x > -0.12);
    return { x: sx, y: sy, visible, depth: x };
  };

  /** Split a polyline into front (or back) runs, cutting exactly at the horizon. */
  const split = (coords: LonLat[], front: boolean): Pt[][] => {
    const out: Pt[][] = [];
    let cur: Pt[] = [];
    let prev: [number, number, number] | null = null;
    for (const [lon, lat] of coords) {
      const r = rot(lon, lat);
      const vis = front ? r[0] >= 0 : r[0] < 0;
      if (prev) {
        const pvis = front ? prev[0] >= 0 : prev[0] < 0;
        if (vis !== pvis) {
          // Horizon crossing: interpolate in 3D and normalise onto the limb.
          const t = prev[0] / (prev[0] - r[0]);
          const u = prev[1] + (r[1] - prev[1]) * t;
          const v = prev[2] + (r[2] - prev[2]) * t;
          const m = Math.hypot(u, v) || 1;
          const h = screen(u / m, v / m);
          if (pvis) {
            cur.push(h);
            out.push(cur);
            cur = [];
          } else cur = [h];
        }
      }
      if (vis) cur.push(screen(r[1], r[2]));
      prev = r;
    }
    if (cur.length) out.push(cur);
    return out.filter((l) => l.length > 1);
  };

  /**
   * Filled ring: hidden vertices are pushed radially onto the limb so the
   * fill follows the true topology; large angular steps along the limb are
   * densified. Rings that enclose the far-side centre are complemented
   * against the disk (even-odd).
   */
  const polygon = (ring: LonLat[]): string => {
    const pts: Pt[] = [];
    let anyVisible = false;
    let prevAng: number | null = null;
    let wind = 0;
    for (const [lon, lat] of ring) {
      const [x, u, v] = rot(lon, lat);
      let uu = u;
      let vv = v;
      if (x < 0) {
        const m = Math.hypot(u, v) || 1;
        uu = u / m;
        vv = v / m;
        const ang = Math.atan2(vv, uu);
        if (prevAng !== null) {
          let d = ang - prevAng;
          if (d > Math.PI) d -= 2 * Math.PI;
          if (d < -Math.PI) d += 2 * Math.PI;
          const steps = Math.floor(Math.abs(d) / (6 * D2R));
          for (let i = 1; i <= steps; i++) {
            const a = prevAng + (d * i) / (steps + 1);
            pts.push(screen(Math.cos(a), Math.sin(a)));
          }
        }
        prevAng = ang;
      } else {
        anyVisible = true;
        prevAng = Math.atan2(v, u);
      }
      pts.push(screen(uu, vv));
    }
    if (!anyVisible) return "";
    // Winding of the projected ring around the disk centre.
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      let d = Math.atan2(b[1] - cy, b[0] - cx) - Math.atan2(a[1] - cy, a[0] - cx);
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      wind += d;
    }
    const d = pathFromLines([pts], true);
    if (Math.abs(wind) > Math.PI && sphericalWinding(ring, center) < 0) {
      // The ring encloses the far-side centre: its visible part is the disk
      // minus the clamped loop (even-odd with the limb).
      return limbPath() + d;
    }
    return d;
  };

  const limbPath = () => `M${q(cx - R)} ${q(cy)}A${q(R)} ${q(R)} 0 1 0 ${q(cx + R)} ${q(cy)}A${q(R)} ${q(R)} 0 1 0 ${q(cx - R)} ${q(cy)}Z`;

  return {
    kind: "orthographic",
    sphere: true,
    width,
    height,
    cx,
    cy,
    radius: R,
    project,
    line: (c) => split(c, true),
    backLine: (c) => split(c, false),
    polygon,
    outline: limbPath,
  };
}

/**
 * Spherical winding number of a ring around p (azimuth sum in p's tangent
 * frame). With Natural Earth ring orientation: +1 = p inside, −1 = p's
 * antipode inside, 0 = neither.
 */
export function sphericalWinding(ring: LonLat[], p: LonLat): number {
  const l = p[0] * D2R;
  const f = p[1] * D2R;
  const e = [-Math.sin(l), Math.cos(l), 0];
  const nn = [-Math.sin(f) * Math.cos(l), -Math.sin(f) * Math.sin(l), Math.cos(f)];
  let prev: number | null = null;
  let sum = 0;
  for (let i = 0; i <= ring.length; i++) {
    const [lo, la] = ring[i % ring.length];
    const v = toVec(lo, la);
    const a = Math.atan2(v[0] * e[0] + v[1] * e[1], v[0] * nn[0] + v[1] * nn[1] + v[2] * nn[2]);
    if (prev !== null) {
      let d = a - prev;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      sum += d;
    }
    prev = a;
  }
  return Math.round(sum / (2 * Math.PI));
}

/** Point-in-ring on the sphere (Natural Earth / GeoJSON-from-TopoJSON orientation). */
export function sphericalContains(ring: LonLat[], p: LonLat): boolean {
  return sphericalWinding(ring, p) > 0;
}

/* -------------------------------------------------------------------------- */
/*  Flat projections                                                          */
/* -------------------------------------------------------------------------- */

const EE = { A1: 1.340264, A2: -0.081106, A3: 0.000893, A4: 0.003796, M: Math.sqrt(3) / 2 };
const MERC_LAT = 82;

function rawFlat(kind: Exclude<ProjectionKind, "orthographic">, lon: number, lat: number): Pt {
  const l = lon * D2R;
  const p = lat * D2R;
  if (kind === "equirectangular") return [l, p];
  if (kind === "mercator") {
    const c = Math.max(-MERC_LAT, Math.min(MERC_LAT, lat)) * D2R;
    return [l, Math.log(Math.tan(Math.PI / 4 + c / 2))];
  }
  const th = Math.asin(EE.M * Math.sin(p));
  const t2 = th * th;
  const t6 = t2 * t2 * t2;
  const x = (l * Math.cos(th)) / (EE.M * (EE.A1 + 3 * EE.A2 * t2 + t6 * (7 * EE.A3 + 9 * EE.A4 * t2)));
  const y = th * (EE.A1 + EE.A2 * t2 + t6 * (EE.A3 + EE.A4 * t2));
  return [x, y];
}

function flatExtent(kind: Exclude<ProjectionKind, "orthographic">): [number, number] {
  if (kind === "equal-earth") return [rawFlat(kind, 180, 0)[0], rawFlat(kind, 0, 90)[1]];
  if (kind === "mercator") return [Math.PI, rawFlat(kind, 0, MERC_LAT)[1]];
  return [Math.PI, Math.PI / 2];
}

/** Natural aspect ratio (width / height) of a flat projection. */
export function flatAspect(kind: Exclude<ProjectionKind, "orthographic">) {
  const [mx, my] = flatExtent(kind);
  return mx / my;
}

export interface FlatOptions {
  width: number;
  height?: number;
  padding?: number;
}

export function flatProjection(kind: Exclude<ProjectionKind, "orthographic">, { width, height, padding = 6 }: FlatOptions): GeoProjection {
  const [mx, my] = flatExtent(kind);
  const h = height ?? Math.round((width - 2 * padding) / (mx / my) + 2 * padding);
  const k = Math.min((width - 2 * padding) / (2 * mx), (h - 2 * padding) / (2 * my));
  const cx = width / 2;
  const cy = h / 2;
  const toScreen = (lon: number, lat: number): Pt => {
    const [x, y] = rawFlat(kind, lon, lat);
    return [cx + x * k, cy - y * k];
  };

  /** Split at antimeridian jumps (|Δlon| > 180). */
  const line = (coords: LonLat[]): Pt[][] => {
    const out: Pt[][] = [];
    let cur: Pt[] = [];
    let prev: LonLat | null = null;
    for (const c of coords) {
      if (prev && Math.abs(c[0] - prev[0]) > 180) {
        // Close the run on the edge meridian at the interpolated latitude.
        const edge = prev[0] > 0 ? 180 : -180;
        const span = 360 - Math.abs(c[0] - prev[0]);
        const t = span === 0 ? 0.5 : Math.abs(edge - prev[0]) / span;
        const latE = prev[1] + (c[1] - prev[1]) * t;
        cur.push(toScreen(edge, latE));
        if (cur.length > 1) out.push(cur);
        cur = [toScreen(-edge, latE)];
      }
      cur.push(toScreen(c[0], c[1]));
      prev = c;
    }
    if (cur.length > 1) out.push(cur);
    return out;
  };

  /**
   * Filled ring cut at the antimeridian. Pieces are closed along the ±180°
   * edge meridian (densified, so curved edges stay curved); a ring that
   * wraps a pole (one crossing) is closed via that pole.
   */
  const polygon = (ring: LonLat[]): string => {
    const jumps: number[] = [];
    for (let i = 1; i < ring.length; i++) if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180) jumps.push(i);
    if (!jumps.length) return pathFromLines([ring.map(([lo, la]) => toScreen(lo, la))], true);
    // Rotate the ring to start right after the first jump, then cut at every jump.
    const n = ring.length;
    const start = jumps[0];
    const rot: LonLat[] = [];
    for (let i = 0; i < n; i++) rot.push(ring[(start + i) % n]);
    const pieces: LonLat[][] = [];
    let cur: LonLat[] = [rot[0]];
    for (let i = 1; i < n; i++) {
      if (Math.abs(rot[i][0] - rot[i - 1][0]) > 180) {
        pieces.push(cur);
        cur = [];
      }
      cur.push(rot[i]);
    }
    if (cur.length) pieces.push(cur);
    const meridian = (lon: number, a: number, b: number): LonLat[] => {
      const out: LonLat[] = [];
      const steps = Math.max(1, Math.ceil(Math.abs(b - a) / 2));
      for (let i = 0; i <= steps; i++) out.push([lon, a + ((b - a) * i) / steps]);
      return out;
    };
    let d = "";
    if (jumps.length % 2 === 1 || pieces.length === 1) {
      // Polar ring: close via the pole on the ring's side.
      const all = pieces.flat();
      const meanLat = all.reduce((s, p) => s + p[1], 0) / all.length;
      const pole = meanLat < 0 ? -90 : 90;
      const first = all[0];
      const last = all[all.length - 1];
      const eLast = last[0] > 0 ? 180 : -180;
      const eFirst = -eLast;
      const closing: LonLat[] = [...meridian(eLast, last[1], pole), ...meridian(eFirst, pole, first[1])];
      d += pathFromLines([[...all, ...closing].map(([lo, la]) => toScreen(lo, la))], true);
      return d;
    }
    for (const p of pieces) {
      const first = p[0];
      const last = p[p.length - 1];
      const edge = last[0] > 0 ? 180 : -180;
      const closed = [...p, ...meridian(edge, last[1], first[1])];
      d += pathFromLines([closed.map(([lo, la]) => toScreen(lo, la))], true);
    }
    return d;
  };

  const outline = () => {
    if (kind === "equal-earth") {
      const pts: Pt[] = [];
      for (let lat = -90; lat <= 90; lat += 3) pts.push(toScreen(-180, lat));
      for (let lat = 90; lat >= -90; lat -= 3) pts.push(toScreen(180, lat));
      return pathFromLines([pts], true);
    }
    const [x0, y0] = toScreen(-180, kind === "mercator" ? MERC_LAT : 90);
    const [x1, y1] = toScreen(180, kind === "mercator" ? -MERC_LAT : -90);
    return `M${q(x0)} ${q(y0)}H${q(x1)}V${q(y1)}H${q(x0)}Z`;
  };

  return {
    kind,
    sphere: false,
    width,
    height: h,
    cx,
    cy,
    radius: k,
    project: (lon, lat) => {
      const [x, y] = toScreen(lon, lat);
      return { x, y, visible: true, depth: 1 };
    },
    line,
    backLine: () => [],
    polygon,
    outline,
  };
}

/* -------------------------------------------------------------------------- */
/*  Land mask                                                                 */
/* -------------------------------------------------------------------------- */

let maskCache: Uint8Array | null = null;

function decodeB64(b64: string): Uint8Array {
  if (typeof atob === "function") {
    const s = atob(b64);
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, "base64"));
}

export { decodeB64 };

/** 1° land lookup from the bit-packed mask. */
export function makeLandLookup(b64: string, w = 360, h = 180) {
  if (!maskCache) maskCache = decodeB64(b64);
  const bits = maskCache;
  return (lon: number, lat: number) => {
    const row = Math.min(h - 1, Math.max(0, Math.floor(90 - lat)));
    const col = Math.min(w - 1, Math.max(0, Math.floor(lon + 180)));
    const k = row * w + col;
    return (bits[k >> 3] & (1 << (k & 7))) !== 0;
  };
}
