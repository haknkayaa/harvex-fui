"use client";

import * as React from "react";
import { labelProps, tone, useStroke } from "../core/graphic";
import { isoSegments, joinSegments } from "../core/math";
import { ELEVATION_B64, ELEVATION_H, ELEVATION_OFFSET_M, ELEVATION_STEP_M, ELEVATION_W } from "./data/elevation-1deg";
import { decodeB64, pathFromLines, type LonLat } from "./projection";
import { useGeo, type LayerBase } from "./geo-map";

/**
 * The only importer of the ~87 KB elevation grid, so maps without contours
 * don't pay for it.
 */
let gridCache: Float32Array | null = null;
function elevationGrid() {
  if (gridCache) return gridCache;
  const bytes = decodeB64(ELEVATION_B64);
  const g = new Float32Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) g[i] = bytes[i] * ELEVATION_STEP_M + ELEVATION_OFFSET_M;
  gridCache = g;
  return g;
}

/** Metres at a lon/lat (nearest 1° cell). Useful for readouts. */
export function elevationAt(lon: number, lat: number) {
  const g = elevationGrid();
  const row = Math.min(ELEVATION_H - 1, Math.max(0, Math.floor(90 - lat)));
  const col = Math.min(ELEVATION_W - 1, Math.max(0, Math.floor(lon + 180)));
  return g[row * ELEVATION_W + col];
}

export interface ElevationContourProps extends LayerBase {
  /** Contour levels in metres. */
  levels?: number[];
  /** Every level divisible by this is a major (heavier, labelled) line. */
  major?: number;
  /** Include bathymetric (negative) levels. Default: land only. */
  bathymetry?: boolean;
  labels?: boolean;
  /** Drop contour lines shorter than this many grid cells (noise). */
  minLength?: number;
}

export function ElevationContour({
  levels = [250, 500, 1000, 1500, 2000, 3000, 4000, 5000],
  major = 1000,
  bathymetry = false,
  labels = true,
  minLength = 4,
  visible = true,
  tone: t = "ink-3",
  weight,
  opacity = 1,
  className,
}: ElevationContourProps) {
  const p = useGeo();
  const sw = useStroke();
  const layers = React.useMemo(() => {
    const grid = elevationGrid();
    const toLonLat = ([x, y]: [number, number]): LonLat => [-179.5 + x, 89.5 - y];
    return levels
      .filter((lv) => bathymetry || lv > 0)
      .map((lv) => {
        const lines = joinSegments(isoSegments(grid, ELEVATION_W, ELEVATION_H, lv)).filter((l) => l.length >= minLength);
        const projected = lines.flatMap((l) => p.line(l.map(toLonLat)));
        // Label on the longest visible run, at its middle.
        let lbl: { x: number; y: number; a: number } | null = null;
        const isMajor = lv % major === 0;
        if (labels && isMajor) {
          const longest = projected.reduce<[number, number][] | null>((best, l) => (!best || l.length > best.length ? l : best), null);
          if (longest && longest.length > 8) {
            const i = Math.floor(longest.length / 2);
            const [x0, y0] = longest[i - 1];
            const [x1, y1] = longest[i + 1];
            let a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
            if (a > 90) a -= 180;
            if (a < -90) a += 180;
            lbl = { x: longest[i][0], y: longest[i][1], a };
          }
        }
        return { level: lv, d: pathFromLines(projected), major: isMajor, lbl };
      });
  }, [p, levels, major, bathymetry, labels, minLength]);
  if (!visible) return null;
  return (
    <g className={className} opacity={opacity} fill="none">
      {layers.map((l) => (
        <path
          key={l.level}
          d={l.d}
          stroke={tone(l.level < 0 ? "ink-4" : l.major ? t : "ink-4")}
          strokeWidth={sw(weight, l.major ? "fine" : "hair")}
          strokeDasharray={l.level < 0 ? "1 2" : undefined}
          strokeLinejoin="round"
        />
      ))}
      {layers.map(
        (l) =>
          l.lbl && (
            <text
              key={`t${l.level}`}
              x={Math.round(l.lbl.x * 100) / 100}
              y={Math.round(l.lbl.y * 100) / 100}
              textAnchor="middle"
              dominantBaseline="central"
              transform={`rotate(${Math.round(l.lbl.a)} ${Math.round(l.lbl.x * 100) / 100} ${Math.round(l.lbl.y * 100) / 100})`}
              stroke="var(--hx-bg, #07090C)"
              strokeWidth={2}
              paintOrder="stroke"
              {...labelProps(4.5, "ink-2", 0.04)}
            >
              {l.level >= 1000 ? `${l.level / 1000}K` : l.level}
            </text>
          )
      )}
    </g>
  );
}
