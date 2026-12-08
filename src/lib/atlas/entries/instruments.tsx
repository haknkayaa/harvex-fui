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
import type { AtlasCommon, AtlasEntry, ParamValues } from "../types";

const n = (p: ParamValues, k: string) => Number(p[k]);
const b = (p: ParamValues, k: string) => Boolean(p[k]);

const frame = (c: AtlasCommon) => ({ size: c.size, accent: c.accent, monochrome: c.monochrome, strokeScale: c.strokeScale, animate: c.animate });

const code = (file: string, name: string, jsx: string) => `import { ${name} } from "@/components/harvex/instruments/${file}";

export function Example() {
  return (
${jsx}
  );
}`;

const spec = S.spectrum();
const latency = S.latencySamples();
const contacts = S.contacts();

export const instrumentEntries: AtlasEntry[] = [
  {
    slug: "precision-angular-scale", name: "PrecisionAngularScale", category: "composites", registry: "graphics-instruments-precision-angular-scale", size: 380,
    summary: { tr: "Sabit yağ çizgisi altında dönen kart, ×4 vernier alt skala, hedef ve dönüş hızı.", en: "Card rotating under a fixed lubber line, ×4 vernier, targets and turn rate." },
    params: [
      { key: "heading", label: "Heading", type: "number", min: 0, max: 360, step: 0.1, default: 241.8 },
      { key: "rate", label: "Rate °/s", type: "number", min: -5, max: 5, step: 0.1, default: 1.4 },
      { key: "fov", label: "FOV", type: "number", min: 10, max: 120, default: 48 },
    ],
    render: (p, c) => <PrecisionAngularScale {...frame(c)} heading={n(p, "heading")} rate={n(p, "rate")} fov={n(p, "fov")} targets={[{ bearing: 262, label: "R1" }, { bearing: 214, label: "R2" }]} />,
    code: (p) => code("precision-angular-scale", "PrecisionAngularScale", `    <PrecisionAngularScale\n      heading={${p.heading}}\n      rate={${p.rate}}\n      fov={${p.fov}}\n      targets={[{ bearing: 262, label: "R1" }, { bearing: 214, label: "R2" }]}\n    />`),
  },
  {
    slug: "polar-channel-monitor", name: "PolarChannelMonitor", category: "composites", registry: "graphics-instruments-polar-channel-monitor", size: 380,
    summary: { tr: "Her kanal eş merkezli bir bantta, 300° zaman ekseninde iz bırakır.", en: "Each channel traces its history in a concentric band on a 300° time axis." },
    params: [{ key: "window", label: "Window s", type: "number", min: 10, max: 300, step: 10, default: 60 }],
    render: (p, c) => <PolarChannelMonitor {...frame(c)} channels={S.channelsSample} window={n(p, "window")} />,
    code: (p) => code("polar-channel-monitor", "PolarChannelMonitor", `    <PolarChannelMonitor\n      window={${p.window}}\n      channels={[\n        { label: "BUS VOLT", values: volts, unit: "V", min: 22, max: 32, limit: 30.5 },\n        { label: "CURRENT", values: amps, unit: "A", min: 0, max: 8 },\n      ]}\n    />`),
  },
  {
    slug: "diagnostic-rings", name: "DiagnosticRings", category: "composites", registry: "graphics-instruments-diagnostic-rings", size: 380,
    summary: { tr: "Kanal başına halka, taralı alarm bantları, açık çeyrekte etiketler.", en: "Ring per channel, hatched alarm bands, labels in the open quadrant." },
    params: [{ key: "vibration", label: "Vibration", type: "number", min: 0, max: 8, step: 0.1, default: 4.6 }],
    render: (p, c) => <DiagnosticRings {...frame(c)} channels={S.diagnosticsSample.map((d) => (d.label === "VIBRATION" ? { ...d, value: n(p, "vibration") } : d))} />,
    code: (p) => code("diagnostic-rings", "DiagnosticRings", `    <DiagnosticRings\n      channels={[\n        { label: "COOLANT", value: 72.4, max: 110, unit: "°C", warn: 85, alarm: 98 },\n        { label: "VIBRATION", value: ${p.vibration}, max: 8, unit: "mm/s", warn: 4.5, alarm: 7.1 },\n      ]}\n    />`),
  },
  {
    slug: "system-health", name: "SystemHealth", category: "composites", registry: "graphics-instruments-system-health", size: 380,
    summary: { tr: "Alt sistem segment halkası, işlenmiş parça halkası, skor yayı.", en: "Subsystem segment ring, machined fragment ring, score arc." },
    params: [{ key: "score", label: "Score", type: "number", min: 0, max: 100, step: 0.1, default: 87.4 }],
    render: (p, c) => <SystemHealth {...frame(c)} score={n(p, "score")} subsystems={S.subsystemsSample} />,
    code: (p) => code("system-health", "SystemHealth", `    <SystemHealth\n      score={${p.score}}\n      subsystems={[\n        { label: "PWR", status: "ok", load: 0.62 },\n        { label: "NAV", status: "warn", load: 0.86 },\n        { label: "SENS", status: "fault", load: 0.2 },\n      ]}\n    />`),
  },
  {
    slug: "circular-spectrum", name: "CircularSpectrum", category: "composites", registry: "graphics-instruments-circular-spectrum", size: 380,
    summary: { tr: "324° yaya sarılmış log frekans spektrumu, tepe tutma ve ikinci kanal.", en: "Log-frequency spectrum on a 324° arc with peak hold and a second channel." },
    params: [{ key: "secondary", label: "Second channel", type: "boolean", default: true }],
    render: (p, c) => <CircularSpectrum {...frame(c)} bins={spec} peaks={spec.map((v) => v + 4)} secondary={b(p, "secondary") ? spec.map((v, i) => v - 6 + (i % 5)) : undefined} />,
    code: (p) => code("circular-spectrum", "CircularSpectrum", `    <CircularSpectrum bins={bins} peaks={peakHold}${b(p, "secondary") ? " secondary={right}" : ""} range={[20, 20000]} />`),
  },
  {
    slug: "radial-distribution", name: "RadialDistribution", category: "composites", registry: "graphics-instruments-radial-distribution", size: 380,
    summary: { tr: "Histogram, kümülatif eğri, ortalama, ±1σ ve yüzdelik bayrakları.", en: "Histogram, cumulative curve, mean, ±1σ and percentile flags." },
    params: [{ key: "bins", label: "Bins", type: "number", min: 10, max: 80, default: 40 }],
    render: (p, c) => <RadialDistribution {...frame(c)} samples={latency} domain={[0, 120]} bins={n(p, "bins")} />,
    code: (p) => code("radial-distribution", "RadialDistribution", `    <RadialDistribution samples={latencyMs} domain={[0, 120]} bins={${p.bins}} percentiles={[50, 95, 99]} />`),
  },
  {
    slug: "comparative-gauge", name: "ComparativeGauge", category: "composites", registry: "graphics-instruments-comparative-gauge", size: 380,
    summary: { tr: "Ayna simetrik A/B karşılaştırma, hayalet referans ve Δ aralığı.", en: "Mirrored A/B comparison with ghost reference and Δ span." },
    params: [
      { key: "a", label: "A", type: "number", min: 0, max: 100, step: 0.1, default: 62.5 },
      { key: "b", label: "B", type: "number", min: 0, max: 100, step: 0.1, default: 71.8 },
    ],
    render: (p, c) => <ComparativeGauge {...frame(c)} a={{ label: "BASELINE", value: n(p, "a") }} b={{ label: "CURRENT", value: n(p, "b") }} unit="kN" />,
    code: (p) => code("comparative-gauge", "ComparativeGauge", `    <ComparativeGauge a={{ label: "BASELINE", value: ${p.a} }} b={{ label: "CURRENT", value: ${p.b} }} unit="kN" />`),
  },
  {
    slug: "rotational-position", name: "RotationalPosition", category: "composites", registry: "graphics-instruments-rotational-position", size: 380,
    summary: { tr: "Sabit skala içinde dönen rotor, komut işareti ve hata aralığı.", en: "Rotor turning inside a fixed scale, command bug and error span." },
    params: [
      { key: "angle", label: "Angle", type: "number", min: 0, max: 360, step: 0.1, default: 87.3 },
      { key: "target", label: "Target", type: "number", min: 0, max: 360, step: 0.1, default: 93.5 },
      { key: "rpm", label: "RPM", type: "number", min: 0, max: 6000, step: 10, default: 1482 },
    ],
    render: (p, c) => <RotationalPosition {...frame(c)} angle={n(p, "angle")} target={n(p, "target")} rpm={n(p, "rpm")} />,
    code: (p) => code("rotational-position", "RotationalPosition", `    <RotationalPosition angle={${p.angle}} target={${p.target}} rpm={${p.rpm}} />`),
  },
  {
    slug: "calibration-instrument", name: "CalibrationInstrument", category: "composites", registry: "graphics-instruments-calibration-instrument", size: 380,
    summary: { tr: "120° aralıklı üç eksen skalası, tolerans bantları ve XY sapma grafiği.", en: "Three axis scales at 120°, tolerance bands and an XY deviation plot." },
    params: [
      { key: "x", label: "X", type: "number", min: -1.5, max: 1.5, step: 0.01, default: 0.42 },
      { key: "y", label: "Y", type: "number", min: -1.5, max: 1.5, step: 0.01, default: -0.31 },
      { key: "z", label: "Z", type: "number", min: -1.5, max: 1.5, step: 0.01, default: 0.78 },
    ],
    render: (p, c) => (
      <CalibrationInstrument
        {...frame(c)}
        axes={[
          { label: "X", value: n(p, "x"), tolerance: 0.5, range: 1.5, unit: "mm" },
          { label: "Y", value: n(p, "y"), tolerance: 0.5, range: 1.5, unit: "mm" },
          { label: "Z", value: n(p, "z"), tolerance: 0.5, range: 1.5, unit: "mm" },
        ]}
      />
    ),
    code: (p) => code("calibration-instrument", "CalibrationInstrument", `    <CalibrationInstrument\n      axes={[\n        { label: "X", value: ${p.x}, tolerance: 0.5, range: 1.5, unit: "mm" },\n        { label: "Y", value: ${p.y}, tolerance: 0.5, range: 1.5, unit: "mm" },\n        { label: "Z", value: ${p.z}, tolerance: 0.5, range: 1.5, unit: "mm" },\n      ]}\n    />`),
  },
  {
    slug: "polar-distribution-map", name: "PolarDistributionMap", category: "composites", registry: "graphics-instruments-polar-distribution-map", size: 380,
    summary: { tr: "Menzil/kerteriz dağılımı, dış yoğunluk histogramı, en yoğun sektör.", en: "Range/bearing distribution, outer density histogram, densest sector." },
    params: [
      { key: "bins", label: "Bins", type: "number", min: 12, max: 72, default: 36 },
      { key: "scan", label: "Scan sweep", type: "boolean", default: true },
    ],
    render: (p, c) => <PolarDistributionMap {...frame(c)} points={contacts} maxRange={48} bins={n(p, "bins")} scan={b(p, "scan")} />,
    code: (p) => code("polar-distribution-map", "PolarDistributionMap", `    <PolarDistributionMap points={contacts} maxRange={48} unit="km" bins={${p.bins}} scan={${p.scan}} />`),
  },
  {
    slug: "orbital-data-view", name: "OrbitalDataView", category: "composites", registry: "graphics-instruments-orbital-data-view", size: 560, wide: true,
    summary: { tr: "Eğik yörüngeler ve her gövdeyi satırına bağlayan veri defteri.", en: "Tilted orbits with a ledger linking every body to its row." },
    params: [{ key: "phase", label: "Phase offset", type: "number", min: 0, max: 360, default: 0 }],
    render: (p, c) => <OrbitalDataView {...frame(c)} bodies={S.orbitsSample.map((o) => ({ ...o, phase: o.phase + n(p, "phase") }))} focus="s2" />,
    code: () => code("orbital-data-view", "OrbitalDataView", `    <OrbitalDataView\n      focus="s2"\n      bodies={[\n        { id: "s1", label: "LEO-14", a: 0.34, flatten: 0.5, tilt: -12, phase: 64, period: "94.6 MIN" },\n        { id: "s2", label: "MEO-03", a: 0.58, flatten: 0.36, tilt: 18, phase: 212, period: "12.0 H" },\n      ]}\n    />`),
  },
  {
    slug: "capacity-indicator", name: "CapacityIndicator", category: "composites", registry: "graphics-instruments-capacity-indicator", size: 560, wide: true,
    summary: { tr: "Tahsise göre bölünmüş segmentli yay ve asimetrik açıklama sütunları.", en: "Segmented arc partitioned by allocation with asymmetric callout columns." },
    params: [{ key: "segments", label: "Segments", type: "number", min: 20, max: 96, default: 52 }],
    render: (p, c) => <CapacityIndicator {...frame(c)} capacity={120} allocations={S.allocationsSample} segments={n(p, "segments")} />,
    code: (p) => code("capacity-indicator", "CapacityIndicator", `    <CapacityIndicator\n      capacity={120}\n      unit="TB"\n      segments={${p.segments}}\n      allocations={[\n        { label: "ARCHIVE", value: 38.2 },\n        { label: "TELEMETRY", value: 21.6 },\n        { label: "RESERVED", value: 12, reserved: true },\n      ]}\n    />`),
  },
];
