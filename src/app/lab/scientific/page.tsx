"use client";

import * as React from "react";
import {
  AnalogSignalMeter,
  ContourPlot,
  CorrelationMatrix,
  DeltaComparison,
  DotMatrixHeatmap,
  MultiChannelWaveform,
  MultiLayerTimeline,
  Oscilloscope,
  PolarRose,
  ScatterPlot,
  SegmentedHistogram,
  SpectrumAnalyzer,
  Spectrogram,
  VectorFieldPlot,
  WaterfallSpectrum,
  sampleVectorField,
} from "@/components/harvex/scientific";
import * as S from "@/lib/graphics-samples";

const sweep = S.analyzerSweep();
const sg = S.spectrogram(64, 128);
const fld = S.field(64, 44, 4);
const corr = S.correlationSample();
const vf = sampleVectorField((x, y) => {
  // Two counter-rotating vortices plus a uniform drift.
  const v1 = [-(y - 0.2), x + 0.45];
  const d1 = (x + 0.45) ** 2 + (y - 0.2) ** 2 + 0.08;
  const v2 = [y + 0.25, -(x - 0.5)];
  const d2 = (x - 0.5) ** 2 + (y + 0.25) ** 2 + 0.1;
  return [v1[0] / d1 + v2[0] / d2 + 0.6, v1[1] / d1 + v2[1] / d2];
}, 21, 15, [-1.4, 1.4], [-1, 1]);
const heat = Array.from({ length: 7 }, (_, i) => Array.from({ length: 24 }, (_, j) => Math.round(4 + 10 * Math.exp(-((j - 14) ** 2) / 18) * (i < 5 ? 1 : 0.4) + 3 * Math.sin(i + j / 3) + (i * 7 + j * 3) % 5)));

export default function ScientificLab() {
  const [mono, setMono] = React.useState(false);
  React.useEffect(() => setMono(window.location.search.includes("mono")), []);
  const p = { animate: false, monochrome: mono, fluid: true };
  return (
    <div className="obs-stage min-h-screen p-6">
      <div className="grid grid-cols-3 gap-x-8 gap-y-6">
        <MultiChannelWaveform {...p} cursor={0.62} sampleRate={2000} channels={[
          { label: "ACCEL X", values: S.waveform(240, 1, [[6, 1, 0], [19, 0.3, 1]], 0.08), unit: "g" },
          { label: "ACCEL Y", values: S.waveform(240, 2, [[4, 0.7, 1], [13, 0.4, 0]], 0.06), unit: "g" },
          { label: "STRAIN", values: S.waveform(240, 3, [[2, 120, 0]], 12), unit: "µε" },
          { label: "PHASE I", values: S.waveform(240, 4, [[10, 4.2, 0.4]], 0.3), unit: "A" },
        ]} />
        <Oscilloscope {...p} timePerDiv={0.0005} triggerLevel={0.4} triggerPosition={0.3} traces={[
          { label: "CH1", values: S.waveform(400, 5, [[5, 1.6, 0], [15, 0.35, 0]], 0.05), voltsPerDiv: 1, offset: 1.5 },
          { label: "CH2", values: S.waveform(400, 6, [[5, 0.8, 1.2]], 0.12).map((v) => (v > 0 ? 1.2 : -1.2)), voltsPerDiv: 1, offset: -2 },
        ]} />
        <SpectrumAnalyzer {...p} freq={sweep.freq} db={sweep.db} peakHold={sweep.peak} limit={-24} markers={[{ freq: 1000 }, { freq: 2000 }, { freq: 3000 }]} />
        <WaterfallSpectrum {...p} frames={S.waterfallFrames()} />
        <Spectrogram {...p} data={sg} rows={64} cols={128} domain={[0, 1]} unit="REL" markers={[{ freq: 6700, label: "F1" }, { freq: 17300, label: "BURST" }]} />
        <DotMatrixHeatmap {...p} rows={["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]} columns={Array.from({ length: 24 }, (_, i) => (i % 3 === 0 ? String(i).padStart(2, "0") : ""))} values={heat} threshold={14} unit=" ev" label="EVENT DENSITY · HOUR × DAY" />
        <SegmentedHistogram {...p} samples={S.latencySamples(600)} domain={[0, 110]} unit="ms" thresholds={[{ value: 80, label: "SLO" }]} />
        <AnalogSignalMeter {...p} value={-2.4} peak={1.2} />
        <PolarRose {...p} classes={S.roseSample()} />
        <VectorFieldPlot {...p} field={vf} xDomain={[-1.4, 1.4]} yDomain={[-1, 1]} seeds={[[-1.35, 0.7], [-1.35, 0.1], [-1.35, -0.5], [-1.35, -0.85]]} />
        <ContourPlot {...p} data={fld} cols={64} rows={44} levels={14} xDomain={[0, 6.4]} yDomain={[0, 4.4]} unit="" label="POTENTIAL · ISOLINES" />
        <ScatterPlot {...p} points={S.scatterSample()} xLabel="REFERENCE · kPa" yLabel="SENSOR · kPa" label="SENSOR CALIBRATION" />
        <CorrelationMatrix {...p} labels={corr.labels} matrix={corr.matrix} />
        <DeltaComparison {...p} unit="ms" increaseIs="bad" label="LATENCY Δ · RELEASE 4.2 → 4.3" beforeLabel="v4.2" afterLabel="v4.3" items={[
          { label: "AUTH", before: 42, after: 38 }, { label: "SEARCH", before: 88, after: 97 }, { label: "INGEST", before: 64, after: 51 },
          { label: "EXPORT", before: 120, after: 126 }, { label: "RENDER", before: 31, after: 29 }, { label: "SYNC", before: 75, after: 58 },
        ]} />
        <MultiLayerTimeline {...p} domain={[0, 24]} cursor={14.6} tracks={[
          { label: "ORBIT", spans: [{ start: 0, end: 5.5, label: "PASS A" }, { start: 7, end: 12, label: "PASS B" }, { start: 13.5, end: 19, label: "PASS C" }, { start: 20, end: 24, state: "planned", label: "PASS D" }] },
          { label: "DOWNLINK", spans: [{ start: 2, end: 3.6 }, { start: 8.5, end: 10.2 }, { start: 15, end: 16.4, state: "planned" }], events: [{ t: 9.1, label: "AOS", kind: "milestone" }] },
          { label: "PAYLOAD", spans: [{ start: 4, end: 9, state: "maintenance", label: "CALIBRATION" }, { start: 11, end: 18, label: "IMAGING" }], events: [{ t: 12.8, label: "FAULT 0x2E", kind: "alert" }] },
          { label: "THERMAL", series: S.series(80, 7, 20, 6) },
          { label: "POWER", series: S.series(80, 8, 60, 12), events: [{ t: 6.2, label: "ECLIPSE" }, { t: 18.4, label: "SUN" }] },
        ]} />
      </div>
    </div>
  );
}
