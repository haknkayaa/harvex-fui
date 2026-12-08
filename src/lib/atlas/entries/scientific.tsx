import * as React from "react";
import {
  AnalogSignalMeter,
  MultiChannelWaveform,
  Oscilloscope,
  SpectrumAnalyzer,
  WaterfallSpectrum,
} from "@/components/harvex/scientific/signal";
import { DotMatrixHeatmap, Spectrogram } from "@/components/harvex/scientific/raster";
import { ContourPlot, VectorFieldPlot, sampleVectorField } from "@/components/harvex/scientific/fields";
import { CorrelationMatrix, DeltaComparison, PolarRose, ScatterPlot, SegmentedHistogram } from "@/components/harvex/scientific/distribution";
import { MultiLayerTimeline } from "@/components/harvex/scientific/timeline";
import * as S from "@/lib/graphics-samples";
import type { AtlasCommon, AtlasEntry, ParamValues } from "../types";

const n = (p: ParamValues, k: string) => Number(p[k]);
const b = (p: ParamValues, k: string) => Boolean(p[k]);
const s = (p: ParamValues, k: string) => String(p[k]);

const frame = (c: AtlasCommon) => ({ size: c.size, accent: c.accent, monochrome: c.monochrome, strokeScale: c.strokeScale, animate: c.animate });

const code = (file: string, name: string, jsx: string) => `import { ${name} } from "@/components/harvex/scientific/${file}";

export function Example() {
  return (
${jsx}
  );
}`;

/* Sample data built from non-client helpers (safe at module scope). */
const sweep = S.analyzerSweep();
const sg = S.spectrogram(64, 128);
const fld = S.field(64, 44, 4);
const corr = S.correlationSample();
const waterfall = S.waterfallFrames();
const scatter = S.scatterSample();
const rose = S.roseSample();
const latency = S.latencySamples(600);
const heat = Array.from({ length: 7 }, (_, i) =>
  Array.from({ length: 24 }, (_, j) => Math.round(4 + 10 * Math.exp(-((j - 14) ** 2) / 18) * (i < 5 ? 1 : 0.4) + 3 * Math.sin(i + j / 3) + ((i * 7 + j * 3) % 5)))
);
const waves = [
  { label: "ACCEL X", values: S.waveform(240, 1, [[6, 1, 0], [19, 0.3, 1]], 0.08), unit: "g" },
  { label: "ACCEL Y", values: S.waveform(240, 2, [[4, 0.7, 1], [13, 0.4, 0]], 0.06), unit: "g" },
  { label: "STRAIN", values: S.waveform(240, 3, [[2, 120, 0]], 12), unit: "µε" },
  { label: "PHASE I", values: S.waveform(240, 4, [[10, 4.2, 0.4]], 0.3), unit: "A" },
];
const scopeSq = S.waveform(400, 6, [[5, 0.8, 1.2]], 0.12).map((v) => (v > 0 ? 1.2 : -1.2));

/** sampleVectorField lives in a client module: build lazily on first render. */
let vfCache: ReturnType<typeof sampleVectorField> | null = null;
function vectorField() {
  if (!vfCache)
    vfCache = sampleVectorField(
      (x, y) => {
        const d1 = (x + 0.45) ** 2 + (y - 0.2) ** 2 + 0.08;
        const d2 = (x - 0.5) ** 2 + (y + 0.25) ** 2 + 0.1;
        return [-(y - 0.2) / d1 + (y + 0.25) / d2 + 0.6, (x + 0.45) / d1 - (x - 0.5) / d2];
      },
      21,
      15,
      [-1.4, 1.4],
      [-1, 1]
    );
  return vfCache;
}

const timelineTracks = [
  { label: "ORBIT", spans: [{ start: 0, end: 5.5, label: "PASS A" }, { start: 7, end: 12, label: "PASS B" }, { start: 13.5, end: 19, label: "PASS C" }, { start: 20, end: 24, state: "planned" as const, label: "PASS D" }] },
  { label: "DOWNLINK", spans: [{ start: 2, end: 3.6 }, { start: 8.5, end: 10.2 }, { start: 15, end: 16.4, state: "planned" as const }], events: [{ t: 9.1, label: "AOS", kind: "milestone" as const }] },
  { label: "PAYLOAD", spans: [{ start: 4, end: 9, state: "maintenance" as const, label: "CALIBRATION" }, { start: 11, end: 18, label: "IMAGING" }], events: [{ t: 12.8, label: "FAULT 0x2E", kind: "alert" as const }] },
  { label: "THERMAL", series: S.series(80, 7, 20, 6) },
  { label: "POWER", series: S.series(80, 8, 60, 12), events: [{ t: 6.2, label: "ECLIPSE" }, { t: 18.4, label: "SUN" }] },
];

