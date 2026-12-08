"use client";

import * as React from "react";
import { PrecisionAngularScale } from "@/components/harvex/instruments/precision-angular-scale";
import { PolarChannelMonitor } from "@/components/harvex/instruments/polar-channel-monitor";
import { CapacityIndicator } from "@/components/harvex/instruments/capacity-indicator";
import { DiagnosticRings } from "@/components/harvex/instruments/diagnostic-rings";
import { SystemHealth } from "@/components/harvex/instruments/system-health";
import { CircularSpectrum } from "@/components/harvex/instruments/circular-spectrum";
import { RadialDistribution } from "@/components/harvex/instruments/radial-distribution";
import { ComparativeGauge } from "@/components/harvex/instruments/comparative-gauge";
import { RotationalPosition } from "@/components/harvex/instruments/rotational-position";
import { CalibrationInstrument } from "@/components/harvex/instruments/calibration-instrument";
import { OrbitalDataView } from "@/components/harvex/instruments/orbital-data-view";
import { PolarDistributionMap } from "@/components/harvex/instruments/polar-distribution-map";
import * as S from "@/lib/graphics-samples";
import { RadialReticle } from "@/components/obsidian/radial-reticle";
import { Graphic } from "@/components/harvex/core/graphic";
import { TechSymbol } from "@/components/harvex/symbols/symbols";
import { SYMBOLS } from "@/components/harvex/symbols/glyphs";

function SymbolSheet() {
  const names = Object.keys(SYMBOLS).filter((_, i) => i % 2 === 0).slice(0, 25);
  return (
    <Graphic width={250} height={250} fluid>
      {names.map((n, i) => (
        <TechSymbol key={n} name={n} x={25 + (i % 5) * 50} y={25 + Math.floor(i / 5) * 50} size={22} tone={i === 6 ? "accent" : "ink-2"} />
      ))}
    </Graphic>
  );
}
import { ContourPlot, CorrelationMatrix, DeltaComparison, MultiLayerTimeline, Oscilloscope, SpectrumAnalyzer, Spectrogram, AnalogSignalMeter, PolarRose } from "@/components/harvex/scientific";
import { TerrainMesh, ParticleSphere, NodeConstellation, ParticleField, DepthScan, WireframeMesh } from "@/components/harvex/spatial";
import { WireframeGlobe, DotMatrixGlobe, GeographicGlobe, SAMPLE_SITES } from "@/components/harvex/geo/globes";
import { OrthographicMap, FlatWorldMap, LatitudeLongitudeGrid, LandLayer, BorderLayer, GeographicConnection, GeographicMarker, GeographicCoverage } from "@/components/harvex/geo/geo-map";
import { ElevationContour } from "@/components/harvex/geo/elevation-contour";

const spec = S.spectrum();
const latency = S.latencySamples();
const contacts = S.contacts();

/** One cell of the contact sheet: graphic on open canvas, index line underneath. */
function Cell({ index, name, wide, children }: { index: number; name: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <figure className={wide ? "sm:col-span-2" : undefined}>
      <div className="flex items-center justify-center py-3">{children}</div>
      <figcaption className="flex items-center gap-2 border-t border-[var(--obs-ink)]/10 pt-2 font-mono text-[11px] tracking-[0.04em] text-[var(--obs-text-muted)]">
        <span className="text-[var(--obs-text-dim)]">{String(index).padStart(2, "0")}</span>
        <span>{name}</span>
      </figcaption>
    </figure>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-[var(--obs-text)]">
        <span className="h-px w-6 bg-[var(--obs-ink)]/30" />
        {title}
      </div>
      {children}
    </div>
  );
}

let scienceCache: ReturnType<typeof makeScience> | null = null;
function makeScience() {
  return { sweep: S.analyzerSweep(), sg: S.spectrogram(64, 128), fld: S.field(64, 44, 4), corr: S.correlationSample(), rose: S.roseSample() };
}

