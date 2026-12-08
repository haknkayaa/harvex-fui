"use client";

import * as React from "react";
import { Graphic, labelProps, tone } from "@/components/harvex/core/graphic";
import { DegreeScale, DataArc, RadialPointer, CenterReadout, Arc } from "@/components/harvex/radial/radial";
import { BrokenFrame, MeasurementLine, ScaleRuler, ReferenceMarker } from "@/components/harvex/geometry/geometry";
import { RotationalPosition } from "@/components/harvex/instruments/rotational-position";
import { CalibrationInstrument } from "@/components/harvex/instruments/calibration-instrument";
import { ComparativeGauge } from "@/components/harvex/instruments/comparative-gauge";
import { DiagnosticRings } from "@/components/harvex/instruments/diagnostic-rings";
import { PrecisionAngularScale } from "@/components/harvex/instruments/precision-angular-scale";
import { useObsReducedMotion } from "@/components/obsidian/motion";
import { noise1 } from "@/components/harvex/core/math";

/**
 * Engineering Instrumentation Console — composed as an engineering drawing
 * sheet: zone-referenced border (A–D / 1–8), instruments placed on datums,
 * dimension lines between them and a title block. No cards.
 */

function useClock(stepMs = 900) {
  const reduced = useObsReducedMotion();
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setT((v) => v + 1), stepMs);
    return () => window.clearInterval(id);
  }, [reduced, stepMs]);
  return t;
}

/** Small analog strain meter drawn from primitives (one per load cell). */
function LoadCell({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <Graphic width={150} height={96} size={170} title={`${label} ${value.toFixed(1)}`}>
      <DegreeScale cx={75} cy={86} r={66} start={-62} end={62} valueRange={[0, max]} major={max / 4} mid={max / 8} minor={max / 40} lengths={[6, 3.5, 2]} labelSize={5.5} labelOffset={3} format={(v) => `${Math.round(v)}`} />
      <Arc cx={75} cy={86} r={66} start={-62} end={62} tone="ink-4" weight="hair" />
      <DataArc cx={75} cy={86} r={52} start={-62} end={62} value={value} max={max} thickness={2} tone="accent" />
      <DataArc cx={75} cy={86} r={52} start={(0.82 - 0.5) * 124} end={62} value={max} min={0} max={max} thickness={2} track={false} marker={false} tone="alert" opacity={0.5} />
      <RadialPointer cx={75} cy={86} r1={60} value={value} max={max} start={-62} end={62} variant="line" hub tone="ink" width={2} />
      <text x={6} y={10} {...labelProps(5.5, "ink-3", 0.18)}>
        {label}
      </text>
      <text x={144} y={10} textAnchor="end" {...labelProps(7.5, "ink", 0.02)}>
        {value.toFixed(1)}
        <tspan fontSize={5} fill={tone("ink-3")}> kN</tspan>
      </text>
    </Graphic>
  );
}

