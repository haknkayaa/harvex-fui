"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke } from "@/components/harvex/core/graphic";
import { isoSegments, joinSegments, r2, rng, type Vec2 } from "@/components/harvex/core/math";
import { useHatch } from "@/components/harvex/core/defs";
import { CoordinateAxis, ScaleRuler } from "@/components/harvex/geometry/geometry";
import { Surface } from "@/components/harvex/composition/surface";
import {
  SpatialView,
  TONE,
  VolumetricSlice,
  gridLayers,
  normalizeHeights,
  proceduralHeights,
  quantile,
  type SpatialLayer,
  type SpatialScene,
} from "@/components/harvex/spatial";

/**
 * Spatial Data Exploration — a single full-bleed survey viewport is the
 * page. Everything else floats over it (overlay surfaces) or rides a thin
 * layer rail: section profile, GPR volume inset, plan-view minimap, scale
 * bar and camera readout. One station value links volume slice, section
 * plane in 3D, the profile chart and the minimap.
 */

/* -------------------------------------------------------------------------- */
/*  Deterministic survey data                                                 */
/* -------------------------------------------------------------------------- */

const COLS = 96;
const ROWS = 64;
const EXTENT_M = 1200; // easting span
const NORTH_M = 900; // northing span
const ELEV: [number, number] = [412, 798]; // metres

const SURVEY = (() => {
  const g = proceduralHeights(COLS, ROWS, 11, true);
  const h = normalizeHeights(g.values, -0.42, 0.14);
  const raw = normalizeHeights(g.values, 0, 1);
  return { h, raw };
})();

const X = (i: number) => (i / (COLS - 1)) * 2 - 1;
const Z = (j: number) => ((j / (ROWS - 1)) * 2 - 1) * 0.75;

function heightAt(h: Float32Array, u: number, v: number) {
  const fx = Math.min(COLS - 1.001, Math.max(0, u * (COLS - 1)));
  const fy = Math.min(ROWS - 1.001, Math.max(0, v * (ROWS - 1)));
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  const tx = fx - i;
  const ty = fy - j;
  const a = h[j * COLS + i];
  const b = h[j * COLS + i + 1];
  const c = h[(j + 1) * COLS + i];
  const d = h[(j + 1) * COLS + i + 1];
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
}

const toElev = (raw: number) => ELEV[0] + raw * (ELEV[1] - ELEV[0]);

/** Subsurface anomalies (GPR): the slice axis (y) is the survey station. */
const ANOMALIES: [number, number, number, number][] = [
  [-0.35, -0.2, 0.3, 0.32],
  [0.25, 0.4, -0.35, 0.26],
  [0.55, -0.55, 0.2, 0.22],
  [-0.6, 0.6, -0.5, 0.2],
];
function gprVolume(x: number, y: number, z: number) {
  let v = 0;
  for (const [ax, ay, az, r] of ANOMALIES) v += Math.exp(-((x - ax) ** 2 + (y - ay) ** 2 + (z - az) ** 2) / (r * r));
  // Stratified background reflectivity.
  v += 0.12 * (0.5 + 0.5 * Math.sin(z * 9 + x * 1.5));
  return Math.min(1, v);
}

/** LiDAR returns: jittered surface samples + a sparse canopy above ridges. */
const LIDAR = (() => {
  const r = rng(77);
  const n = 7800;
  const pos = new Float32Array(n * 3);
  const tones = new Uint8Array(n);
  const vals = new Float32Array(n);
  const hi = quantile(SURVEY.h, 0.86);
  const mid = quantile(SURVEY.h, 0.5);
  for (let k = 0; k < n; k++) {
    const u = r();
    const v = r();
    const y0 = heightAt(SURVEY.h, u, v);
    const canopy = y0 > mid && r() < 0.12 ? 0.02 + r() * 0.05 : 0;
    pos[k * 3] = u * 2 - 1;
    pos[k * 3 + 1] = y0 + canopy + (r() - 0.5) * 0.006;
    pos[k * 3 + 2] = (v * 2 - 1) * 0.75;
    tones[k] = canopy ? TONE.ink3 : y0 >= hi ? TONE.ink : y0 >= mid ? TONE.ink2 : TONE.ink3;
    vals[k] = canopy ? 0.5 : 0.85;
  }
  return { pos, tones, vals };
})();

