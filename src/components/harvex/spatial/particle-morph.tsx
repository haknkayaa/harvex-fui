"use client";

import * as React from "react";
import { buildShape, type ProceduralShape } from "./builders";
import { TONE, type SpatialScene } from "./engine";
import { SpatialView } from "./spatial-view";
import type { ViewProps } from "./point-cloud";

export interface ParticleMorphProps extends ViewProps {
  from?: ProceduralShape;
  to?: ProceduralShape;
  count?: number;
  /** Fixed blend position, 0–1. Omit for automatic ping-pong playback. */
  progress?: number;
  /** Seconds for one transition. */
  duration?: number;
}

/** Stable particle identities, reusable position buffers, controllable playback. */
export function ParticleMorph({ from = "sphere", to = "torus", count = 4800, progress, duration = 3.2, autoRotate = 0.16, ...view }: ParticleMorphProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const n = Math.max(1, Math.min(20000, Math.floor(Number.isFinite(count) ? count : 4800)));
    const a = buildShape(from, n);
    const b = buildShape(to, n);
    const positions = new Float32Array(a.length);
    const tones = new Uint8Array(n);
    for (let i = 0; i < n; i++) tones[i] = i % 9 === 0 ? TONE.accent : i % 3 === 0 ? TONE.ink : TONE.ink2;
    const transitionMs = Math.max(0.2, Number.isFinite(duration) ? duration : 3.2) * 1000;
    let elapsed = transitionMs * 0.36;
    const blend = (value: number) => {
      const p = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
      const eased = p * p * (3 - 2 * p);
      for (let i = 0; i < positions.length; i++) positions[i] = a[i] + (b[i] - a[i]) * eased;
    };
    blend(progress ?? 0.36);
    return {
      layers: [{ kind: "points", positions, tones }],
      ...(progress === undefined ? {
        update: (_time: number, dt: number) => {
          elapsed += dt;
          const cycle = (elapsed / transitionMs) % 2;
          blend(cycle <= 1 ? cycle : 2 - cycle);
        },
      } : {}),
    };
  }, [from, to, count, progress, duration]);
  return <SpatialView scene={scene} autoRotate={autoRotate} depthAttenuation={0.82} {...view} />;
}
