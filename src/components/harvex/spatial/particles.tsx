"use client";

import * as React from "react";
import { fbm2, rng } from "../core/math";
import { SpatialView } from "./spatial-view";
import { TONE, type LineLayer, type PointLayer, type SpatialLabel, type SpatialLayer, type SpatialScene } from "./engine";
import { boxLayer, gridLayers, normalizeHeights, quantile, type HeightGrid } from "./builders";
import type { ViewProps } from "./point-cloud";

const TAU = Math.PI * 2;

/* -------------------------------------------------------------------------- */
/*  ParticleField — bounded ABC-flow advection with short trails              */
/* -------------------------------------------------------------------------- */

export interface ParticleFieldProps extends ViewProps {
  count?: number;
  /** Trail length in steps. */
  trail?: number;
  /** Flow speed multiplier. */
  speed?: number;
  /** Flow frequency (structure scale). */
  frequency?: number;
  seed?: number;
  /** Draw the bounding volume. */
  bounds?: boolean;
}

/**
 * Particles advected through a divergence-free Arnold–Beltrami–Childress
 * flow inside a bounding volume — reads as a measured field, not a starfield.
 */
export function ParticleField({ count = 360, trail = 48, speed = 1, frequency = 1.15, seed = 21, bounds = true, ...view }: ParticleFieldProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const rand = rng(seed);
    const N = count;
    const K = Math.max(2, trail);
    const pos = new Float32Array(N * 3);
    const hist = new Float32Array(N * K * 3);
    const spd = new Float32Array(N);
    const spawn = (i: number) => {
      pos[i * 3] = rand() * 2 - 1;
      pos[i * 3 + 1] = rand() * 2 - 1;
      pos[i * 3 + 2] = rand() * 2 - 1;
      for (let k = 0; k < K; k++) hist.set(pos.subarray(i * 3, i * 3 + 3), (i * K + k) * 3);
    };
    for (let i = 0; i < N; i++) spawn(i);
    let head = 0;
    let phase = 0;
    const f = Math.PI * frequency;
    const step = (h: number) => {
      const A = 1, B = 0.75, C = 0.55;
      for (let i = 0; i < N; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        const u = A * Math.sin(f * z + phase) + C * Math.cos(f * y);
        const v = B * Math.sin(f * x) + A * Math.cos(f * z + phase);
        const w = C * Math.sin(f * y) + B * Math.cos(f * x - phase);
        pos[i * 3] = x + u * h;
        pos[i * 3 + 1] = y + v * h;
        pos[i * 3 + 2] = z + w * h;
        spd[i] = Math.hypot(u, v, w);
        if (Math.abs(pos[i * 3]) > 1 || Math.abs(pos[i * 3 + 1]) > 1 || Math.abs(pos[i * 3 + 2]) > 1) spawn(i);
      }
      head = (head + 1) % K;
      for (let i = 0; i < N; i++) hist.set(pos.subarray(i * 3, i * 3 + 3), (i * K + head) * 3);
    };
    // Warm up so trails exist on the first (and static) frame.
    for (let s = 0; s < K * 3; s++) step(0.011 * speed);

    const trailLayers: LineLayer[] = Array.from({ length: K - 1 }, (_, a) => ({
      kind: "lines" as const,
      positions: new Float32Array(N * 6),
      tone: TONE.ink2,
      alpha: 0.9 * Math.pow(1 - a / (K - 1), 1.4),
      width: 0.6,
    }));
    const tones = new Uint8Array(N);
    const heads: PointLayer = { kind: "points", positions: pos, tones, size: 1.2, exempt: true };
    const rebuild = () => {
      const fast = quantile(spd, 0.9);
      for (let i = 0; i < N; i++) tones[i] = spd[i] >= fast ? TONE.accent : TONE.ink;
      for (let a = 0; a < K - 1; a++) {
        const out = trailLayers[a].positions;
        const k0 = (head - a + K) % K;
        const k1 = (head - a - 1 + K) % K;
        for (let i = 0; i < N; i++) {
          const o0 = (i * K + k0) * 3;
          const o1 = (i * K + k1) * 3;
          const jump = Math.abs(hist[o0] - hist[o1]) + Math.abs(hist[o0 + 1] - hist[o1 + 1]) + Math.abs(hist[o0 + 2] - hist[o1 + 2]);
          if (jump > 0.15) {
            out[i * 6] = NaN;
            continue;
          }
          out.set(hist.subarray(o0, o0 + 3), i * 6);
          out.set(hist.subarray(o1, o1 + 3), i * 6 + 3);
        }
      }
    };
    rebuild();
    let acc = 0;
    return {
      layers: [...(bounds ? [boxLayer([1, 1, 1], true, TONE.ink3)] : []), ...trailLayers, heads],
      update: (_t, dt) => {
        acc += dt;
        while (acc >= 33) {
          acc -= 33;
          phase += 0.002;
          step(0.011 * speed);
        }
        rebuild();
      },
    };
  }, [count, trail, speed, frequency, seed, bounds]);
  return <SpatialView scene={scene} depthAttenuation={0.75} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  ParticleSphere — fibonacci lattice with data-driven displacement          */