const CONTOUR_LEVELS = Array.from({ length: 12 }, (_, i) => -0.4 + (i * 0.52) / 11);

const CONTOURS = (() => {
  const minor: number[] = [];
  const major: number[] = [];
  const plan: { major: boolean; lines: Vec2[][] }[] = [];
  CONTOUR_LEVELS.forEach((lv, k) => {
    const segs = isoSegments(SURVEY.h, COLS, ROWS, lv);
    const target = k % 4 === 0 ? major : minor;
    for (const [a, b] of segs) target.push(X(a[0]), lv + 0.002, Z(a[1]), X(b[0]), lv + 0.002, Z(b[1]));
    plan.push({ major: k % 4 === 0, lines: joinSegments(segs) });
  });
  return { minor: new Float32Array(minor), major: new Float32Array(major), plan };
})();

const MESH = (() => {
  const { h } = SURVEY;
  const thr = quantile(h, 0.8);
  const low: number[] = [];
  const high: number[] = [];
  for (let j = 0; j < ROWS; j += 2)
    for (let i = 0; i < COLS - 1; i++) {
      const a = h[j * COLS + i];
      const b = h[j * COLS + i + 1];
      ((a + b) / 2 >= thr ? high : low).push(X(i), a, Z(j), X(i + 1), b, Z(j));
    }
  const cross: Float32Array[] = [];
  for (let i = 0; i < COLS; i += 6) {
    const p = new Float32Array(ROWS * 3);
    for (let j = 0; j < ROWS; j++) p.set([X(i), h[j * COLS + i], Z(j)], j * 3);
    cross.push(p);
  }
  return { low: new Float32Array(low), high: new Float32Array(high), cross };
})();

const BENCHMARKS: { id: string; u: number; v: number }[] = [
  { id: "BM-01", u: 0.18, v: 0.3 },
  { id: "BM-02", u: 0.71, v: 0.22 },
  { id: "BM-03", u: 0.56, v: 0.81 },
];

const PEAK = (() => {
  let pk = 0;
  for (let k = 1; k < SURVEY.h.length; k++) if (SURVEY.h[k] > SURVEY.h[pk]) pk = k;
  return { i: pk % COLS, j: Math.floor(pk / COLS) };
})();

/** Terrain profile along the station (constant easting), as model-space xyz. */
function sectionPath(station: number) {
  const p = new Float32Array(ROWS * 3);
  for (let j = 0; j < ROWS; j++) p.set([station * 2 - 1, heightAt(SURVEY.h, station, j / (ROWS - 1)) + 0.004, Z(j)], j * 3);
  return p;
}

/* -------------------------------------------------------------------------- */
/*  Viewport scene                                                            */
/* -------------------------------------------------------------------------- */

type LayerKey = "points" | "mesh" | "contours" | "grid" | "section";

