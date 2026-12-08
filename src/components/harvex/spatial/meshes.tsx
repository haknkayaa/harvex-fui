"use client";

import * as React from "react";
import { isoSegments } from "../core/math";
import { SpatialView } from "./spatial-view";
import { TONE, type SpatialLabel, type SpatialLayer, type SpatialScene } from "./engine";
import { gridLayers, normalizeHeights, proceduralHeights, quantile, type GridOptions, type HeightGrid } from "./builders";
import type { ViewProps } from "./point-cloud";

const TAU = Math.PI * 2;

/* -------------------------------------------------------------------------- */
/*  SpatialGrid — floor grid + axis gizmo, a base for compositions            */
/* -------------------------------------------------------------------------- */

export interface SpatialGridProps extends ViewProps, GridOptions {
  /** Layers drawn on top of the grid (compose your own scene). */
  layers?: SpatialLayer[];
}

export function SpatialGrid({ y = -0.35, extent, divisions, axes, ticks, domain, unit, axisLabels, layers, camera = { pitch: 0.55 }, ...view }: SpatialGridProps) {
  const scene = React.useMemo<SpatialScene>(
    () => ({ layers: [...gridLayers({ y, extent, divisions, axes, ticks, domain, unit, axisLabels }), ...(layers ?? [])] }),
    [y, extent, divisions, axes, ticks, domain, unit, axisLabels, layers]
  );
  return <SpatialView scene={scene} camera={camera} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  WireframeMesh                                                             */
/* -------------------------------------------------------------------------- */

export interface WireframeMeshProps extends ViewProps {
  surface?: "heightfield" | "sphere" | "torus";
  /** Lines per direction. */
  resolution?: number;
  heights?: HeightGrid;
  /** Every Nth line is emphasised. */
  majorEvery?: number;
}

export function WireframeMesh({ surface = "heightfield", resolution = 32, heights, majorEvery = 4, autoRotate = 0.1, ...view }: WireframeMeshProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const minor: Float32Array[] = [];
    const major: Float32Array[] = [];
    const S = 96;
    if (surface === "heightfield") {
      const g = heights ?? proceduralHeights(resolution, resolution, 7);
      const h = normalizeHeights(g.values, -0.4, 0.35);
      const at = (i: number, j: number) => h[j * g.cols + i];
      for (let j = 0; j < g.rows; j++) {
        const p = new Float32Array(g.cols * 3);
        for (let i = 0; i < g.cols; i++) p.set([(i / (g.cols - 1)) * 2 - 1, at(i, j), (j / (g.rows - 1)) * 2 - 1], i * 3);
        (j % majorEvery === 0 ? major : minor).push(p);
      }
      for (let i = 0; i < g.cols; i++) {
        const p = new Float32Array(g.rows * 3);
        for (let j = 0; j < g.rows; j++) p.set([(i / (g.cols - 1)) * 2 - 1, at(i, j), (j / (g.rows - 1)) * 2 - 1], j * 3);
        (i % majorEvery === 0 ? major : minor).push(p);
      }
    } else {
      const n = resolution;
      const pt = (u: number, v: number): [number, number, number] => {
        if (surface === "sphere") {
          const th = u * TAU;
          const ph = v * Math.PI;
          return [0.9 * Math.sin(ph) * Math.cos(th), 0.9 * Math.cos(ph), 0.9 * Math.sin(ph) * Math.sin(th)];
        }
        const a = u * TAU;
        const b = v * TAU;
        return [(0.62 + 0.28 * Math.cos(b)) * Math.cos(a), 0.28 * Math.sin(b), (0.62 + 0.28 * Math.cos(b)) * Math.sin(a)];
      };
      for (let i = 0; i < n; i++) {
        const p = new Float32Array((S + 1) * 3);
        for (let s = 0; s <= S; s++) p.set(pt(i / n, s / S), s * 3);
        (i % majorEvery === 0 ? major : minor).push(p);
      }
      const rings = surface === "sphere" ? Math.round(n / 2) : n;
      for (let j = 1; j < rings + (surface === "sphere" ? 0 : 1); j++) {
        const p = new Float32Array((S + 1) * 3);
        for (let s = 0; s <= S; s++) p.set(pt(s / S, j / rings), s * 3);
        (j % majorEvery === 0 ? major : minor).push(p);
      }
    }
    return {
      layers: [
        ...(surface === "heightfield" ? gridLayers({ y: -0.6, ticks: false }) : []),
        { kind: "polylines", paths: minor, tone: TONE.ink3, width: 0.55 },
        { kind: "polylines", paths: major, tone: TONE.ink, width: 0.8 },
      ],
    };
  }, [surface, resolution, heights, majorEvery]);
  return <SpatialView scene={scene} autoRotate={autoRotate} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  VectorField                                                               */
/* -------------------------------------------------------------------------- */

export type Vec3Fn = (x: number, y: number, z: number, t: number) => [number, number, number];