function SheetBorder() {
  const cols = ["1", "2", "3", "4", "5", "6", "7", "8"];
  const rows = ["A", "B", "C", "D"];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 font-mono text-[9px] text-[var(--obs-text-dim)]">
      <div className="absolute inset-[14px] border border-[var(--obs-ink)]/15" />
      <div className="absolute inset-[4px] border border-[var(--obs-ink)]/[0.07]" />
      {cols.map((c, i) => (
        <React.Fragment key={c}>
          <span className="absolute top-[3px] -translate-x-1/2" style={{ left: `calc(14px + (100% - 28px) * ${(i + 0.5) / cols.length})` }}>
            {c}
          </span>
          <span className="absolute bottom-[3px] -translate-x-1/2" style={{ left: `calc(14px + (100% - 28px) * ${(i + 0.5) / cols.length})` }}>
            {c}
          </span>
          {i > 0 && <span className="absolute top-[4px] h-[10px] w-px bg-[var(--obs-ink)]/15" style={{ left: `calc(14px + (100% - 28px) * ${i / cols.length})` }} />}
          {i > 0 && <span className="absolute bottom-[4px] h-[10px] w-px bg-[var(--obs-ink)]/15" style={{ left: `calc(14px + (100% - 28px) * ${i / cols.length})` }} />}
        </React.Fragment>
      ))}
      {rows.map((r, i) => (
        <React.Fragment key={r}>
          <span className="absolute left-[5px] -translate-y-1/2" style={{ top: `calc(14px + (100% - 28px) * ${(i + 0.5) / rows.length})` }}>
            {r}
          </span>
          <span className="absolute right-[5px] -translate-y-1/2" style={{ top: `calc(14px + (100% - 28px) * ${(i + 0.5) / rows.length})` }}>
            {r}
          </span>
          {i > 0 && <span className="absolute left-[4px] h-px w-[10px] bg-[var(--obs-ink)]/15" style={{ top: `calc(14px + (100% - 28px) * ${i / rows.length})` }} />}
          {i > 0 && <span className="absolute right-[4px] h-px w-[10px] bg-[var(--obs-ink)]/15" style={{ top: `calc(14px + (100% - 28px) * ${i / rows.length})` }} />}
        </React.Fragment>
      ))}
    </div>
  );
}

function TitleBlock({ t }: { t: number }) {
  const rows: [string, string][] = [
    ["DRAWING", "HX-ENG-0412"],
    ["ASSEMBLY", "TEST STAND 3 · ROTOR RIG"],
    ["OPERATOR", "SHIFT B"],
    ["SAMPLE", String(18420 + t).padStart(7, "0")],
  ];
  return (
    <div className="grid grid-cols-[auto_1fr] border border-[var(--obs-ink)]/15 font-mono text-[10px]">
      {rows.map(([k, v]) => (
        <React.Fragment key={k}>
          <span className="border-b border-r border-[var(--obs-ink)]/10 px-2 py-1 tracking-[0.16em] text-[var(--obs-text-dim)]">{k}</span>
          <span className="border-b border-[var(--obs-ink)]/10 px-2 py-1 text-[var(--obs-text)]">{v}</span>
        </React.Fragment>
      ))}
      <span className="px-2 py-1 tracking-[0.16em] text-[var(--obs-text-dim)]">REV</span>
      <span className="flex gap-3 px-2 py-1 text-[var(--obs-text-muted)]">
        <span>C</span>
        <span className="text-[var(--obs-text-dim)]">SCALE 1:1 · UNITS SI</span>
      </span>
    </div>
  );
}

