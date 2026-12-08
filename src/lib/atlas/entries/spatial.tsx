import { SpatialView } from "@/components/harvex/spatial/spatial-view";
import { ParticleMorph } from "@/components/harvex/spatial/particle-morph";
import { buildShape, type ProceduralShape } from "@/components/harvex/spatial/builders";
import type { SpatialScene } from "@/components/harvex/spatial/engine";
import * as React from "react";
import { PointCloud } from "@/components/harvex/spatial/point-cloud";
import { ContourSurface, SpatialGrid, TerrainMesh, VectorField, WireframeMesh } from "@/components/harvex/spatial/meshes";
import { DataFlowParticles, ParticleField, ParticleSphere, ParticleSurface, SignalPropagation } from "@/components/harvex/spatial/particles";
import { NodeConstellation } from "@/components/harvex/spatial/networks";
import { DepthScan, VolumetricSlice } from "@/components/harvex/spatial/scans";
import type { AtlasCommon, AtlasEntry, ParamValues } from "../types";

const n = (p: ParamValues, k: string) => Number(p[k]);
const b = (p: ParamValues, k: string) => Boolean(p[k]);
const s = (p: ParamValues, k: string) => String(p[k]);

/**
 * Spatial views are fluid-width canvases: give them a box of the requested
 * size, a 4:3 height, and a lighter point budget for contact-sheet tiles.
 */
function Box({ c, children }: { c: AtlasCommon; children: (v: ViewProps) => React.ReactNode }) {
  const small = c.size < 300;
  return (
    <div style={{ width: c.size, maxWidth: "100%" }}>
      {children({
        height: Math.round(c.size * 0.75),
        accent: c.accent,
        monochrome: c.monochrome,
        animate: c.animate,
        hud: !small,
        interactive: !small,
        ...(small ? { maxPoints: 2400 } : {}),
      })}
    </div>
  );
}

interface ViewProps {
  height: number;
  accent?: string;
  monochrome: boolean;
  animate: boolean;
  hud: boolean;
  interactive: boolean;
  maxPoints?: number;
}

const code = (file: string, name: string, jsx: string) => `import { ${name} } from "@/components/harvex/spatial/${file}";

export function Example() {
  return (
${jsx}
  );
}`;

/** External-data demo: trefoil tube as [x, y, z] tuples. */
const trefoil: [number, number, number][] = Array.from({ length: 2400 }, (_, i) => {
  const t = (i / 2400) * Math.PI * 2;
  const a = (((i * 7919) % 2400) / 2400) * Math.PI * 2;
  return [
    Math.sin(t) + 2 * Math.sin(2 * t) + 0.25 * Math.cos(a),
    Math.cos(t) - 2 * Math.cos(2 * t) + 0.25 * Math.sin(a),
    -Math.sin(3 * t) + 0.25 * Math.cos(a + t),
  ];
});

const SIZE = 460;

const sampleScene: SpatialScene = { layers: [{ kind: "points", positions: buildShape("torus", 1800), tone: 4 }] };