/* -------------------------------------------------------------------------- */

export interface ParticleSphereProps extends ViewProps {
  count?: number;
  /** Scalar field over the sphere (lat, lon in degrees) → 0–1. */
  data?: (lat: number, lon: number) => number;
  /** Radial displacement amplitude. */
  amplitude?: number;
  /** Emphasised latitude interval in degrees. */
  bandEvery?: number;
  /** Slow travelling modulation when animated. */
  breathe?: boolean;
}

export function ParticleSphere({ count = 5200, data, amplitude = 0.12, bandEvery = 30, breathe = true, autoRotate = 0.12, ...view }: ParticleSphereProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const N = count;
    const base = new Float32Array(N * 3);
    const lat = new Float32Array(N);
    const val = new Float32Array(N);
    const golden = Math.PI * (3 - Math.sqrt(5));
    const fn = data ?? ((la: number, lo: number) => (fbm2(lo / 40 + 3, la / 40 + 7, 4, 9) + 1) / 2);
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      base[i * 3] = Math.cos(th) * r;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = Math.sin(th) * r;
      lat[i] = (Math.asin(y) * 180) / Math.PI;
      const lon = ((((th * 180) / Math.PI) % 360) + 360) % 360 - 180;
      val[i] = Math.max(0, Math.min(1, fn(lat[i], lon)));
    }
    const pos = new Float32Array(N * 3);
    const tones = new Uint8Array(N);
    const hi = quantile(val, 0.9);
    for (let i = 0; i < N; i++) {
      const la = lat[i];
      const band = Math.abs(la - Math.round(la / bandEvery) * bandEvery) < 1.1;
      tones[i] = Math.abs(la) < 1.1 ? TONE.accent : val[i] >= hi ? TONE.accent2 : band ? TONE.ink : TONE.ink3;
    }
    const place = (t: number) => {
      for (let i = 0; i < N; i++) {
        const mod = breathe ? 0.025 * Math.sin((lat[i] / 180) * Math.PI * 6 - t / 700) : 0;
        const r = 0.82 * (1 + amplitude * (val[i] - 0.5) * 2 + mod);
        pos[i * 3] = base[i * 3] * r;
        pos[i * 3 + 1] = base[i * 3 + 1] * r;
        pos[i * 3 + 2] = base[i * 3 + 2] * r;
      }
    };
    place(0);
    const ring = (fx: (a: number) => [number, number, number]) => {
      const p = new Float32Array(97 * 3);
      for (let k = 0; k <= 96; k++) p.set(fx((k / 96) * TAU), k * 3);
      return p;
    };
    const R = 1.02;
    const refs: SpatialLayer = {
      kind: "polylines",
      paths: [ring((a) => [Math.cos(a) * R, 0, Math.sin(a) * R]), ring((a) => [0, Math.sin(a) * R, Math.cos(a) * R])],
      tone: TONE.ink4,
      dash: [2, 3],
      width: 0.6,
    };
    const axis: SpatialLayer = { kind: "lines", positions: new Float32Array([0, -1.18, 0, 0, 1.18, 0]), tone: TONE.ink3, width: 0.6 };
    return { layers: [refs, axis, { kind: "points", positions: pos, tones }], update: (t) => place(t), staticTime: 0 };
  }, [count, data, amplitude, bandEvery, breathe]);
  return <SpatialView scene={scene} autoRotate={autoRotate} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  ParticleSurface — sampled z = f(x, y)                                     */