export function EngineeringConsole() {
  const t = useClock();
  const angle = (87.3 + t * 3.7) % 360;
  const target = 93.5 + Math.round(t / 6) * 18;
  const rpm = Math.round(1482 + 40 * noise1(t / 4, 2));
  const loads = [0, 1, 2, 3].map((i) => 18 + 9 * (0.5 + 0.5 * noise1(t / 5 + i * 3, 7)) + i * 2.4);
  const cal: [number, number, number] = [0.42 + 0.06 * noise1(t / 3, 1), -0.31 + 0.05 * noise1(t / 3, 4), 0.78 + 0.04 * noise1(t / 3, 9)];

  return (
    <div className="relative min-h-[860px] p-8 sm:p-10">
      <SheetBorder />
      <div className="relative grid gap-y-6 lg:grid-cols-[1.25fr_1fr_1fr]">
        {/* Zone A1–B3: primary rotor instrument on datum A */}
        <div className="relative flex flex-col items-start">
          <div className="mb-2 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-[var(--obs-text-muted)]">
            <span className="text-[var(--obs-text)]">DATUM A</span> ROTOR SHAFT · ENCODER 17-BIT
          </div>
          <RotationalPosition fluid angle={angle} target={target} rpm={rpm} />
        </div>
        <div className="flex flex-col items-center justify-start gap-2">
          <div className="self-start font-mono text-[10px] tracking-[0.18em] text-[var(--obs-text-muted)]">
            <span className="text-[var(--obs-text)]">DATUM B</span> MOUNT ALIGNMENT
          </div>
          <CalibrationInstrument fluid axes={[
            { label: "X", value: cal[0], tolerance: 0.5, range: 1.5, unit: "mm" },
            { label: "Y", value: cal[1], tolerance: 0.5, range: 1.5, unit: "mm" },
            { label: "Z", value: cal[2], tolerance: 0.5, range: 1.5, unit: "mm" },
          ]} />
        </div>
        <div className="flex flex-col items-center justify-start gap-2">
          <div className="self-start font-mono text-[10px] tracking-[0.18em] text-[var(--obs-text-muted)]">
            <span className="text-[var(--obs-text)]">DATUM C</span> THRUST vs. BASELINE
          </div>
          <ComparativeGauge fluid a={{ label: "BASELINE", value: 62.5 }} b={{ label: "MEASURED", value: 62.5 + loads.reduce((a, b) => a + b, 0) / 10 }} unit="kN" />
        </div>
      </div>

      {/* Dimension rail linking the three datums (drawing convention). */}
      <div className="relative mt-2">
        <Graphic width={1200} height={44} fluid animate={false}>
          <ReferenceMarker x={20} y={22} size={6} label="A" />
          <MeasurementLine x1={20} y1={22} x2={560} y2={22} offset={0} label="540.0 mm · SHAFT → MOUNT" />
          <ReferenceMarker x={560} y={22} size={6} label="B" />
          <MeasurementLine x1={560} y1={22} x2={1180} y2={22} offset={0} label="620.0 mm · MOUNT → LOAD FRAME" />
          <ReferenceMarker x={1180} y={22} size={6} label="C" variant="triangle" />
        </Graphic>
      </div>

      <div className="relative mt-4 grid items-end gap-8 xl:grid-cols-[1fr_1.5fr_250px]">
        <div className="space-y-2">
          <div className="font-mono text-[10px] tracking-[0.18em] text-[var(--obs-text-muted)]">LOAD CELLS LC-1 … LC-4</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {loads.map((v, i) => (
              <LoadCell key={i} label={`LC-${i + 1}`} value={v} max={40} />
            ))}
          </div>
        </div>
        <div className="flex items-end justify-center gap-4">
          <DiagnosticRings size={280} channels={[
            { label: "BEARING T", value: 64 + 4 * noise1(t / 6, 3), max: 110, unit: "°C", warn: 85, alarm: 98 },
            { label: "LUBE PRES", value: 2.4, max: 4, unit: "bar", warn: 3.2, alarm: 3.6 },
            { label: "VIBRATION", value: 3.1 + noise1(t / 2, 5), max: 8, unit: "mm/s", warn: 4.5, alarm: 7.1 },
            { label: "DRIVE CUR", value: 71, unit: "%", warn: 80, alarm: 92, digits: 0 },
          ]} />
          <PrecisionAngularScale size={250} heading={(312.4 + t * 0.6) % 360} rate={0.6} label="YAW" sublabel="RIG FRAME" targets={[{ bearing: 320, label: "SET" }]} />
        </div>
        <div className="flex flex-col items-end gap-3">
          <Graphic width={220} height={24} size={240} animate={false}>
            <ScaleRuler x={10} y={6} length={200} units={10} subdivisions={10} unitLabel="mm" />
          </Graphic>
          <BrokenFrameLabel />
          <TitleBlock t={t} />
        </div>
      </div>
    </div>
  );
}

function BrokenFrameLabel() {
  return (
    <Graphic width={240} height={46} size={260} animate={false}>
      <BrokenFrame x={2} y={8} width={236} height={34} gaps={[{ side: "top", at: 0.05, length: 92, label: "TOLERANCE NOTE" }]} />
      <text x={10} y={30} {...labelProps(6, "ink-2", 0.08)}>
        UNLESS NOTED: ±0.5 mm LINEAR · ±0.25° ANGULAR
      </text>
    </Graphic>
  );
}