function ScienceGrid() {
  const d = (scienceCache ??= makeScience());
  const p = { fluid: true } as const;
  const cells: { name: string; wide?: boolean; el: React.ReactNode }[] = [
    { name: "Spectrogram", wide: true, el: <Spectrogram {...p} data={d.sg} rows={64} cols={128} domain={[0, 1]} unit="REL" markers={[{ freq: 6700, label: "F1" }, { freq: 17300, label: "BURST" }]} /> },
    { name: "SpectrumAnalyzer", wide: true, el: <SpectrumAnalyzer {...p} freq={d.sweep.freq} db={d.sweep.db} peakHold={d.sweep.peak} limit={-24} markers={[{ freq: 1000 }, { freq: 2000 }]} /> },
    {
      name: "Oscilloscope",
      el: (
        <Oscilloscope {...p} timePerDiv={0.0005} triggerLevel={0.4} triggerPosition={0.3} traces={[
          { label: "CH1", values: S.waveform(400, 5, [[5, 1.6, 0], [15, 0.35, 0]], 0.05), voltsPerDiv: 1, offset: 1.5 },
          { label: "CH2", values: S.waveform(400, 6, [[5, 0.8, 1.2]], 0.12).map((v) => (v > 0 ? 1.2 : -1.2)), voltsPerDiv: 1, offset: -2 },
        ]} />
      ),
    },
    { name: "ContourPlot", el: <ContourPlot {...p} data={d.fld} cols={64} rows={44} levels={14} xDomain={[0, 6.4]} yDomain={[0, 4.4]} label="POTENTIAL · ISOLINES" /> },
    { name: "CorrelationMatrix", el: <CorrelationMatrix {...p} labels={d.corr.labels} matrix={d.corr.matrix} /> },
    { name: "PolarRose", el: <PolarRose {...p} classes={d.rose} /> },
    { name: "AnalogSignalMeter", el: <AnalogSignalMeter {...p} value={-2.4} peak={1.2} /> },
    {
      name: "DeltaComparison",
      el: (
        <DeltaComparison {...p} unit="ms" increaseIs="bad" label="LATENCY Δ · 4.2 → 4.3" beforeLabel="v4.2" afterLabel="v4.3" items={[
          { label: "AUTH", before: 42, after: 38 }, { label: "SEARCH", before: 88, after: 97 }, { label: "INGEST", before: 64, after: 51 },
          { label: "EXPORT", before: 120, after: 126 }, { label: "SYNC", before: 75, after: 58 },
        ]} />
      ),
    },
    {
      name: "MultiLayerTimeline",
      wide: true,
      el: (
        <MultiLayerTimeline {...p} domain={[0, 24]} cursor={14.6} tracks={[
          { label: "ORBIT", spans: [{ start: 0, end: 5.5, label: "PASS A" }, { start: 7, end: 12, label: "PASS B" }, { start: 13.5, end: 19, label: "PASS C" }, { start: 20, end: 24, state: "planned", label: "PASS D" }] },
          { label: "PAYLOAD", spans: [{ start: 4, end: 9, state: "maintenance", label: "CALIBRATION" }, { start: 11, end: 18, label: "IMAGING" }], events: [{ t: 12.8, label: "FAULT 0x2E", kind: "alert" }] },
          { label: "THERMAL", series: S.series(80, 7, 20, 6) },
        ]} />
      ),
    },
  ];
  return (
    <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {cells.map((c, i) => (
        <Cell key={c.name} index={i + 15} name={c.name} wide={c.wide}>
          {c.el}
        </Cell>
      ))}
    </div>
  );
}

function SpatialGrid3() {
  const p = { height: 260, hud: true as const };
  const cells = [
    { name: "TerrainMesh", el: <TerrainMesh {...p} /> },
    { name: "ParticleSphere", el: <ParticleSphere {...p} /> },
    { name: "NodeConstellation", el: <NodeConstellation {...p} /> },
    { name: "ParticleField", el: <ParticleField {...p} /> },
    { name: "DepthScan", el: <DepthScan {...p} /> },
    { name: "WireframeMesh", el: <WireframeMesh {...p} /> },
  ];
  return (
    <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {cells.map((c, i) => (
        <Cell key={c.name} index={i + 24} name={c.name}>
          <div className="w-full">{c.el}</div>
        </Cell>
      ))}
    </div>
  );
}

const GEO_ROUTES = [
  { from: "ist", to: "lon" },
  { from: "ist", to: "sin", flow: true },
  { from: "lon", to: "nyc" },
  { from: "nyc", to: "sao" },
  { from: "sin", to: "syd" },
  { from: "ist", to: "nbo" },
  { from: "sin", to: "tyo" },
];