/* -------------------------------------------------------------------------- */

export interface ParticleSurfaceProps extends ViewProps {
  /** Height grid; otherwise `fn` or a procedural field is sampled. */
  heights?: HeightGrid;
  fn?: (x: number, z: number) => number;
  resolution?: number;
  /** Travelling wave added when animated. */
  wave?: boolean;
  grid?: boolean;
}

export function ParticleSurface({ heights, fn, resolution = 72, wave = false, grid = true, ...view }: ParticleSurfaceProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const cols = heights?.cols ?? resolution;
    const rows = heights?.rows ?? resolution;
    const raw = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = (i / (cols - 1)) * 2 - 1;
        const z = (j / (rows - 1)) * 2 - 1;
        raw[j * cols + i] = heights ? heights.values[j * cols + i] : fn ? fn(x, z) : Math.sin(x * 3) * Math.cos(z * 2.2) * 0.6 + fbm2(x * 2, z * 2, 3, 6) * 0.5;
      }
    const h = normalizeHeights(raw, -0.45, 0.35);
    const pos = new Float32Array(cols * rows * 3);
    const tones = new Uint8Array(cols * rows);
    const hi = quantile(h, 0.9);
    const mid = quantile(h, 0.6);
    const place = (t: number) => {
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const x = (i / (cols - 1)) * 2 - 1;
          const z = (j / (rows - 1)) * 2 - 1;
          pos[k * 3] = x;
          pos[k * 3 + 1] = h[k] + (wave ? 0.05 * Math.sin(x * 4 + z * 2 - t / 500) : 0);
          pos[k * 3 + 2] = z;
          tones[k] = h[k] >= hi ? TONE.accent : h[k] >= mid ? TONE.ink : (i + j) % 2 ? TONE.ink3 : TONE.ink2;
        }
    };
    place(0);
    return {
      layers: [...(grid ? gridLayers({ y: -0.6, ticks: true }) : []), { kind: "points", positions: pos, tones }],
      update: wave ? (t) => place(t) : undefined,
    };
  }, [heights, fn, resolution, wave, grid]);
  return <SpatialView scene={scene} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  SignalPropagation — wavefronts across a lattice                           */
/* -------------------------------------------------------------------------- */

export interface SignalEmitter {
  x: number;
  z: number;
  label?: string;
  /** Delay before the first front (ms). */
  delay?: number;
}

export interface SignalPropagationProps extends ViewProps {
  emitters?: SignalEmitter[];
  resolution?: number;
  /** Propagation speed, units per second. */
  speed?: number;
  /** Wavelength in model units. */
  wavelength?: number;
  /** Cycle length (ms) after which fronts restart. */
  cycle?: number;
}

const DEFAULT_EMITTERS: SignalEmitter[] = [
  { x: -0.45, z: -0.3, label: "TX-01" },
  { x: 0.5, z: 0.35, label: "TX-02", delay: 900 },
  { x: 0.15, z: -0.7, label: "TX-03", delay: 1800 },
];

