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

const spec = S.spectrum();

export default function Lab() {
  const [mono, setMono] = React.useState(false);
  React.useEffect(() => setMono(window.location.search.includes("mono")), []);
  const p = { animate: false, monochrome: mono, size: 330 };
  return (
    <div className="obs-stage min-h-screen p-6">
      <div className="grid grid-cols-4 items-center gap-4">
        <PrecisionAngularScale {...p} heading={241.8} rate={1.4} targets={[{ bearing: 262, label: "R1" }, { bearing: 214, label: "R2" }]} />
        <PolarChannelMonitor {...p} channels={S.channelsSample} />
        <DiagnosticRings {...p} channels={S.diagnosticsSample} />
        <SystemHealth {...p} score={87.4} subsystems={S.subsystemsSample} />
        <CircularSpectrum {...p} bins={spec} peaks={spec.map((v) => v + 4)} secondary={spec.map((v, i) => v - 6 + (i % 5))} />
        <RadialDistribution {...p} samples={S.latencySamples()} domain={[0, 120]} />
        <ComparativeGauge {...p} a={{ label: "BASELINE", value: 62.5 }} b={{ label: "CURRENT", value: 71.8 }} unit="kN" />
        <RotationalPosition {...p} angle={87.3} target={93.5} rpm={1482} />
        <CalibrationInstrument {...p} axes={[{ label: "X", value: 0.42, tolerance: 0.5, range: 1.5, unit: "mm" }, { label: "Y", value: -0.31, tolerance: 0.5, range: 1.5, unit: "mm" }, { label: "Z", value: 0.78, tolerance: 0.5, range: 1.5, unit: "mm" }]} />
        <PolarDistributionMap {...p} points={S.contacts()} maxRange={48} />
        <div className="col-span-2"><OrbitalDataView animate={false} monochrome={mono} size={560} bodies={S.orbitsSample} focus="s2" /></div>
        <div className="col-span-2"><CapacityIndicator animate={false} monochrome={mono} size={560} capacity={120} allocations={S.allocationsSample} /></div>
      </div>
    </div>
  );
}
