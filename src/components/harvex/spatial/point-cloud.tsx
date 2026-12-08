"use client";

import * as React from "react";
import { SpatialView, type SpatialViewProps } from "./spatial-view";
import { normalizePoints, toFloat32, TONE, type PointInput, type SpatialLayer, type SpatialScene } from "./engine";
import { buildShape, gridLayers, quantile, type GridOptions, type ProceduralShape } from "./builders";

export type ViewProps = Omit<SpatialViewProps, "scene" | "children"> & { children?: React.ReactNode };

export interface PointCloudProps extends ViewProps {
  /** External points: flat xyz Float32Array or [x, y, z] tuples. */
  points?: PointInput;
  /** Procedural demo geometry when no points are supplied. */
  shape?: ProceduralShape;
  count?: number;
  /** Fit external points into the unit cube (default true). */
  normalize?: boolean;
  /** Per-point scalar (0–1) for `colorBy="value"`. */
  values?: ArrayLike<number>;
  /** Tone ramp: height bands, radial distance, supplied values, or flat. */
  colorBy?: "height" | "radius" | "value" | "none";
  /** Fraction of points in the accent band (top of the ramp). */
  highlight?: number;
  /** Floor grid + axes. */
  grid?: boolean | GridOptions;
  /** Additional layers drawn after the cloud. */
  extraLayers?: SpatialLayer[];
}

/** Toned point cloud for external data or procedural demo shapes. */
export function PointCloud({
  points,
  shape = "knot",
  count = 6000,
  normalize = true,
  values,
  colorBy = "height",
  highlight = 0.08,
  grid = false,
  extraLayers,
  ...view
}: PointCloudProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const raw = points ? toFloat32(points) : buildShape(shape, count);
    const pos = points && normalize ? normalizePoints(raw) : raw;
    const n = pos.length / 3;
    const tones = new Uint8Array(n);
    if (colorBy !== "none") {
      const key = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        key[i] =
          colorBy === "height"
            ? pos[i * 3 + 1]
            : colorBy === "radius"
              ? Math.hypot(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
              : values
                ? values[i] ?? 0
                : 0;
      }
      const hi = quantile(key, 1 - highlight);
      const mid = quantile(key, 0.55);
      const lo = quantile(key, 0.2);
      for (let i = 0; i < n; i++) tones[i] = key[i] >= hi ? TONE.accent : key[i] >= mid ? TONE.ink : key[i] >= lo ? TONE.ink2 : TONE.ink3;
    } else tones.fill(TONE.ink2);
    const layers: SpatialLayer[] = [];
    if (grid) layers.push(...gridLayers(typeof grid === "object" ? grid : {}));
    layers.push({ kind: "points", positions: pos, tones });
    if (extraLayers) layers.push(...extraLayers);
    return { layers };
  }, [points, shape, count, normalize, values, colorBy, highlight, grid, extraLayers]);
  return <SpatialView scene={scene} {...view} />;
}
