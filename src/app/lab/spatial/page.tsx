"use client";

import * as React from "react";
import {
  ContourSurface,
  DataFlowParticles,
  DepthScan,
  NodeConstellation,
  ParticleField,
  ParticleSphere,
  ParticleSurface,
  PointCloud,
  SignalPropagation,
  SpatialGrid,
  TerrainMesh,
  VectorField,
  VolumetricSlice,
  WireframeMesh,
} from "@/components/harvex/spatial";
import { TacticalPointCloud } from "@/components/obsidian/tactical-point-cloud";

/** External data demo: a sampled trefoil as [x, y, z] tuples. */
const trefoil: [number, number, number][] = Array.from({ length: 2400 }, (_, i) => {
  const t = (i / 2400) * Math.PI * 2;
  const j = (i * 7919) % 2400;
  const a = (j / 2400) * Math.PI * 2;
  const cx = Math.sin(t) + 2 * Math.sin(2 * t);
  const cy = Math.cos(t) - 2 * Math.cos(2 * t);
  const cz = -Math.sin(3 * t);
  return [cx + 0.25 * Math.cos(a), cy + 0.25 * Math.sin(a), cz + 0.25 * Math.cos(a + t)];
});

function Cell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-[#545E6C]">
        <span className="h-px w-4 bg-[#545E6C]" />
        {title}
      </div>
      {children}
    </div>
  );
}

export default function SpatialLab() {
  const [still, setStill] = React.useState(false);
  React.useEffect(() => setStill(window.location.search.includes("still")), []);
  const p = { height: 280, hud: true as const, animate: !still };
  return (
    <div className="obs-stage min-h-screen p-6">
      <div className="grid grid-cols-4 gap-x-6 gap-y-8">
        <Cell title="PointCloud · external">
          <PointCloud {...p} points={trefoil} colorBy="radius" grid={{ y: -1, ticks: false }} />
        </Cell>
        <Cell title="PointCloud · knot">
          <PointCloud {...p} shape="knot" projection="orthographic" />
        </Cell>
        <Cell title="ParticleField">
          <ParticleField {...p} />
        </Cell>
        <Cell title="ParticleSphere">
          <ParticleSphere {...p} />
        </Cell>
        <Cell title="ParticleSurface">
          <ParticleSurface {...p} />
        </Cell>
        <Cell title="WireframeMesh · heightfield">
          <WireframeMesh {...p} />
        </Cell>
        <Cell title="WireframeMesh · torus">
          <WireframeMesh {...p} surface="torus" resolution={24} />
        </Cell>
        <Cell title="VectorField">
          <VectorField {...p} />
        </Cell>
        <Cell title="ContourSurface">
          <ContourSurface {...p} />
        </Cell>
        <Cell title="TerrainMesh">
          <TerrainMesh {...p} />
        </Cell>
        <Cell title="SpatialGrid">
          <SpatialGrid {...p} domain={[0, 50]} unit=" m" />
        </Cell>
        <Cell title="NodeConstellation">
          <NodeConstellation {...p} />
        </Cell>
        <Cell title="SignalPropagation">
          <SignalPropagation {...p} />
        </Cell>
        <Cell title="DataFlowParticles">
          <DataFlowParticles {...p} />
        </Cell>
        <Cell title="DepthScan">
          <DepthScan {...p} />
        </Cell>
        <Cell title="VolumetricSlice">
          <VolumetricSlice {...p} />
        </Cell>
        <Cell title="TacticalPointCloud · external + ortho">
          <TacticalPointCloud points={trefoil} projection="orthographic" animation="none" height={240} />
        </Cell>
        <Cell title="TacticalPointCloud · default">
          <TacticalPointCloud height={240} />
        </Cell>
      </div>
    </div>
  );
}
