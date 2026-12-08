"use client";

import * as React from "react";
import { labelProps, tone, useStroke } from "../core/graphic";
import { Sequence } from "../core/motion";
import { clamp, radialLine } from "../core/math";
import { AngularIndicator, CenterReadout, ConcentricRings, DataArc, DegreeScale } from "../radial/radial";
import { TechSymbol } from "../symbols/symbols";
import { defineInstrument } from "./base";

export interface ComparativeReading {
  label: string;
  value: number;
}

export interface ComparativeGaugeProps {
  /** Reference (left half). */
  a: ComparativeReading;
  /** Measured (right half). */
  b: ComparativeReading;
  min?: number;
  max?: number;
  unit?: string;
  label?: string;
}

const W_CG = 300;
/** Left half runs bottom→top clockwise; right half mirrors it counter-clockwise. */
const L: [number, number] = [200, 340];
const R: [number, number] = [20, 160];

/** Mirrored comparison: A on the left, B on the right, A's ghost and the Δ span on B's side. */
function ComparativeGaugeBody({ a, b, min = 0, max = 100, unit = "", label = "Δ COMPARISON" }: ComparativeGaugeProps) {
  const c = W_CG / 2;
  const r = 116;
  const sw = useStroke();
  const k = (v: number) => clamp((v - min) / (max - min), 0, 1);
  const aRight = R[1] - k(a.value) * (R[1] - R[0]);
  const bRight = R[1] - k(b.value) * (R[1] - R[0]);
  const delta = b.value - a.value;
  const pct = a.value !== 0 ? (delta / Math.abs(a.value)) * 100 : 0;
  const scaleStep = (max - min) / 5;
  return (
    <>
      <Sequence mode="sweep" stagger={80}>
        <ConcentricRings r0={40} r1={96} count={4} fade alternate="1 2" />
        <DegreeScale r={r + 10} start={L[0]} end={L[1]} valueRange={[min, max]} major={scaleStep} mid={scaleStep / 2} minor={scaleStep / 10} orientation="out" labelOffset={4} labelSize={6} format={(v) => `${Math.round(v)}`} />
        <DegreeScale r={r + 10} start={R[1]} end={R[0]} valueRange={[min, max]} major={scaleStep} mid={scaleStep / 2} minor={scaleStep / 10} orientation="out" labelOffset={4} labelSize={6} format={(v) => `${Math.round(v)}`} />
        <DataArc r={r} value={a.value} min={min} max={max} start={L[0]} end={L[1]} thickness={5} tone="ink-2" />
        <DataArc r={r} value={b.value} min={min} max={max} start={R[0]} end={R[1]} direction="ccw" thickness={5} tone="accent" />
      </Sequence>
      {/* Ghost of A on B's side, with the signed span between them. */}
      <path d={radialLine(c, c, r - 8, r + 8, aRight)} stroke={tone("ink-2")} strokeWidth={sw("fine")} strokeDasharray="1.5 1.5" />
      <AngularIndicator r={r - 16} from={Math.min(aRight, bRight)} to={Math.max(aRight, bRight)} label={`${delta >= 0 ? "+" : "−"}${Math.abs(delta).toFixed(1)}`} tone="accent-2" extend={2} labelRadius={r - 30} />
      <line x1={c} y1={c - 40} x2={c} y2={c - 32} stroke={tone("ink-4")} strokeWidth={sw("hair")} strokeDasharray="0.5 2.5" />
      <text x={c - 8} y={c - 60} textAnchor="end" {...labelProps(5.5, "ink-3", 0.18)}>
        A · {a.label}
      </text>
      <text x={c + 8} y={c - 60} {...labelProps(5.5, "accent", 0.18)}>
        B · {b.label}
      </text>
      <text x={c - 8} y={c - 47} textAnchor="end" {...labelProps(9, "ink-2", 0.02)}>
        {a.value.toFixed(1)}
      </text>
      <text x={c + 8} y={c - 47} {...labelProps(9, "ink", 0.02)}>
        {b.value.toFixed(1)}
      </text>
      <TechSymbol name="notation.delta" x={c} y={c - 26} size={10} tone="ink-3" weight="fine" />
      <CenterReadout value={pct} digits={1} unit="%" size={24} sublabel={`${delta >= 0 ? "+" : "−"}${Math.abs(delta).toFixed(2)} ${unit}`} y={c + 2} />
      <text x={c} y={W_CG - 14} textAnchor="middle" {...labelProps(5.5, "ink-3", 0.22)}>
        {label}
      </text>
    </>
  );
}

export const ComparativeGauge = defineInstrument<ComparativeGaugeProps>("ComparativeGauge", { width: W_CG }, ComparativeGaugeBody);