export function SignalPropagation({ emitters = DEFAULT_EMITTERS, resolution = 66, speed = 0.55, wavelength = 0.22, cycle = 6000, ...view }: SignalPropagationProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const n = resolution;
    const N = n * n;
    const pos = new Float32Array(N * 3);
    const tones = new Uint8Array(N);
    const values = new Float32Array(N);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        pos[k * 3] = (i / (n - 1)) * 2 - 1;
        pos[k * 3 + 2] = (j / (n - 1)) * 2 - 1;
      }
    const fronts: SpatialLayer = { kind: "polylines", paths: emitters.map(() => new Float32Array(97 * 3)), tone: TONE.accent2, width: 0.8 };
    const masts: number[] = [];
    emitters.forEach((e) => masts.push(e.x, -0.25, e.z, e.x, 0.25, e.z));
    const labels: SpatialLabel[] = emitters.map((e) => ({ p: [e.x, 0.25, e.z], text: e.label ?? "", tone: TONE.ink, offset: [10, -10], marker: "dot" }));
    const place = (t: number) => {
      const tc = t % cycle;
      for (let k = 0; k < N; k++) {
        const x = pos[k * 3];
        const z = pos[k * 3 + 2];
        let y = 0;
        for (const e of emitters) {
          const age = (tc - (e.delay ?? 0)) / 1000;
          if (age <= 0) continue;
          const d = Math.hypot(x - e.x, z - e.z);
          const front = age * speed;
          if (d > front) continue;
          const env = Math.exp(-d * 1.8) * Math.min(1, (front - d) / wavelength);
          y += 0.16 * env * Math.sin((TAU * (front - d)) / wavelength);
        }
        pos[k * 3 + 1] = -0.25 + y;
        values[k] = 0.45 + Math.min(0.55, Math.abs(y) * 4);
        tones[k] = y > 0.055 ? TONE.accent : y > 0.02 ? TONE.ink : y < -0.04 ? TONE.ink3 : TONE.ink2;
      }
      emitters.forEach((e, ei) => {
        const age = (tc - (e.delay ?? 0)) / 1000;
        const r = age > 0 ? age * speed : NaN;
        const p = (fronts as { paths: Float32Array[] }).paths[ei];
        for (let s = 0; s <= 96; s++) {
          const a = (s / 96) * TAU;
          const px = e.x + Math.cos(a) * r;
          const pz = e.z + Math.sin(a) * r;
          const inside = Math.abs(px) <= 1 && Math.abs(pz) <= 1;
          p[s * 3] = inside ? px : NaN;
          p[s * 3 + 1] = -0.25;
          p[s * 3 + 2] = pz;
        }
      });
    };
    place(3200);
    return {
      layers: [boxLayer([1, 0.0001, 1], false, TONE.ink4), fronts, { kind: "points", positions: pos, tones, values }, { kind: "lines", positions: new Float32Array(masts), tone: TONE.ink, width: 1 }, { kind: "labels", items: labels }],
      update: (t) => place(t + 3200),
      staticTime: 0,
    };
  }, [emitters, resolution, speed, wavelength, cycle]);
  return <SpatialView scene={scene} camera={{ pitch: 0.62 }} {...view} />;
}

/* -------------------------------------------------------------------------- */
/*  DataFlowParticles — packets along routed curves between nodes             */
/* -------------------------------------------------------------------------- */

export interface FlowNode {
  id: string;
  label?: string;
  p: [number, number, number];
}

export interface FlowLink {
  from: string;
  to: string;
  /** Relative rate: number of packets in flight. */
  rate?: number;
}

export interface DataFlowParticlesProps extends ViewProps {
  nodes?: FlowNode[];
  links?: FlowLink[];
  /** Seconds for a packet to traverse a link. */
  transit?: number;
}