const deltaItems = [
  { label: "AUTH", before: 42, after: 38 },
  { label: "SEARCH", before: 88, after: 97 },
  { label: "INGEST", before: 64, after: 51 },
  { label: "EXPORT", before: 120, after: 126 },
  { label: "RENDER", before: 31, after: 29 },
  { label: "SYNC", before: 75, after: 58 },
];

export const scientificEntries: AtlasEntry[] = [
  /* ---------------------------- scientific ---------------------------- */
  {
    slug: "multi-channel-waveform", name: "MultiChannelWaveform", category: "scientific", registry: "graphics-scientific-signal", size: 560, wide: true,
    summary: { tr: "Kendi ölçeği, birimi ve ölçüm imleci olan yığılmış kanallar.", en: "Stacked channels with their own scales, units and a measurement cursor." },
    params: [
      { key: "channels", label: "Channels", type: "number", min: 1, max: 4, default: 4 },
      { key: "cursor", label: "Cursor", type: "number", min: 0, max: 1, step: 0.01, default: 0.62 },
      { key: "sampleRate", label: "Sample rate Hz", type: "number", min: 100, max: 10000, step: 100, default: 2000 },
    ],
    render: (p, c) => <MultiChannelWaveform {...frame(c)} channels={waves.slice(0, n(p, "channels"))} cursor={n(p, "cursor")} sampleRate={n(p, "sampleRate")} />,
    code: (p) => code("signal", "MultiChannelWaveform", `    <MultiChannelWaveform\n      sampleRate={${p.sampleRate}}\n      cursor={${p.cursor}}\n      channels={[\n        { label: "ACCEL X", values: accelX, unit: "g" },\n        { label: "STRAIN", values: strain, unit: "µε" },\n      ]}\n    />`),
  },
  {
    slug: "oscilloscope", name: "Oscilloscope", category: "scientific", registry: "graphics-scientific-signal", size: 420,
    summary: { tr: "10×8 gratikül, tetik işareti, Vpp/frekans/RMS ölçümleri.", en: "10×8 graticule, trigger marker and Vpp / frequency / RMS readouts." },
    params: [
      { key: "voltsPerDiv", label: "V/div", type: "number", min: 0.2, max: 2, step: 0.1, default: 1 },
      { key: "triggerLevel", label: "Trigger V", type: "number", min: -2, max: 2, step: 0.05, default: 0.4 },
      { key: "triggerPosition", label: "Trigger pos", type: "number", min: 0, max: 1, step: 0.05, default: 0.3 },
      { key: "ch2", label: "CH2", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <Oscilloscope
        {...frame(c)}
        timePerDiv={0.0005}
        triggerLevel={n(p, "triggerLevel")}
        triggerPosition={n(p, "triggerPosition")}
        traces={[
          { label: "CH1", values: S.waveform(400, 5, [[5, 1.6, 0], [15, 0.35, 0]], 0.05), voltsPerDiv: n(p, "voltsPerDiv"), offset: 1.5 },
          ...(b(p, "ch2") ? [{ label: "CH2", values: scopeSq, voltsPerDiv: n(p, "voltsPerDiv"), offset: -2 }] : []),
        ]}
      />
    ),
    code: (p) => code("signal", "Oscilloscope", `    <Oscilloscope\n      timePerDiv={0.0005}\n      triggerLevel={${p.triggerLevel}}\n      triggerPosition={${p.triggerPosition}}\n      traces={[{ label: "CH1", values: samples, voltsPerDiv: ${p.voltsPerDiv}, offset: 1.5 }]}\n    />`),
  },
  {
    slug: "spectrum-analyzer", name: "SpectrumAnalyzer", category: "scientific", registry: "graphics-scientific-signal", size: 560, wide: true,
    summary: { tr: "Log frekans, dB ekseni, tepe tutma, işaretçiler ve taralı limit hattı.", en: "Log frequency, dB axis, peak hold, markers and a hatched limit line." },
    params: [
      { key: "limit", label: "Limit dB", type: "number", min: -60, max: 0, default: -24 },
      { key: "refLevel", label: "Ref level", type: "number", min: -20, max: 20, default: 0 },
      { key: "peakHold", label: "Peak hold", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <SpectrumAnalyzer {...frame(c)} freq={sweep.freq} db={sweep.db} peakHold={b(p, "peakHold") ? sweep.peak : undefined} limit={n(p, "limit")} refLevel={n(p, "refLevel")} markers={[{ freq: 1000 }, { freq: 2000 }, { freq: 3000 }]} />
    ),
    code: (p) => code("signal", "SpectrumAnalyzer", `    <SpectrumAnalyzer\n      freq={freqHz}\n      db={magnitudeDb}\n      ${b(p, "peakHold") ? "peakHold={peakDb}\n      " : ""}limit={${p.limit}}\n      refLevel={${p.refLevel}}\n      markers={[{ freq: 1000 }, { freq: 2000 }]}\n      rbw="10 kHz"\n    />`),
  },
  {
    slug: "waterfall-spectrum", name: "WaterfallSpectrum", category: "scientific", registry: "graphics-scientific-signal", size: 560, wide: true,
    summary: { tr: "Gizli çizgi örtmeli, perspektifte yığılmış spektrum kareleri.", en: "Spectrum frames stacked in perspective with hidden-line occlusion." },
    params: [
      { key: "frames", label: "Frames", type: "number", min: 6, max: 28, default: 28 },
      { key: "floor", label: "Floor dB", type: "number", min: -100, max: -40, default: -80 },
    ],
    render: (p, c) => <WaterfallSpectrum {...frame(c)} frames={waterfall.slice(-n(p, "frames"))} floor={n(p, "floor")} />,
    code: (p) => code("signal", "WaterfallSpectrum", `    <WaterfallSpectrum frames={history /* oldest first */} floor={${p.floor}} ceiling={0} />`),
  },
  {
    slug: "spectrogram", name: "Spectrogram", category: "scientific", registry: "graphics-scientific-raster", size: 560, wide: true,
    summary: { tr: "Zaman × frekans rasterı; vurgu rengi parlaklık rampası ve işaretçiler.", en: "Time × frequency raster with an accent luminance ramp and markers." },
    params: [{ key: "markers", label: "Markers", type: "boolean", default: true }],
    render: (p, c) => (
      <Spectrogram {...frame(c)} data={sg} rows={64} cols={128} domain={[0, 1]} unit="REL" markers={b(p, "markers") ? [{ freq: 6700, label: "F1" }, { freq: 17300, label: "BURST" }] : undefined} />
    ),
    code: () => code("raster", "Spectrogram", `    <Spectrogram data={power /* Float32Array rows × cols */} rows={64} cols={128} domain={[0, 1]} markers={[{ freq: 6700, label: "F1" }]} />`),
  },
  {
    slug: "analog-signal-meter", name: "AnalogSignalMeter", category: "scientific", registry: "graphics-scientific-signal", size: 380,
    summary: { tr: "Asimetrik VU skalası, taralı aşırı seviye bölgesi ve tepe işareti.", en: "Asymmetric VU scale, hatched over-range zone and peak marker." },
    params: [
      { key: "value", label: "Level dB", type: "number", min: -20, max: 3, step: 0.1, default: -2.4 },
      { key: "peak", label: "Peak dB", type: "number", min: -20, max: 3, step: 0.1, default: 1.2 },
    ],
    render: (p, c) => <AnalogSignalMeter {...frame(c)} value={n(p, "value")} peak={n(p, "peak")} />,
    code: (p) => code("signal", "AnalogSignalMeter", `    <AnalogSignalMeter value={${p.value}} peak={${p.peak}} />`),
  },
  {
    slug: "vector-field-plot", name: "VectorFieldPlot", category: "scientific", registry: "graphics-scientific-fields", size: 440,
    summary: { tr: "Büyüklük kodlu oklar ve tohumlanmış akım çizgileri.", en: "Magnitude-encoded arrows with seeded streamlines." },
    params: [{ key: "streamlines", label: "Streamlines", type: "boolean", default: true }],
    render: (p, c) => (
      <VectorFieldPlot {...frame(c)} field={vectorField()} xDomain={[-1.4, 1.4]} yDomain={[-1, 1]} seeds={b(p, "streamlines") ? [[-1.35, 0.7], [-1.35, 0.1], [-1.35, -0.5], [-1.35, -0.85]] : undefined} />
    ),
    code: (p) => `import { VectorFieldPlot, sampleVectorField } from "@/components/harvex/scientific/fields";

const field = sampleVectorField((x, y) => [-y, x], 21, 15, [-1.4, 1.4], [-1, 1]);

export function Example() {
  return <VectorFieldPlot field={field} xDomain={[-1.4, 1.4]} yDomain={[-1, 1]}${b(p, "streamlines") ? " seeds={[[-1.35, 0.7], [-1.35, -0.5]]}" : ""} />;
}`,
  },
  {
    slug: "contour-plot", name: "ContourPlot", category: "scientific", registry: "graphics-scientific-fields", size: 440,
    summary: { tr: "Yürüyen kareler eş-değer çizgileri, etiketli ana seviyeler, H/L uçları.", en: "Marching-squares isolines, labelled index levels and H/L extremes." },
    params: [
      { key: "levels", label: "Levels", type: "number", min: 4, max: 24, default: 14 },
      { key: "indexEvery", label: "Index every", type: "number", min: 2, max: 8, default: 4 },
    ],
    render: (p, c) => <ContourPlot {...frame(c)} data={fld} cols={64} rows={44} levels={n(p, "levels")} indexEvery={n(p, "indexEvery")} xDomain={[0, 6.4]} yDomain={[0, 4.4]} label="POTENTIAL · ISOLINES" />,
    code: (p) => code("fields", "ContourPlot", `    <ContourPlot data={grid} cols={64} rows={44} levels={${p.levels}} indexEvery={${p.indexEvery}} xDomain={[0, 6.4]} yDomain={[0, 4.4]} />`),
  },

  /* ------------------------------- data -------------------------------- */
  {
    slug: "dot-matrix-heatmap", name: "DotMatrixHeatmap", category: "data", registry: "graphics-scientific-raster", size: 540, wide: true,
    summary: { tr: "Nokta büyüklüğüyle yoğunluk, eşik vurgusu ve kenar toplamları.", en: "Density as dot size with threshold emphasis and marginal totals." },
    params: [{ key: "threshold", label: "Threshold", type: "number", min: 0, max: 20, default: 14 }],
    render: (p, c) => (
      <DotMatrixHeatmap
        {...frame(c)}
        rows={["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]}
        columns={Array.from({ length: 24 }, (_, i) => (i % 3 === 0 ? String(i).padStart(2, "0") : ""))}
        values={heat}
        threshold={n(p, "threshold")}
        unit=" ev"
        label="EVENT DENSITY · HOUR × DAY"
      />
    ),
    code: (p) => code("raster", "DotMatrixHeatmap", `    <DotMatrixHeatmap rows={days} columns={hours} values={counts} threshold={${p.threshold}} unit=" ev" />`),
  },
  {
    slug: "segmented-histogram", name: "SegmentedHistogram", category: "data", registry: "graphics-scientific-distribution", size: 540, wide: true,
    summary: { tr: "Ayrık bloklu çubuklar, μ/medyan, ±1σ bandı ve normal uyum eğrisi.", en: "Discrete-block bars with μ / median, ±1σ band and a normal fit." },
    params: [
      { key: "bins", label: "Bins", type: "number", min: 10, max: 60, default: 30 },
      { key: "fit", label: "Normal fit", type: "boolean", default: true },
      { key: "slo", label: "SLO ms", type: "number", min: 40, max: 110, default: 80 },
    ],
    render: (p, c) => <SegmentedHistogram {...frame(c)} samples={latency} domain={[0, 110]} bins={n(p, "bins")} fit={b(p, "fit")} unit="ms" thresholds={[{ value: n(p, "slo"), label: "SLO" }]} />,
    code: (p) => code("distribution", "SegmentedHistogram", `    <SegmentedHistogram samples={latencyMs} domain={[0, 110]} bins={${p.bins}} fit={${p.fit}} unit="ms" thresholds={[{ value: ${p.slo}, label: "SLO" }]} />`),
  },
  {
    slug: "polar-rose", name: "PolarRose", category: "data", registry: "graphics-scientific-distribution", size: 420,
    summary: { tr: "16 yönlü yığılmış polar dağılım (rüzgâr gülü).", en: "Stacked 16-direction polar distribution (wind rose)." },
    params: [{ key: "classes", label: "Classes", type: "number", min: 1, max: rose.length, default: rose.length }],
    render: (p, c) => <PolarRose {...frame(c)} classes={rose.slice(0, n(p, "classes"))} />,
    code: () => code("distribution", "PolarRose", `    <PolarRose classes={[\n      { label: "0–4 m/s", values: sixteenBins },\n      { label: "4–8 m/s", values: sixteenBins2 },\n    ]} />`),
  },
  {
    slug: "scatter-plot", name: "ScatterPlot", category: "data", registry: "graphics-scientific-distribution", size: 460,
    summary: { tr: "Hata çubukları, en küçük kareler uyumu, %95 güven bandı ve rug işaretleri.", en: "Error bars, least-squares fit, 95% confidence band and rug marks." },
    params: [
      { key: "fit", label: "Fit", type: "boolean", default: true },
      { key: "outlierSigma", label: "Outlier σ", type: "number", min: 1, max: 4, step: 0.1, default: 2.2 },
    ],
    render: (p, c) => <ScatterPlot {...frame(c)} points={scatter} fit={b(p, "fit")} outlierSigma={n(p, "outlierSigma")} xLabel="REFERENCE · kPa" yLabel="SENSOR · kPa" label="SENSOR CALIBRATION" />,
    code: (p) => code("distribution", "ScatterPlot", `    <ScatterPlot points={readings /* { x, y, ex?, ey? }[] */} fit={${p.fit}} outlierSigma={${p.outlierSigma}} xLabel="REFERENCE · kPa" yLabel="SENSOR · kPa" />`),
  },
  {
    slug: "correlation-matrix", name: "CorrelationMatrix", category: "data", registry: "graphics-scientific-distribution", size: 420,
    summary: { tr: "Alt üçgen, |r| ile boyut, negatifler taralı — monokromda okunur.", en: "Lower triangle sized by |r|; negatives hatched so it reads in monochrome." },
    params: [{ key: "strong", label: "Strong |r|", type: "number", min: 0.3, max: 0.95, step: 0.05, default: 0.7 }],
    render: (p, c) => <CorrelationMatrix {...frame(c)} labels={corr.labels} matrix={corr.matrix} strong={n(p, "strong")} />,
    code: (p) => code("distribution", "CorrelationMatrix", `    <CorrelationMatrix labels={["TEMP", "PRESS", "FLOW"]} matrix={r} strong={${p.strong}} />`),
  },
  {
    slug: "delta-comparison", name: "DeltaComparison", category: "data", registry: "graphics-scientific-distribution", size: 480,
    summary: { tr: "Önce/sonra dambıl diyagramı, işaretli Δ etiketleri.", en: "Before / after dumbbell diagram with signed Δ labels." },
    params: [
      { key: "increaseIs", label: "Increase is", type: "select", options: ["bad", "good"], default: "bad" },
      { key: "sort", label: "Sort by Δ", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <DeltaComparison {...frame(c)} unit="ms" increaseIs={s(p, "increaseIs") as "bad"} sort={b(p, "sort")} label="LATENCY Δ · RELEASE 4.2 → 4.3" beforeLabel="v4.2" afterLabel="v4.3" items={deltaItems} />
    ),
    code: (p) => code("distribution", "DeltaComparison", `    <DeltaComparison\n      unit="ms"\n      increaseIs="${p.increaseIs}"\n      sort={${p.sort}}\n      items={[\n        { label: "AUTH", before: 42, after: 38 },\n        { label: "SEARCH", before: 88, after: 97 },\n      ]}\n    />`),
  },
  {
    slug: "multi-layer-timeline", name: "MultiLayerTimeline", category: "data", registry: "graphics-scientific-timeline", size: 580, wide: true,
    summary: { tr: "Aralık, olay ve seri katmanlı izler; durumlar ve imleç.", en: "Tracks of spans, events and series with states and a cursor." },
    params: [{ key: "cursor", label: "Cursor h", type: "number", min: 0, max: 24, step: 0.1, default: 14.6 }],
    render: (p, c) => <MultiLayerTimeline {...frame(c)} domain={[0, 24]} cursor={n(p, "cursor")} tracks={timelineTracks} />,
    code: (p) => code("timeline", "MultiLayerTimeline", `    <MultiLayerTimeline\n      domain={[0, 24]}\n      cursor={${p.cursor}}\n      tracks={[\n        { label: "ORBIT", spans: [{ start: 0, end: 5.5, label: "PASS A" }] },\n        { label: "PAYLOAD", events: [{ t: 12.8, label: "FAULT 0x2E", kind: "alert" }] },\n        { label: "THERMAL", series: temps },\n      ]}\n    />`),
  },
];