function useSurveyScene(layers: Record<LayerKey, boolean>, station: number): SpatialScene {
  return React.useMemo<SpatialScene>(() => {
    const out: SpatialLayer[] = [];
    if (layers.grid)
      out.push(...gridLayers({ y: -0.5, extent: 1, divisions: 20, domain: [0, EXTENT_M], unit: " m", axisLabels: ["E", "H", "N"] }));
    if (layers.mesh)
      out.push(
        { kind: "polylines", paths: MESH.cross, tone: TONE.ink4, width: 0.5 },
        { kind: "lines", positions: MESH.low, tone: TONE.ink3, width: 0.55 },
        { kind: "lines", positions: MESH.high, tone: TONE.ink2, width: 0.75 }
      );
    if (layers.contours)
      out.push(
        { kind: "lines", positions: CONTOURS.minor, tone: TONE.ink3, width: 0.5 },
        { kind: "lines", positions: CONTOURS.major, tone: TONE.ink, width: 0.8 }
      );
    if (layers.points) out.push({ kind: "points", positions: LIDAR.pos, tones: LIDAR.tones, values: LIDAR.vals, size: 0.9 });

    // Acquisition sweep: a scan line travelling north across the terrain.
    const sweep = new Float32Array(COLS * 3);
    const sweepLayer: SpatialLayer = { kind: "polylines", paths: [sweep], tone: TONE.accent2, width: 1, depthFade: false };
    out.push(sweepLayer);

    if (layers.section) {
      const sx = station * 2 - 1;
      const prof = sectionPath(station);
      const z0 = Z(0);
      const z1 = Z(ROWS - 1);
      const y0 = prof[1];
      const y1 = prof[prof.length - 2];
      out.push(
        { kind: "lines", positions: new Float32Array([sx, -0.5, z0, sx, y0, z0, sx, -0.5, z1, sx, y1, z1, sx, -0.5, z0, sx, -0.5, z1]), tone: TONE.accent2, width: 0.7, dash: [3, 3], depthFade: false },
        { kind: "polylines", paths: [prof], tone: TONE.accent, width: 1.6, depthFade: false },
        {
          kind: "labels",
          size: 9,
          items: [
            { p: [sx, y0, z0], text: "A", tone: TONE.accent, offset: [-10, -12], marker: "dot" },
            { p: [sx, y1, z1], text: "A′", tone: TONE.accent, offset: [8, 10], marker: "dot" },
          ],
        }
      );
    }

    out.push({
      kind: "labels",
      size: 9,
      items: [
        { p: [X(PEAK.i), SURVEY.h[PEAK.j * COLS + PEAK.i], Z(PEAK.j)], text: `PK-01 · ${Math.round(ELEV[1])} m`, tone: TONE.ink, offset: [18, -30], marker: "cross", leader: true },
        ...BENCHMARKS.map((b) => ({
          p: [b.u * 2 - 1, heightAt(SURVEY.h, b.u, b.v), (b.v * 2 - 1) * 0.75] as [number, number, number],
          text: `${b.id} · ${Math.round(toElev(heightAt(SURVEY.raw, b.u, b.v)))} m`,
          tone: TONE.ink2,
          offset: [12, -16] as [number, number],
          marker: "ring" as const,
          leader: true,
        })),
      ],
    });

    return {
      layers: out,
      staticTime: 2600,
      update: (t) => {
        const v = ((t / 9000) % 1 + 1) % 1;
        for (let i = 0; i < COLS; i++) sweep.set([X(i), heightAt(SURVEY.h, i / (COLS - 1), v) + 0.006, (v * 2 - 1) * 0.75], i * 3);
      },
    };
  }, [layers, station]);
}

/* -------------------------------------------------------------------------- */
/*  Section profile (SVG, linked to the station)                              */
/* -------------------------------------------------------------------------- */