export interface VectorFieldProps extends ViewProps {
  /** Field function; default is a rising vortex. */
  field?: Vec3Fn;
  /** Lattice points per axis. */
  lattice?: number;
  /** Arrow length scale. */
  scale?: number;
  /** Animate field phase. */
  evolve?: boolean;
}

const vortex: Vec3Fn = (x, y, z, t) => {
  const r2 = x * x + z * z;
  const swirl = 1.1 * Math.exp(-r2 * 1.2);
  const ph = t / 2000;
  return [-z * swirl + 0.15 * Math.sin(y * 3 + ph), 0.55 * (1 - r2) * Math.cos(ph * 0.5), x * swirl + 0.15 * Math.cos(y * 3 + ph)];
};

export function VectorField({ field = vortex, lattice = 7, scale = 0.16, evolve = true, ...view }: VectorFieldProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const n = lattice;
    const N = n * n * n;
    const origins = new Float32Array(N * 3);
    for (let a = 0, k = 0; a < n; a++)
      for (let b = 0; b < n; b++)
        for (let c = 0; c < n; c++, k++) origins.set([(a / (n - 1)) * 1.8 - 0.9, (b / (n - 1)) * 1.8 - 0.9, (c / (n - 1)) * 1.8 - 0.9], k * 3);
    // Each arrow = shaft + two head barbs = 3 segments.
    const strong = new Float32Array(N * 18);
    const weak = new Float32Array(N * 18);
    const mags = new Float32Array(N);
    const place = (t: number) => {
      for (let k = 0; k < N; k++) {
        const [x, y, z] = [origins[k * 3], origins[k * 3 + 1], origins[k * 3 + 2]];
        const v = field(x, y, z, t);
        mags[k] = Math.hypot(v[0], v[1], v[2]);
      }
      const thr = quantile(mags, 0.82);
      const maxM = Math.max(...mags) || 1;
      for (let k = 0; k < N; k++) {
        const [x, y, z] = [origins[k * 3], origins[k * 3 + 1], origins[k * 3 + 2]];
        const v = field(x, y, z, t);
        const m = mags[k] || 1e-6;
        const len = scale * (0.25 + 0.75 * (mags[k] / maxM));
        const d = [v[0] / m, v[1] / m, v[2] / m];
        const ex = x + d[0] * len, ey = y + d[1] * len, ez = z + d[2] * len;
        // Perpendicular for barbs: d × up (fallback to d × x).
        let px = d[2], py = 0, pz = -d[0];
        let pl = Math.hypot(px, py, pz);
        if (pl < 1e-3) { px = 0; py = -d[2]; pz = d[1]; pl = Math.hypot(px, py, pz); }
        px /= pl; py /= pl; pz /= pl;
        const hb = len * 0.32, hw = len * 0.16;
        const bx = ex - d[0] * hb, by = ey - d[1] * hb, bz = ez - d[2] * hb;
        const target = mags[k] >= thr ? strong : weak;
        const other = target === strong ? weak : strong;
        target.set([x, y, z, ex, ey, ez, ex, ey, ez, bx + px * hw, by + py * hw, bz + pz * hw, ex, ey, ez, bx - px * hw, by - py * hw, bz - pz * hw], k * 18);
        for (let s = 0; s < 3; s++) other[k * 18 + s * 6] = NaN;
      }
    };
    place(0);
    return {
      layers: [
        ...gridLayers({ y: -1, ticks: false, divisions: 6 }),
        { kind: "points", positions: origins, tone: TONE.ink3, size: 1.2 },
        { kind: "lines", positions: weak, tone: TONE.ink2, width: 0.7 },
        { kind: "lines", positions: strong, tone: TONE.accent, width: 0.9 },
      ],
      update: evolve ? (t) => place(t) : undefined,
    };
  }, [field, lattice, scale, evolve]);
  return <SpatialView scene={scene} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  ContourSurface                                                            */
/* -------------------------------------------------------------------------- */

export interface ContourSurfaceProps extends ViewProps {
  heights?: HeightGrid;
  /** Number of iso levels. */
  levels?: number;
  /** Project contours onto the floor. */
  floor?: boolean;
  /** Label for the highest point. */
  peakLabel?: string;
}