export const spatialEntries: AtlasEntry[] = [
  {
    slug: "particle-morph", name: "ParticleMorph", category: "particles", registry: "graphics-spatial-particle-morph", size: SIZE,
    summary: { tr: "Sabit parçacık kimlikleriyle iki 3B geometri arasında kontrollü dönüşüm.", en: "Controlled morphing between 3D geometries with stable particle identities." },
    params: [{key:"target",label:"Target",type:"select",options:["torus","helix","knot","terrain"],default:"torus"},{key:"duration",label:"Duration (s)",type:"number",min:0.5,max:8,step:0.5,default:3},{key:"manual",label:"Manual blend",type:"boolean",default:false},{key:"progress",label:"Blend",type:"number",min:0,max:100,default:60}],
    render: (p,c)=><Box c={c}>{v=><ParticleMorph {...v} to={s(p,"target") as ProceduralShape} duration={n(p,"duration")} progress={b(p,"manual")?n(p,"progress")/100:undefined} count={c.size<300?1800:4800}/>}</Box>,
    code: (p)=>code("particle-morph","ParticleMorph",'    <ParticleMorph from="sphere" to="'+s(p,"target")+'" duration={'+n(p,"duration")+'} height={360} />'),
  },
  {
    slug: "spatial-view", name: "SpatialView", category: "spatial", registry: "graphics-spatial-spatial-view", size: SIZE,
    summary: { tr: "Nokta, çizgi ve etiket katmanları için ortak etkileşimli 3B görünüm.", en: "Shared interactive 3D viewport for point, line and label layers." },
    render: (_p, c) => <Box c={c}>{(v) => <SpatialView {...v} scene={sampleScene} />}</Box>,
    code: () => `import { SpatialView } from "@/components/harvex/spatial/spatial-view";

const scene = { layers: [{ kind: "points" as const, positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]) }] };

export function Example() {
  return <SpatialView scene={scene} height={360} />;
}`,
  },
  /* ------------------------------ spatial ------------------------------ */
  {
    slug: "point-cloud", name: "PointCloud", category: "spatial", registry: "graphics-spatial-point-cloud", size: SIZE,
    summary: { tr: "Dış veri ([x,y,z] veya Float32Array) ya da prosedürel şekiller; yükseklik/yarıçap renklendirme.", en: "External data ([x,y,z] or Float32Array) or procedural shapes, coloured by height / radius." },
    params: [
      { key: "source", label: "Source", type: "select", options: ["external", "knot", "sphere", "torus", "terrain", "helix", "galaxy", "scan"], default: "external" },
      { key: "projection", label: "Projection", type: "select", options: ["perspective", "orthographic"], default: "perspective" },
      { key: "colorBy", label: "Colour by", type: "select", options: ["radius", "height", "none"], default: "radius" },
      { key: "pointSize", label: "Point size", type: "number", min: 0.6, max: 3, step: 0.1, default: 1.4 },
    ],
    render: (p, c) => (
      <Box c={c}>
        {(v) =>
          s(p, "source") === "external" ? (
            <PointCloud {...v} points={trefoil} projection={s(p, "projection") as "perspective"} colorBy={s(p, "colorBy") as "radius"} pointSize={n(p, "pointSize")} />
          ) : (
            <PointCloud {...v} shape={s(p, "source") as "knot"} projection={s(p, "projection") as "perspective"} colorBy={s(p, "colorBy") as "radius"} pointSize={n(p, "pointSize")} />
          )
        }
      </Box>
    ),
    code: (p) =>
      code(
        "point-cloud",
        "PointCloud",
        s(p, "source") === "external"
          ? `    <PointCloud\n      points={scan /* Float32Array xyz or [x, y, z][] */}\n      projection="${p.projection}"\n      colorBy="${p.colorBy}"\n      pointSize={${p.pointSize}}\n      height={360}\n    />`
          : `    <PointCloud shape="${p.source}" projection="${p.projection}" colorBy="${p.colorBy}" pointSize={${p.pointSize}} height={360} />`
      ),
  },
  {
    slug: "wireframe-mesh", name: "WireframeMesh", category: "spatial", registry: "graphics-spatial-meshes", size: SIZE,
    summary: { tr: "Yükseklik alanı, küre veya torus tel kafes; ana çizgi vurgusu.", en: "Heightfield, sphere or torus wireframe with major-line emphasis." },
    params: [
      { key: "surface", label: "Surface", type: "select", options: ["heightfield", "sphere", "torus"], default: "heightfield" },
      { key: "resolution", label: "Resolution", type: "number", min: 8, max: 64, default: 32 },
      { key: "majorEvery", label: "Major every", type: "number", min: 2, max: 8, default: 4 },
    ],
    render: (p, c) => <Box c={c}>{(v) => <WireframeMesh {...v} surface={s(p, "surface") as "heightfield"} resolution={n(p, "resolution")} majorEvery={n(p, "majorEvery")} />}</Box>,
    code: (p) => code("meshes", "WireframeMesh", `    <WireframeMesh surface="${p.surface}" resolution={${p.resolution}} majorEvery={${p.majorEvery}} height={360} />`),
  },
  {
    slug: "contour-surface", name: "ContourSurface", category: "spatial", registry: "graphics-spatial-meshes", size: SIZE,
    summary: { tr: "3B yüzey üzerinde eş-değer çizgileri ve zemine izdüşümü.", en: "Isolines on a 3D surface, optionally projected onto the floor." },
    params: [
      { key: "levels", label: "Levels", type: "number", min: 4, max: 24, default: 10 },
      { key: "floor", label: "Floor projection", type: "boolean", default: true },
    ],
    render: (p, c) => <Box c={c}>{(v) => <ContourSurface {...v} levels={n(p, "levels")} floor={b(p, "floor")} />}</Box>,
    code: (p) => code("meshes", "ContourSurface", `    <ContourSurface heights={{ cols, rows, values }} levels={${p.levels}} floor={${p.floor}} height={360} />`),
  },
  {
    slug: "terrain-mesh", name: "TerrainMesh", category: "spatial", registry: "graphics-spatial-meshes", size: SIZE,
    summary: { tr: "Sırt vurgulu yükseklik alanı tel kafesi ve kot etiketleri.", en: "Heightfield wireframe with ridge emphasis and elevation labels." },
    params: [
      { key: "ridge", label: "Ridge", type: "number", min: 0, max: 0.6, step: 0.02, default: 0.2 },
      { key: "projection", label: "Projection", type: "select", options: ["perspective", "orthographic"], default: "perspective" },
    ],
    render: (p, c) => <Box c={c}>{(v) => <TerrainMesh {...v} ridge={n(p, "ridge")} projection={s(p, "projection") as "perspective"} elevation={[120, 2418]} unit="m" />}</Box>,
    code: (p) => code("meshes", "TerrainMesh", `    <TerrainMesh heights={dem /* { cols, rows, values } */} elevation={[120, 2418]} unit="m" ridge={${p.ridge}} projection="${p.projection}" height={360} />`),
  },
  {
    slug: "spatial-grid", name: "SpatialGrid", category: "spatial", registry: "graphics-spatial-meshes", size: SIZE,
    summary: { tr: "Zemin ızgarası, eksen gizmosu ve etiketli ölçek çentikleri.", en: "Floor grid, axis gizmo and labelled scale ticks." },
    params: [
      { key: "divisions", label: "Divisions", type: "number", min: 4, max: 20, default: 10 },
      { key: "extent", label: "Domain m", type: "number", min: 10, max: 200, step: 10, default: 50 },
    ],
    render: (p, c) => <Box c={c}>{(v) => <SpatialGrid {...v} divisions={n(p, "divisions")} domain={[0, n(p, "extent")]} unit=" m" />}</Box>,
    code: (p) => code("meshes", "SpatialGrid", `    <SpatialGrid divisions={${p.divisions}} domain={[0, ${p.extent}]} unit=" m" height={360} />`),
  },
  {
    slug: "node-constellation", name: "NodeConstellation", category: "spatial", registry: "graphics-spatial-networks", size: SIZE,
    summary: { tr: "3B düğüm/kenar grafiği, odak düğümü, sinyal darbeleri ve izdüşümlü etiketler.", en: "3D node/edge graph with a focus node, signal pulses and projected labels." },
    params: [
      { key: "labelTop", label: "Labels", type: "number", min: 0, max: 16, default: 6 },
      { key: "pulses", label: "Pulses", type: "boolean", default: true },
    ],
    render: (p, c) => <Box c={c}>{(v) => <NodeConstellation {...v} labelTop={n(p, "labelTop")} pulses={b(p, "pulses")} />}</Box>,
    code: (p) => code("networks", "NodeConstellation", `    <NodeConstellation nodes={nodes /* { id, x, y, z, label?, weight? } */} edges={edges} focus="n1" labelTop={${p.labelTop}} pulses={${p.pulses}} height={360} />`),
  },
  {
    slug: "depth-scan", name: "DepthScan", category: "spatial", registry: "graphics-spatial-scans", size: SIZE,
    summary: { tr: "Derinlik bantlarıyla renklenen nokta bulutu ve tarama düzlemi.", en: "Point cloud banded by depth with a scan plane." },
    params: [
      { key: "bands", label: "Bands", type: "number", min: 2, max: 16, default: 8 },
      { key: "scan", label: "Scan plane", type: "number", min: 0, max: 1, step: 0.01, default: 0.64 },
      { key: "range", label: "Range m", type: "number", min: 2, max: 40, default: 12 },
    ],
    render: (p, c) => <Box c={c}>{(v) => <DepthScan {...v} bands={n(p, "bands")} scan={n(p, "scan")} range={n(p, "range")} />}</Box>,
    code: (p) => code("scans", "DepthScan", `    <DepthScan points={lidarFrame} bands={${p.bands}} scan={${p.scan}} range={${p.range}} height={360} />`),
  },
  {
    slug: "volumetric-slice", name: "VolumetricSlice", category: "spatial", registry: "graphics-spatial-scans", size: SIZE,
    summary: { tr: "Skaler hacim katmanları ve konumu ayarlanabilir vurgulu kesit düzlemi.", en: "Scalar volume as stacked slices with a movable highlighted plane." },
    params: [
      { key: "slices", label: "Slices", type: "number", min: 4, max: 24, default: 12 },
      { key: "slice", label: "Slice", type: "number", min: 0, max: 1, step: 0.01, default: 0.55 },
      { key: "threshold", label: "Threshold", type: "number", min: 0, max: 0.6, step: 0.02, default: 0.1 },
    ],
    render: (p, c) => (
      <Box c={c}>
        {(v) => <VolumetricSlice key={`${p.slice}`} {...v} slices={n(p, "slices")} slice={n(p, "slice")} threshold={n(p, "threshold")} />}
      </Box>
    ),
    code: (p) => code("scans", "VolumetricSlice", `    <VolumetricSlice volume={(x, y, z) => density(x, y, z)} slices={${p.slices}} slice={${p.slice}} threshold={${p.threshold}} controls height={360} />`),
  },
  {
    slug: "particle-surface", name: "ParticleSurface", category: "spatial", registry: "graphics-spatial-particles", size: SIZE,
    summary: { tr: "z = f(x, y) ya da ızgara verisinden örneklenmiş nokta yüzeyi.", en: "Point surface sampled from z = f(x, y) or grid data." },
    params: [
      { key: "resolution", label: "Resolution", type: "number", min: 24, max: 120, default: 72 },
      { key: "wave", label: "Wave", type: "boolean", default: false },
      { key: "grid", label: "Grid", type: "boolean", default: true },
    ],
    render: (p, c) => <Box c={c}>{(v) => <ParticleSurface {...v} resolution={n(p, "resolution")} wave={b(p, "wave")} grid={b(p, "grid")} />}</Box>,
    code: (p) => code("particles", "ParticleSurface", `    <ParticleSurface fn={(x, z) => Math.sin(x * 3) * Math.cos(z * 2) * 0.2} resolution={${p.resolution}} wave={${p.wave}} grid={${p.grid}} height={360} />`),
  },

  /* ----------------------------- particles ----------------------------- */
  {
    slug: "particle-field", name: "ParticleField", category: "particles", registry: "graphics-spatial-particles", size: SIZE,
    summary: { tr: "Sınırlı, ıraksamasız akış alanında kısa izli partiküller.", en: "Particles with short trails in a bounded, divergence-free flow." },
    params: [
      { key: "count", label: "Count", type: "number", min: 60, max: 1200, step: 20, default: 360 },
      { key: "trail", label: "Trail", type: "number", min: 4, max: 96, default: 48 },
      { key: "speed", label: "Speed", type: "number", min: 0.2, max: 3, step: 0.1, default: 1 },
    ],
    render: (p, c) => <Box c={c}>{(v) => <ParticleField {...v} count={n(p, "count")} trail={n(p, "trail")} speed={n(p, "speed")} />}</Box>,
    code: (p) => code("particles", "ParticleField", `    <ParticleField count={${p.count}} trail={${p.trail}} speed={${p.speed}} height={360} />`),
  },
  {
    slug: "particle-sphere", name: "ParticleSphere", category: "particles", registry: "graphics-spatial-particles", size: SIZE,
    summary: { tr: "Fibonacci küresi; veriyle radyal kayma ve enlem bantları.", en: "Fibonacci sphere with data-driven radial displacement and latitude bands." },
    params: [
      { key: "amplitude", label: "Amplitude", type: "number", min: 0, max: 0.4, step: 0.01, default: 0.12 },
      { key: "bandEvery", label: "Band every °", type: "number", min: 10, max: 60, step: 5, default: 30 },
      { key: "breathe", label: "Breathe", type: "boolean", default: true },
    ],
    render: (p, c) => <Box c={c}>{(v) => <ParticleSphere {...v} amplitude={n(p, "amplitude")} bandEvery={n(p, "bandEvery")} breathe={b(p, "breathe")} />}</Box>,
    code: (p) => code("particles", "ParticleSphere", `    <ParticleSphere data={(lat, lon) => coverage(lat, lon)} amplitude={${p.amplitude}} bandEvery={${p.bandEvery}} breathe={${p.breathe}} height={360} />`),
  },
  {
    slug: "vector-field-3d", name: "VectorField", category: "particles", registry: "graphics-spatial-meshes", size: SIZE,
    summary: { tr: "3B kafes oklar; en güçlü vektörler vurgu renginde.", en: "3D lattice arrows; strongest vectors in the accent." },
    params: [
      { key: "lattice", label: "Lattice", type: "number", min: 3, max: 11, default: 7 },
      { key: "scale", label: "Scale", type: "number", min: 0.05, max: 0.4, step: 0.01, default: 0.16 },
      { key: "evolve", label: "Evolve", type: "boolean", default: true },
    ],
    render: (p, c) => <Box c={c}>{(v) => <VectorField {...v} lattice={n(p, "lattice")} scale={n(p, "scale")} evolve={b(p, "evolve")} />}</Box>,
    code: (p) => code("meshes", "VectorField", `    <VectorField field={(x, y, z, t) => [-z, 0.2 * Math.sin(t), x]} lattice={${p.lattice}} scale={${p.scale}} evolve={${p.evolve}} height={360} />`),
  },
  {
    slug: "signal-propagation", name: "SignalPropagation", category: "particles", registry: "graphics-spatial-particles", size: SIZE,
    summary: { tr: "Yayıcılardan nokta kafesine yayılan dalga cepheleri.", en: "Wavefronts expanding from emitters across a point lattice." },
    params: [
      { key: "speed", label: "Speed", type: "number", min: 0.1, max: 1.5, step: 0.05, default: 0.55 },
      { key: "wavelength", label: "Wavelength", type: "number", min: 0.08, max: 0.5, step: 0.01, default: 0.22 },
      { key: "resolution", label: "Resolution", type: "number", min: 30, max: 100, default: 66 },
    ],
    render: (p, c) => <Box c={c}>{(v) => <SignalPropagation {...v} speed={n(p, "speed")} wavelength={n(p, "wavelength")} resolution={n(p, "resolution")} />}</Box>,
    code: (p) => code("particles", "SignalPropagation", `    <SignalPropagation emitters={[{ x: -0.4, z: 0.2 }, { x: 0.5, z: -0.3 }]} speed={${p.speed}} wavelength={${p.wavelength}} resolution={${p.resolution}} height={360} />`),
  },
  {
    slug: "data-flow-particles", name: "DataFlowParticles", category: "particles", registry: "graphics-spatial-particles", size: SIZE,
    summary: { tr: "Düğümler arası eğrilerde, bağlantı hızına göre akan partiküller.", en: "Particles travelling curved links between nodes at per-link rates." },
    params: [{ key: "transit", label: "Transit s", type: "number", min: 0.6, max: 6, step: 0.1, default: 2.4 }],
    render: (p, c) => <Box c={c}>{(v) => <DataFlowParticles {...v} transit={n(p, "transit")} />}</Box>,
    code: (p) => code("particles", "DataFlowParticles", `    <DataFlowParticles nodes={nodes} links={[{ from: "core", to: "edge-1", rate: 1.4 }]} transit={${p.transit}} height={360} />`),
  },
];
