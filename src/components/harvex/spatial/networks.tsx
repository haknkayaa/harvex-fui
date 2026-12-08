"use client";

import * as React from "react";
import { rng } from "../core/math";
import { SpatialView } from "./spatial-view";
import { TONE, type SpatialLabel, type SpatialScene } from "./engine";
import { boxLayer } from "./builders";
import type { ViewProps } from "./point-cloud";

export interface ConstellationNode {
  id: string;
  label?: string;
  /** Position in the unit cube; laid out on a fibonacci shell when omitted. */
  position?: [number, number, number];
  /** 0–1 importance (size; top nodes are labelled). */
  weight?: number;
}

export type ConstellationEdge = [string, string, number?];

export interface NodeConstellationProps extends ViewProps {
  nodes?: ConstellationNode[];
  edges?: ConstellationEdge[];
  /** Number of highest-weight nodes to label. */
  labelTop?: number;
  /** Highlighted node id (its edges use the accent). */
  focus?: string;
  /** Packets travelling along edges when animated. */
  pulses?: boolean;
}

/** Deterministic demo graph: clustered nodes with local and a few long links. */
export function demoConstellation(n = 48, seed = 5): { nodes: ConstellationNode[]; edges: ConstellationEdge[] } {
  const r = rng(seed);
  const centres: [number, number, number][] = [[-0.6, 0.35, -0.25], [0.55, 0.45, 0.15], [0.25, -0.5, 0.55], [-0.35, -0.45, -0.55]];
  const names = ["ALPHA", "BRAVO", "CETUS", "DORADO"];
  const nodes: ConstellationNode[] = [];
  for (let i = 0; i < n; i++) {
    const c = centres[i % centres.length];
    const hub = i < centres.length;
    const s = hub ? 0 : 0.4;
    nodes.push({
      id: `n${i}`,
      label: hub ? names[i] : `N-${String(i).padStart(2, "0")}`,
      position: [c[0] + (r() - 0.5) * s * 2, c[1] + (r() - 0.5) * s * 2, c[2] + (r() - 0.5) * s * 2],
      weight: hub ? 1 : 0.15 + r() * 0.55,
    });
  }
  const edges: ConstellationEdge[] = [];
  for (let i = centres.length; i < n; i++) {
    edges.push([`n${i % centres.length}`, `n${i}`, 0.6]);
    if (r() < 0.45) edges.push([`n${i}`, `n${centres.length + Math.floor(r() * (n - centres.length))}`, 0.3]);
  }
  for (let a = 0; a < centres.length; a++) edges.push([`n${a}`, `n${(a + 1) % centres.length}`, 1]);
  return { nodes, edges };
}

const DEMO = demoConstellation();

export function NodeConstellation({ nodes = DEMO.nodes, edges = DEMO.edges, labelTop = 6, focus = "n1", pulses = true, autoRotate = 0.08, ...view }: NodeConstellationProps) {
  const scene = React.useMemo<SpatialScene>(() => {
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pos = new Map<string, [number, number, number]>();
    nodes.forEach((nd, i) => {
      if (nd.position) pos.set(nd.id, nd.position);
      else {
        const y = 1 - (2 * (i + 0.5)) / nodes.length;
        const rr = Math.sqrt(1 - y * y) * 0.85;
        pos.set(nd.id, [Math.cos(golden * i) * rr, y * 0.85, Math.sin(golden * i) * rr]);
      }
    });
    const valid = edges.filter(([a, b]) => pos.has(a) && pos.has(b));
    const strong: number[] = [];
    const weak: number[] = [];
    const hot: number[] = [];
    for (const [a, b, w = 0.5] of valid) {
      const target = a === focus || b === focus ? hot : w >= 0.6 ? strong : weak;
      target.push(...pos.get(a)!, ...pos.get(b)!);
    }
    const nodePos = new Float32Array(nodes.flatMap((nd) => pos.get(nd.id)!));
    const sorted = [...nodes].sort((p, q) => (q.weight ?? 0) - (p.weight ?? 0));
    const top = new Set(sorted.slice(0, labelTop).map((nd) => nd.id));
    const tones = new Uint8Array(nodes.map((nd) => (nd.id === focus ? TONE.accent : top.has(nd.id) ? TONE.ink : TONE.ink2)));
    const hubPos = new Float32Array(nodes.filter((nd) => top.has(nd.id)).flatMap((nd) => pos.get(nd.id)!));
    const labels: SpatialLabel[] = nodes
      .filter((nd) => top.has(nd.id))
      .map((nd) => {
        const p = pos.get(nd.id)!;
        // Push labels away from the centre so clusters don't overprint.
        return { p, text: nd.label ?? nd.id, tone: nd.id === focus ? TONE.accent : TONE.ink, offset: [p[0] < 0 ? -14 : 14, p[1] > 0 ? -12 : 12] as [number, number] };
      });
    const pk = new Float32Array(valid.length * 3);
    const place = (t: number) => {
      valid.forEach(([a, b], i) => {
        const p = pos.get(a)!;
        const q = pos.get(b)!;
        const u = ((t / 1600 + i * 0.173) % 1 + 1) % 1;
        pk.set([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u], i * 3);
      });
    };
    place(0);
    return {
      layers: [
        boxLayer([1, 1, 1], true, TONE.ink3),
        { kind: "lines", positions: new Float32Array(weak), tone: TONE.ink4, width: 0.55 },
        { kind: "lines", positions: new Float32Array(strong), tone: TONE.ink3, width: 0.75 },
        { kind: "lines", positions: new Float32Array(hot), tone: TONE.accent2, width: 0.9 },
        ...(pulses ? [{ kind: "points" as const, positions: pk, tone: TONE.ink, size: 1.3, exempt: true }] : []),
        { kind: "points", positions: nodePos, tones, size: 2.6, exempt: true },
        { kind: "points", positions: hubPos, tone: TONE.ink, size: 4.6, exempt: true, alpha: 0.35 },
        { kind: "labels", items: labels },
      ],
      update: pulses ? (t) => place(t) : undefined,
      staticTime: 500,
    };
  }, [nodes, edges, labelTop, focus, pulses]);
  return <SpatialView scene={scene} autoRotate={autoRotate} {...view} />;
}