function GeoGrid() {
  const site = (id: string) => SAMPLE_SITES.find((s) => s.id === id)!;
  const p = { fluid: true } as const;
  const globes = [
    { name: "WireframeGlobe", el: <WireframeGlobe {...p} center={{ lat: 25, lon: 30 }} /> },
    { name: "DotMatrixGlobe", el: <DotMatrixGlobe {...p} center={{ lat: 15, lon: -60 }} /> },
    { name: "GeographicGlobe", el: <GeographicGlobe {...p} center={{ lat: 35, lon: 40 }} markers={SAMPLE_SITES} routes={GEO_ROUTES} /> },
    {
      name: "ElevationContour",
      el: (
        <OrthographicMap {...p} center={{ lat: 30, lon: 85 }}>
          <LandLayer variant="outline" tone="ink-4" />
          <ElevationContour levels={[500, 1000, 2000, 3000, 4000, 5000]} />
        </OrthographicMap>
      ),
    },
  ];
  return (
    <div className="space-y-10">
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {globes.map((c, i) => (
          <Cell key={c.name} index={i + 30} name={c.name}>
            <div className="w-full max-w-[300px]">{c.el}</div>
          </Cell>
        ))}
      </div>
      <Cell index={34} name="FlatWorldMap · Equal Earth · Natural Earth 110m">
        <div className="w-full max-w-[1100px]">
          <FlatWorldMap {...p} projection="equal-earth">
            <LatitudeLongitudeGrid step={30} labels />
            <LandLayer variant="fill" tone="ink-3" fill="ink-5" />
            <BorderLayer />
            {GEO_ROUTES.map((r, i) => (
              <GeographicConnection key={i} from={site(r.from)} to={site(r.to)} flow={r.flow} lift={0.15} />
            ))}
            {SAMPLE_SITES.map((s) => (
              <GeographicMarker key={s.id} {...s} />
            ))}
            <GeographicCoverage {...site("nbo")} radiusKm={1800} rings={1} />
          </FlatWorldMap>
        </div>
      </Cell>
    </div>
  );
}

/** Dense, frameless contact sheet of the composite instruments for the landing page. */
export function GraphicsShowcase() {
  const p = { fluid: true } as const;
  const cells: { name: string; wide?: boolean; el: React.ReactNode }[] = [
    { name: "PrecisionAngularScale", el: <PrecisionAngularScale {...p} heading={241.8} rate={1.4} targets={[{ bearing: 262, label: "R1" }, { bearing: 214, label: "R2" }]} /> },
    { name: "PolarChannelMonitor", el: <PolarChannelMonitor {...p} channels={S.channelsSample} /> },
    { name: "DiagnosticRings", el: <DiagnosticRings {...p} channels={S.diagnosticsSample} /> },
    { name: "SystemHealth", el: <SystemHealth {...p} score={87.4} subsystems={S.subsystemsSample} /> },
    { name: "CircularSpectrum", el: <CircularSpectrum {...p} bins={spec} peaks={spec.map((v) => v + 4)} secondary={spec.map((v, i) => v - 6 + (i % 5))} /> },
    { name: "RadialDistribution", el: <RadialDistribution {...p} samples={latency} domain={[0, 120]} /> },
    { name: "ComparativeGauge", el: <ComparativeGauge {...p} a={{ label: "BASELINE", value: 62.5 }} b={{ label: "CURRENT", value: 71.8 }} unit="kN" /> },
    { name: "RotationalPosition", el: <RotationalPosition {...p} angle={87.3} target={93.5} rpm={1482} /> },
    { name: "OrbitalDataView", wide: true, el: <OrbitalDataView {...p} bodies={S.orbitsSample} focus="s2" /> },
    { name: "CapacityIndicator", wide: true, el: <CapacityIndicator {...p} capacity={120} allocations={S.allocationsSample} /> },
    {
      name: "CalibrationInstrument",
      el: (
        <CalibrationInstrument
          {...p}
          axes={[
            { label: "X", value: 0.42, tolerance: 0.5, range: 1.5, unit: "mm" },
            { label: "Y", value: -0.31, tolerance: 0.5, range: 1.5, unit: "mm" },
            { label: "Z", value: 0.78, tolerance: 0.5, range: 1.5, unit: "mm" },
          ]}
        />
      ),
    },
    { name: "PolarDistributionMap", el: <PolarDistributionMap {...p} points={contacts} maxRange={48} /> },
    { name: "RadialReticle", el: <RadialReticle value={78} size={260} /> },
    { name: "TechSymbol", el: <SymbolSheet /> },
  ];
  return (
    <div className="space-y-16">
      <Group title="COMPOSITE INSTRUMENTS">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {cells.map((c, i) => (
            <Cell key={c.name} index={i + 1} name={c.name} wide={c.wide}>
              {c.el}
            </Cell>
          ))}
        </div>
      </Group>
      <Group title="SCIENTIFIC DIAGRAMS">
        <ScienceGrid />
      </Group>
      <Group title="SPATIAL · PARTICLES">
        <SpatialGrid3 />
      </Group>
      <Group title="GEOSPATIAL · NATURAL EARTH">
        <GeoGrid />
      </Group>
    </div>
  );
}
