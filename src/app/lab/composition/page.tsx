"use client";

import { Surface, GraphicStack } from "@/components/harvex/composition";
import { PrecisionAngularScale } from "@/components/harvex/instruments/precision-angular-scale";
import { PolarDistributionMap } from "@/components/harvex/instruments/polar-distribution-map";
import { DiagnosticRings } from "@/components/harvex/instruments/diagnostic-rings";
import { SystemHealth } from "@/components/harvex/instruments/system-health";
import { CircularSpectrum } from "@/components/harvex/instruments/circular-spectrum";
import { RotationalPosition } from "@/components/harvex/instruments/rotational-position";
import { CalibrationInstrument } from "@/components/harvex/instruments/calibration-instrument";
import { RadialReticle } from "@/components/obsidian/radial-reticle";
import * as S from "@/lib/graphics-samples";

const spec = S.spectrum();
const still = { animate: false, size: 300 };

export default function CompositionLab() {
  return (
    <div className="obs-stage min-h-screen p-8">
      <div className="grid grid-cols-3 items-start gap-10">
        <Surface mode="transparent">
          <PrecisionAngularScale {...still} heading={241.8} rate={1.4} targets={[{ bearing: 262, label: "R1" }]} />
        </Surface>

        <Surface mode="frameless" code="SCI-02" title="Spectral density" meta="RBW 3 kHz">
          <CircularSpectrum {...still} bins={spec} peaks={spec.map((v) => v + 4)} />
        </Surface>

        <Surface mode="instrument" code="ENG-07" title="Shaft" meta="1 482 RPM">
          <RotationalPosition {...still} angle={87.3} target={93.5} rpm={1482} />
        </Surface>

        <Surface mode="panel" code="DGN-01" title="Subsystem health" meta="T+00:42:18">
          <SystemHealth {...still} score={87.4} subsystems={S.subsystemsSample} />
        </Surface>

        <div className="relative">
          <div className="obs-grid-bg absolute inset-0 opacity-70" />
          <GraphicStack
            annotations={[
              { x: 68, y: 40, dx: 46, dy: -40, title: "Peak sector", value: "120–130°", accent: true },
              { x: 30, y: 72, dx: -40, dy: 30, title: "Reticle", value: "78 %" },
            ]}
          >
            <PolarDistributionMap {...still} size={360} points={S.contacts()} maxRange={48} />
            <RadialReticle value={78} size={130} animated={false} />
          </GraphicStack>
          <Surface mode="overlay" code="OVL" title="Overlay plate" meta="α 0.55" className="absolute bottom-2 right-0 w-[230px]">
            <div className="font-mono text-[11px] leading-5 text-[#8E98A6]">
              <div className="flex justify-between"><span>CONTACTS</span><span className="text-[#E6E9EE]">140</span></div>
              <div className="flex justify-between"><span>CLUSTER</span><span className="text-[#E6E9EE]">27</span></div>
              <div className="flex justify-between"><span>RANGE</span><span className="text-[#E6E9EE]">31.4 km</span></div>
            </div>
          </Surface>
        </div>

        <Surface mode="dense" code="CAL-03" title="Axis calibration" meta="2/3 OK">
          <div className="grid grid-cols-2 gap-1">
            <CalibrationInstrument animate={false} size={180} axes={[{ label: "X", value: 0.42, tolerance: 0.5, range: 1.5, unit: "mm" }, { label: "Y", value: -0.31, tolerance: 0.5, range: 1.5, unit: "mm" }, { label: "Z", value: 0.78, tolerance: 0.5, range: 1.5, unit: "mm" }]} />
            <DiagnosticRings animate={false} size={180} channels={S.diagnosticsSample} />
          </div>
        </Surface>
      </div>
    </div>
  );
}