function SectionProfile({ station }: { station: number }) {
  const W = 340;
  const H = 150;
  const L = 34;
  const R = 8;
  const T = 14;
  const B = 24;
  const n = 120;
  const sw = useStroke();
  const ground = useHatch({ tone: "ink-4", spacing: 3 });
  const pts = Array.from({ length: n }, (_, k) => {
    const v = k / (n - 1);
    return { v, e: toElev(heightAt(SURVEY.raw, station, v)) };
  });
  const sx = (v: number) => L + v * (W - L - R);
  const sy = (e: number) => T + (1 - (e - ELEV[0]) / (ELEV[1] - ELEV[0])) * (H - T - B);
  const surf = pts.map((p, k) => `${k ? "L" : "M"}${r2(sx(p.v))} ${r2(sy(p.e))}`).join("");
  const fill = `${surf}L${sx(1)} ${H - B}L${sx(0)} ${H - B}Z`;
  // Interfaces below the surface (depths vary smoothly along the section).
  const iface = (base: number, amp: number, f: number) =>
    pts.map((p, k) => `${k ? "L" : "M"}${r2(sx(p.v))} ${r2(sy(p.e - base - amp * Math.sin(p.v * f + station * 6)))}`).join("");
  // Anomalies intersected by this station (from the GPR volume).
  const sy0 = station * 2 - 1;
  const hits = ANOMALIES.map(([ax, ay, az, r]) => ({ v: (az / 0.75 + 1) / 2, k: Math.exp(-((sy0 - ay) ** 2) / (r * r)), depth: 30 + (ax + 1) * 25 })).filter((a) => a.k > 0.25 && a.v > 0 && a.v < 1);
  const easting = Math.round(station * EXTENT_M);
  return (
    <Graphic width={W} height={H} fluid title={`Section A–A′ at easting ${easting} m`}>
      {ground.def}
      <path d={fill} fill={ground.fill} />
      <path d={iface(48, 10, 7)} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} strokeDasharray="4 2" />
      <path d={iface(92, 16, 4)} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} strokeDasharray="1 2" />
      <path d={surf} fill="none" stroke={tone("accent")} strokeWidth={sw("light")} />
      {hits.map((a, i) => {
        const p = pts[Math.round(a.v * (n - 1))];
        const cx = sx(a.v);
        const cy = sy(p.e - a.depth);
        return (
          <g key={i}>
            <ellipse cx={r2(cx)} cy={r2(cy)} rx={10 * a.k + 3} ry={4 * a.k + 2} fill="none" stroke={tone("warn")} strokeWidth={sw("fine")} />
            <text x={r2(cx)} y={r2(cy + (i % 2 ? 12 : -7))} textAnchor="middle" {...labelProps(5.5, "warn", 0.1)}>
              G-{String(i + 1).padStart(2, "0")} {Math.round(a.depth)} m
            </text>
          </g>
        );
      })}
      <CoordinateAxis at={H - B} range={[L, W - R]} domain={[0, NORTH_M]} ticks={[0, 300, 600, 900]} minorPerMajor={2} format={(v) => `${v}`} />
      <CoordinateAxis orientation="left" at={L} range={[H - B, T]} domain={ELEV} ticks={[450, 550, 650, 750]} minorPerMajor={1} format={(v) => `${v}`} />
      <text x={W - R} y={H - 3} textAnchor="end" {...labelProps(5.5, "ink-3", 0.16)}>
        NORTHING m
      </text>
      <text x={L + 4} y={T + 2} {...labelProps(5.5, "ink-3", 0.16)}>
        ELEV m · E {easting} m
      </text>
      <text x={L + 4} y={sy(ELEV[0]) - 4} {...labelProps(5, "ink-3", 0.12)}>
        - - WEATHERED BASE · ··· BEDROCK
      </text>
    </Graphic>
  );
}

/* -------------------------------------------------------------------------- */
/*  Minimap (plan view)                                                       */
/* -------------------------------------------------------------------------- */

function Minimap({ station }: { station: number }) {
  const W = 200;
  const H = 150;
  const sw = useStroke();
  const sx = (c: number) => 6 + (c / (COLS - 1)) * (W - 12);
  const sy = (r: number) => 6 + (r / (ROWS - 1)) * (H - 12);
  return (
    <Graphic width={W} height={H} fluid title="Plan view">
      <rect x={6} y={6} width={W - 12} height={H - 12} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />
      {CONTOURS.plan.map((lvl, k) => (
        <path
          key={k}
          d={lvl.lines.map((l) => l.map((p, i) => `${i ? "L" : "M"}${r2(sx(p[0]))} ${r2(sy(p[1]))}`).join("")).join("")}
          fill="none"
          stroke={tone(lvl.major ? "ink-2" : "ink-4")}
          strokeWidth={sw("hair")}
        />
      ))}
      <line x1={6 + station * (W - 12)} y1={6} x2={6 + station * (W - 12)} y2={H - 6} stroke={tone("accent")} strokeWidth={sw("light")} />
      <text x={6 + station * (W - 12) + 3} y={13} {...labelProps(5.5, "accent", 0.1)}>
        A
      </text>
      <text x={6 + station * (W - 12) + 3} y={H - 9} {...labelProps(5.5, "accent", 0.1)}>
        A′
      </text>
      {BENCHMARKS.map((b) => (
        <g key={b.id}>
          <circle cx={6 + b.u * (W - 12)} cy={6 + b.v * (H - 12)} r={2} fill="none" stroke={tone("ink")} strokeWidth={sw("fine")} />
        </g>
      ))}
      <path d={`M${sx(PEAK.i) - 3} ${sy(PEAK.j)}h6M${sx(PEAK.i)} ${sy(PEAK.j) - 3}v6`} stroke={tone("ink")} strokeWidth={sw("fine")} />
      {/* North arrow */}
      <path d={`M${W - 16} 30V16M${W - 19} 20L${W - 16} 15L${W - 13} 20`} fill="none" stroke={tone("ink-2")} strokeWidth={sw("fine")} />
      <text x={W - 16} y={36} textAnchor="middle" {...labelProps(5.5, "ink-2", 0.1)}>
        N
      </text>
    </Graphic>
  );
}

