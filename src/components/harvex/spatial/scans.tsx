"use client";

import * as React from "react";
import { isoSegments } from "../core/math";
import { SpatialView } from "./spatial-view";
import { normalizePoints, toFloat32, TONE, type LineLayer, type PointInput, type PolylineLayer, type SpatialLabel, type SpatialScene } from "./engine";
import { boxLayer, buildShape, gridLayers, type ProceduralShape } from "./builders";
import type { ViewProps } from "./point-cloud";

/* -------------------------------------------------------------------------- */
/*  DepthScan                                                                 */
/* -------------------------------------------------------------------------- */

export interface DepthScanProps extends ViewProps {
  points?: PointInput;
  shape?: ProceduralShape;
  count?: number;
  /** Number of alternating depth bands (range from the sensor). */
  bands?: number;
  /** Static scan plane position 0 (near) – 1 (far). */
  scan?: number;
  /** Sweep period when animated (ms). */
  period?: number;
  /** Range printed on the plane label (metres at far plane). */
  range?: number;
}

/**
 * Depth-banded acquisition: points are toned by range bands from a sensor; a
 * scan plane sweeps away from it, unacquired space stays ghosted.
 */
export function DepthScan({ points, shape = "scan", count = 9000, bands = 8, scan = 0.64, period = 4200, range = 12, ...view }: DepthScanProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const pos = points ? normalizePoints(toFloat32(points)) : buildShape(shape, count);
    const n = pos.length / 3;
    const sensor: [number, number, number] = [0, 0.1, 1.55];
    const dist = new Float32Array(n);
    let dMin = Infinity, dMax = -Infinity;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(pos[i * 3] - sensor[0], pos[i * 3 + 1] - sensor[1], pos[i * 3 + 2] - sensor[2]);
      dist[i] = d;
      if (d < dMin) dMin = d;
      if (d > dMax) dMax = d;
    }
    const tones = new Uint8Array(n);
    const values = new Float32Array(n);
    const plane: PolylineLayer = { kind: "polylines", paths: [new Float32Array(15)], closed: false, tone: TONE.accent2, width: 0.9 };
    const frustum: LineLayer = { kind: "lines", positions: new Float32Array(24), tone: TONE.ink4, width: 0.5, dash: [2, 3] };
    const labels: SpatialLabel[] = [
      { p: [0, 0, 0], text: "", tone: TONE.accent, offset: [10, -12], marker: "none" },
      { p: sensor, text: "SENSOR", tone: TONE.ink2, offset: [-12, -10], marker: "cross" },
    ];
    const place = (k: number) => {
      const zPlane = 1 - 2 * k; // near (z=1) → far (z=-1)
      const dPlane = dMin + (dMax - dMin) * k;
      for (let i = 0; i < n; i++) {
        const z = pos[i * 3 + 2];
        const band = Math.floor(((dist[i] - dMin) / (dMax - dMin + 1e-6)) * bands);
        const near = Math.abs(z - zPlane) < 0.025;
        const acquired = z >= zPlane;
        tones[i] = near ? TONE.accent : band % 2 ? TONE.ink : TONE.ink3;
        values[i] = near ? 1 : acquired ? 1 : 0.12;
      }
      const p = plane.paths[0];
      const c: [number, number][] = [[-1.05, -0.65], [1.05, -0.65], [1.05, 0.6], [-1.05, 0.6], [-1.05, -0.65]];
      c.forEach(([x, y], j) => p.set([x, y, zPlane], j * 3));
      const f = frustum.positions;
      for (let j = 0; j < 4; j++) f.set([...sensor, c[j][0], c[j][1], zPlane], j * 6);
      labels[0] = { p: [1.05, 0.6, zPlane], text: `RANGE ${(dPlane / dMax * range).toFixed(2)} m`, tone: TONE.accent, offset: [10, -10], marker: "none" };
    };
    place(scan);
    const labelLayer = { kind: "labels" as const, items: labels };
    return {
      layers: [boxLayer([1.05, 0.65, 1], true, TONE.ink3), frustum, { kind: "points", positions: pos, tones, values }, plane, labelLayer],
      update: (t) => {
        const ph = (t % period) / period;
        place(ph);
        labelLayer.items = labels;
      },
      staticTime: scan * period,
    };
  }, [points, shape, count, bands, scan, period, range]);
  return <SpatialView scene={scene} camera={{ yaw: 0.85, pitch: 0.3 }} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  VolumetricSlice                                                           */
/* -------------------------------------------------------------------------- */

export type ScalarFn = (x: number, y: number, z: number) => number;