const DEFAULT_FLOW_NODES: FlowNode[] = [
  { id: "core", label: "CORE", p: [0, -0.1, 0] },
  { id: "a", label: "EDGE-A", p: [-0.85, -0.35, -0.5] },
  { id: "b", label: "EDGE-B", p: [0.8, -0.35, -0.6] },
  { id: "c", label: "EDGE-C", p: [0.7, -0.35, 0.7] },
  { id: "d", label: "EDGE-D", p: [-0.7, -0.35, 0.65] },
  { id: "up", label: "UPLINK", p: [0.05, 0.75, -0.2] },
];
const DEFAULT_FLOW_LINKS: FlowLink[] = [
  { from: "a", to: "core", rate: 8 },
  { from: "b", to: "core", rate: 5 },
  { from: "c", to: "core", rate: 11 },
  { from: "d", to: "core", rate: 3 },
  { from: "core", to: "up", rate: 14 },
  { from: "a", to: "d", rate: 2 },
];

export function DataFlowParticles({ nodes = DEFAULT_FLOW_NODES, links = DEFAULT_FLOW_LINKS, transit = 2.4, ...view }: DataFlowParticlesProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const curves = links
      .map((l) => {
        const a = byId.get(l.from)?.p;
        const b = byId.get(l.to)?.p;
        if (!a || !b) return null;
        const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const c: [number, number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d * 0.35, (a[2] + b[2]) / 2];
        return { a, b, c, rate: l.rate ?? 4 };
      })
      .filter(Boolean) as { a: number[]; b: number[]; c: number[]; rate: number }[];
    const bez = (cv: (typeof curves)[number], t: number, out: Float32Array, o: number) => {
      const u = 1 - t;
      for (let k = 0; k < 3; k++) out[o + k] = u * u * cv.a[k] + 2 * u * t * cv.c[k] + t * t * cv.b[k];
    };
    const paths = curves.map((cv) => {
      const p = new Float32Array(49 * 3);
      for (let s = 0; s <= 48; s++) bez(cv, s / 48, p, s * 3);
      return p;
    });
    const total = curves.reduce((acc, c) => acc + c.rate, 0);
    const pk = new Float32Array(total * 3);
    const pkTones = new Uint8Array(total);
    const maxRate = Math.max(...curves.map((c) => c.rate));
    const place = (t: number) => {
      let k = 0;
      curves.forEach((cv, ci) => {
        for (let j = 0; j < cv.rate; j++) {
          const ph = (j / cv.rate + t / 1000 / transit + ci * 0.137) % 1;
          bez(cv, ph, pk, k * 3);
          pkTones[k] = cv.rate === maxRate ? TONE.accent : TONE.ink;
          k++;
        }
      });
    };
    place(0);
    const nodePos = new Float32Array(nodes.flatMap((n) => n.p));
    const nodeTones = new Uint8Array(nodes.map((n) => (n.id === "core" ? TONE.accent : TONE.ink)));
    return {
      layers: [
        ...gridLayers({ y: -0.6, ticks: false, divisions: 8 }),
        { kind: "polylines", paths, tone: TONE.ink3, width: 0.7 },
        { kind: "lines", positions: new Float32Array(nodes.flatMap((n) => [n.p[0], -0.6, n.p[2], n.p[0], n.p[1], n.p[2]])), tone: TONE.ink4, dash: [1, 2], width: 0.6 },
        { kind: "points", positions: pk, tones: pkTones, size: 1.9, exempt: true },
        { kind: "points", positions: nodePos, tones: nodeTones, size: 3.6, exempt: true },
        { kind: "labels", items: nodes.map((n) => ({ p: n.p, text: n.label ?? n.id, tone: n.id === "core" ? TONE.accent : TONE.ink2, offset: [10, -10] as [number, number] })) },
      ],
      update: (t) => place(t),
      staticTime: 700,
    };
  }, [nodes, links, transit]);
  return <SpatialView scene={scene} camera={{ zoom: 1.15 }} {...view} />;
}