/* -------------------------------------------------------------------------- */
/*  Layer rail                                                                */
/* -------------------------------------------------------------------------- */

const LAYERS: { key: LayerKey; label: string; detail: string }[] = [
  { key: "points", label: "LiDAR returns", detail: `${LIDAR.vals.length.toLocaleString("en-US")} pts` },
  { key: "mesh", label: "Surface mesh", detail: `${COLS}×${ROWS}` },
  { key: "contours", label: "Contours", detail: `${CONTOUR_LEVELS.length} lv · 32 m` },
  { key: "grid", label: "Survey grid", detail: "60 m" },
  { key: "section", label: "Section A–A′", detail: "linked" },
];

function LayerRail({ layers, onToggle }: { layers: Record<LayerKey, boolean>; onToggle: (k: LayerKey) => void }) {
  return (
    <div className="space-y-6 font-mono text-[10px]">
      <div className="space-y-1">
        <div className="tracking-[0.2em] text-[var(--obs-text-dim)]">LAYERS</div>
        {LAYERS.map((l) => (
          <button
            key={l.key}
            type="button"
            aria-pressed={layers[l.key]}
            onClick={() => onToggle(l.key)}
            className="group flex w-full items-center gap-2 border-b border-[var(--obs-ink)]/[0.06] py-1.5 text-left"
          >
            <span className={`h-2 w-2 border ${layers[l.key] ? "border-[var(--obs-accent)] bg-[var(--obs-accent)]" : "border-[var(--obs-ink)]/30"}`} />
            <span className={layers[l.key] ? "text-[var(--obs-text)]" : "text-[var(--obs-text-dim)] group-hover:text-[var(--obs-text-muted)]"}>{l.label}</span>
            <span className="ml-auto text-[var(--obs-text-dim)]">{l.detail}</span>
          </button>
        ))}
      </div>
      <div className="space-y-1.5">
        <div className="tracking-[0.2em] text-[var(--obs-text-dim)]">RETURN CLASS</div>
        {[
          ["Ridge / exposed", "var(--obs-text)", 1],
          ["Slope", "var(--obs-text)", 0.64],
          ["Valley floor", "var(--obs-text)", 0.38],
          ["Canopy", "var(--obs-text)", 0.24],
        ].map(([label, c, a]) => (
          <div key={label as string} className="flex items-center gap-2 text-[var(--obs-text-muted)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: c as string, opacity: a as number }} />
            {label}
          </div>
        ))}
        <div className="flex items-center gap-2 text-[var(--obs-text-muted)]">
          <span className="h-px w-3 bg-[var(--obs-accent)]" /> Section / sweep
        </div>
        <div className="flex items-center gap-2 text-[var(--obs-text-muted)]">
          <span className="h-1.5 w-3 rounded-full border border-[var(--obs-amber)]" /> GPR anomaly
        </div>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[var(--obs-text-muted)]">
        {[
          ["AREA", "1.08 km²"],
          ["CRS", "UTM 35N"],
          ["RELIEF", `${ELEV[1] - ELEV[0]} m`],
          ["DENSITY", "7.2 pts/m²"],
          ["RMSE z", "0.06 m"],
        ].map(([k, v]) => (
          <React.Fragment key={k}>
            <dt className="tracking-[0.16em] text-[var(--obs-text-dim)]">{k}</dt>
            <dd className="text-right text-[var(--obs-text)]">{v}</dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Composition                                                               */
/* -------------------------------------------------------------------------- */

export function SpatialExploration({ animate = true }: { animate?: boolean }) {
  const [layers, setLayers] = React.useState<Record<LayerKey, boolean>>({ points: true, mesh: true, contours: false, grid: true, section: true });
  const [station, setStation] = React.useState(0.42);
  const scene = useSurveyScene(layers, station);
  const toggle = (k: LayerKey) => setLayers((s) => ({ ...s, [k]: !s[k] }));
  const height = 680;

  return (
    <div className="relative">
      {/* Title line: frameless, no card */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--obs-ink)]/10 px-1 pb-3 font-mono">
        <div>
          <div className="text-[10px] tracking-[0.22em] text-[var(--obs-text-dim)]">SURVEY BLOCK 07 · LIDAR + GPR FUSION</div>
          <div className="mt-1 text-[15px] tracking-[0.06em] text-[var(--obs-text)]">Kestane Ridge · Spatial exploration</div>
        </div>
        <div className="flex gap-6 text-[10px] tracking-[0.14em] text-[var(--obs-text-muted)]">
          <span>
            <span className="text-[var(--obs-text-dim)]">EPOCH</span> 2026-11-24
          </span>
          <span>
            <span className="text-[var(--obs-text-dim)]">STATION</span> <span className="text-[var(--obs-text)]">E {Math.round(station * EXTENT_M)} m</span>
          </span>
          <span>
            <span className="text-[var(--obs-text-dim)]">VIEW</span> PERSPECTIVE
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[176px_1fr]">
        <LayerRail layers={layers} onToggle={toggle} />

        {/* Primary viewport — the composition's ground */}
        <div className="relative min-w-0">
          <SpatialView
            scene={scene}
            height={height}
            camera={{ yaw: 0.52, pitch: 0.6, zoom: 1.12 }}
            pointSize={1.4}
            maxPoints={12000}
            animate={animate}
            hud="SURVEY VIEWPORT · DRAG TO ORBIT"
            description="3D survey of the ridge: LiDAR returns, surface mesh, contours and section A–A′."
          />

          {/* Section profile — bottom left overlay, above the scale bar */}
          <div className="absolute bottom-20 left-0 w-[min(380px,40%)]">
            <Surface mode="overlay" title="Section A–A′" code="PRF-01" meta={`E ${Math.round(station * EXTENT_M)} m`} padding={10}>
              <SectionProfile station={station} />
            </Surface>
          </div>

          {/* Minimap — top right */}
          <div className="absolute right-0 top-8 w-[min(220px,22%)]">
            <Surface mode="overlay" title="Plan" code="MAP" padding={8}>
              <Minimap station={station} />
            </Surface>
          </div>

          {/* GPR volume — bottom right, drives the station */}
          <div className="absolute bottom-0 right-0 w-[min(300px,30%)]">
            <Surface mode="overlay" title="GPR volume" code="VOL-3" meta="→ A–A′" padding={10}>
              <VolumetricSlice volume={gprVolume} resolution={24} slices={10} slice={station} threshold={0.3} height={200} animate={animate} interactive={false} onSliceChange={setStation} />
            </Surface>
          </div>

          {/* Scale bar — bottom left */}
          <div className="pointer-events-none absolute bottom-3 left-1 w-[300px]">
            <Graphic width={240} height={30} fluid animate={false}>
              <ScaleRuler x={6} y={8} length={200} units={4} subdivisions={5} unitLabel="× 100 m" />
            </Graphic>
            <div className="mt-1 font-mono text-[9px] tracking-[0.14em] text-[var(--obs-text-dim)]">APPROX. AT VIEW CENTRE · V. EXAG ×2.5</div>
          </div>
        </div>
      </div>
    </div>
  );
}