export function ContourSurface({ heights, levels = 10, floor = true, peakLabel = "PEAK", ...view }: ContourSurfaceProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const g = heights ?? proceduralHeights(56, 56, 3);
    const h = normalizeHeights(g.values, -0.35, 0.4);
    const { cols, rows } = g;
    const X = (i: number) => (i / (cols - 1)) * 2 - 1;
    const Z = (j: number) => (j / (rows - 1)) * 2 - 1;
    const sparse: Float32Array[] = [];
    for (let j = 0; j < rows; j += 4) {
      const p = new Float32Array(cols * 3);
      for (let i = 0; i < cols; i++) p.set([X(i), h[j * cols + i], Z(j)], i * 3);
      sparse.push(p);
    }
    for (let i = 0; i < cols; i += 4) {
      const p = new Float32Array(rows * 3);
      for (let j = 0; j < rows; j++) p.set([X(i), h[j * cols + i], Z(j)], j * 3);
      sparse.push(p);
    }
    const iso: number[] = [];
    const top: number[] = [];
    const flr: number[] = [];
    for (let l = 1; l <= levels; l++) {
      const lv = -0.35 + (0.75 * l) / (levels + 1);
      const target = l === levels || l === levels - 1 ? top : iso;
      for (const [a, b] of isoSegments(h, cols, rows, lv)) {
        const ax = a[0] / (cols - 1) * 2 - 1, az = a[1] / (rows - 1) * 2 - 1;
        const bx = b[0] / (cols - 1) * 2 - 1, bz = b[1] / (rows - 1) * 2 - 1;
        target.push(ax, lv, az, bx, lv, bz);
        if (floor) flr.push(ax, -0.62, az, bx, -0.62, bz);
      }
    }
    let pk = 0;
    for (let k = 1; k < h.length; k++) if (h[k] > h[pk]) pk = k;
    const peak: [number, number, number] = [X(pk % cols), h[pk], Z(Math.floor(pk / cols))];
    const labels: SpatialLabel[] = [{ p: peak, text: `${peakLabel} ${(h[pk] + 0.35).toFixed(2)}`, tone: TONE.ink, offset: [12, -16], marker: "ring" }];
    return {
      layers: [
        ...(floor ? [{ kind: "lines" as const, positions: new Float32Array(flr), tone: TONE.ink4, width: 0.5, dash: [1.5, 2] }] : []),
        { kind: "lines", positions: new Float32Array([peak[0], -0.62, peak[2], ...peak]), tone: TONE.ink3, width: 0.6, dash: [2, 2] },
        { kind: "polylines", paths: sparse, tone: TONE.ink4, width: 0.5 },
        { kind: "lines", positions: new Float32Array(iso), tone: TONE.ink2, width: 0.8 },
        { kind: "lines", positions: new Float32Array(top), tone: TONE.accent, width: 1 },
        { kind: "labels", items: labels },
      ],
    };
  }, [heights, levels, floor, peakLabel]);
  return <SpatialView scene={scene} camera={{ pitch: 0.55, zoom: 1.05 }} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  TerrainMesh — ridgeline wireframe                                         */
/* -------------------------------------------------------------------------- */

export interface TerrainMeshProps extends ViewProps {
  heights?: HeightGrid;
  /** Real-world elevation range printed on the peak label. */
  elevation?: [number, number];
  unit?: string;
  /** Fraction of terrain emphasised as ridge. */
  ridge?: number;
}

export function TerrainMesh({ heights, elevation = [120, 2418], unit = "m", ridge = 0.2, ...view }: TerrainMeshProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const g = heights ?? proceduralHeights(90, 64, 11, true);
    const h = normalizeHeights(g.values, -0.42, 0.12);
    const { cols, rows } = g;
    const X = (i: number) => (i / (cols - 1)) * 2 - 1;
    const Z = (j: number) => ((j / (rows - 1)) * 2 - 1) * (rows / cols) * 1.2;
    const thr = quantile(h, 1 - ridge);
    const low: number[] = [];
    const high: number[] = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols - 1; i++) {
        const a = h[j * cols + i];
        const b = h[j * cols + i + 1];
        ((a + b) / 2 >= thr ? high : low).push(X(i), a, Z(j), X(i + 1), b, Z(j));
      }
    const cross: Float32Array[] = [];
    for (let i = 0; i < cols; i += 9) {
      const p = new Float32Array(rows * 3);
      for (let j = 0; j < rows; j++) p.set([X(i), h[j * cols + i], Z(j)], j * 3);
      cross.push(p);
    }
    let pk = 0;
    for (let k = 1; k < h.length; k++) if (h[k] > h[pk]) pk = k;
    const peak: [number, number, number] = [X(pk % cols), h[pk], Z(Math.floor(pk / cols))];
    return {
      layers: [
        { kind: "polylines", paths: cross, tone: TONE.ink4, width: 0.5 },
        { kind: "lines", positions: new Float32Array(low), tone: TONE.ink3, width: 0.6 },
        { kind: "lines", positions: new Float32Array(high), tone: TONE.ink, width: 0.8 },
        { kind: "labels", items: [{ p: peak, text: `PK-01  ${elevation[1].toLocaleString("en-US")} ${unit}`, tone: TONE.accent, offset: [14, -22], marker: "cross" }] },
      ],
    };
  }, [heights, elevation, unit, ridge]);
  return <SpatialView scene={scene} camera={{ pitch: 0.62, yaw: 0.35, zoom: 1.1 }} {...view} />;
}