export interface VolumetricSliceProps extends ViewProps {
  /** Scalar volume 0–1; default: two lobes plus a ring. */
  volume?: ScalarFn;
  /** Samples per axis. */
  resolution?: number;
  /** Number of stacked slices drawn as context. */
  slices?: number;
  /** Initial highlighted slice position 0–1 (bottom → top). */
  slice?: number;
  /** Values below this are not drawn in context slices. */
  threshold?: number;
  /** Show the slice position control. */
  controls?: boolean;
  /** Called when the user moves the slice. */
  onSliceChange?: (v: number) => void;
}

const defaultVolume: ScalarFn = (x, y, z) => {
  const a = Math.exp(-((x + 0.35) ** 2 + (y - 0.15) ** 2 + (z + 0.1) ** 2) / 0.12);
  const b = 0.85 * Math.exp(-((x - 0.4) ** 2 + (y + 0.3) ** 2 + (z - 0.25) ** 2) / 0.07);
  const ring = 0.6 * Math.exp(-((Math.hypot(x, z) - 0.62) ** 2) / 0.01 - (y * y) / 0.08);
  return Math.min(1, a + b + ring);
};

export function VolumetricSlice({ volume = defaultVolume, resolution = 30, slices = 12, slice: initial = 0.55, threshold = 0.18, controls = true, onSliceChange, ...view }: VolumetricSliceProps) {
  const [slice, setSlice] = React.useState(initial);
  const n = resolution;
  const ctx = React.useMemo(() => {
    const pts: number[] = [];
    const vals: number[] = [];
    for (let s = 0; s < slices; s++) {
      const y = -0.9 + (1.8 * s) / (slices - 1);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const x = -0.9 + (1.8 * i) / (n - 1);
          const z = -0.9 + (1.8 * j) / (n - 1);
          const v = volume(x, y, z);
          if (v < threshold) continue;
          pts.push(x, y, z);
          vals.push(0.3 + v * 0.7);
        }
    }
    return { positions: new Float32Array(pts), values: new Float32Array(vals) };
  }, [volume, n, slices, threshold]);

  const scene = React.useMemo<SpatialScene>(() => {
    const y = -0.9 + 1.8 * slice;
    const grid = new Float32Array(n * n);
    const sp = new Float32Array(n * n * 3);
    const st = new Uint8Array(n * n);
    const sv = new Float32Array(n * n);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        const x = -0.9 + (1.8 * i) / (n - 1);
        const z = -0.9 + (1.8 * j) / (n - 1);
        const v = volume(x, y, z);
        grid[k] = v;
        sp.set([x, y, z], k * 3);
        st[k] = v > 0.7 ? TONE.accent : v > 0.35 ? TONE.ink : TONE.ink3;
        sv[k] = 0.25 + v * 0.75;
      }
    const iso: number[] = [];
    for (const lv of [0.35, 0.7])
      for (const [a, b] of isoSegments(grid, n, n, lv))
        iso.push(-0.9 + (1.8 * a[0]) / (n - 1), y, -0.9 + (1.8 * a[1]) / (n - 1), -0.9 + (1.8 * b[0]) / (n - 1), y, -0.9 + (1.8 * b[1]) / (n - 1));
    const outline = new Float32Array([-0.95, y, -0.95, 0.95, y, -0.95, 0.95, y, 0.95, -0.95, y, 0.95]);
    return {
      layers: [
        boxLayer([0.95, 0.95, 0.95], true, TONE.ink3),
        { kind: "points", positions: ctx.positions, values: ctx.values, tone: TONE.ink2, size: 1 },
        { kind: "points", positions: sp, tones: st, values: sv, size: 1.6, exempt: true },
        { kind: "polylines", paths: [outline], closed: true, tone: TONE.accent2, width: 0.9 },
        { kind: "lines", positions: new Float32Array(iso), tone: TONE.accent, width: 1 },
        { kind: "labels", items: [{ p: [0.95, y, -0.95], text: `SLICE Y ${y >= 0 ? "+" : "−"}${Math.abs(y).toFixed(2)}`, tone: TONE.accent, offset: [10, -8], marker: "none" }] },
      ],
    };
  }, [ctx, slice, n, volume]);

  return (
    <div className="relative w-full">
      <SpatialView scene={scene} camera={{ pitch: 0.42 }} {...view} />
      {controls && (
        <label className="mt-2 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.16em] text-[#8E98A6]">
          <span>Slice</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={slice}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSlice(v);
              onSliceChange?.(v);
            }}
            className="h-px flex-1 cursor-pointer appearance-none bg-white/20 accent-[var(--obs-accent)]"
            aria-label="Slice position"
          />
          <span className="obs-tabular w-10 text-right text-[#E6E9EE]">{(slice * 100).toFixed(0)}%</span>
        </label>
      )}
    </div>
  );
}

