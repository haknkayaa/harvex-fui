"use client";

import * as React from "react";
import { labelProps, tone, useDefId, useStroke } from "../core/graphic";
import { Sequence } from "../core/motion";
import { clamp, polar, r2 } from "../core/math";
import { useHatch } from "../core/defs";
import { Arc, ArcTrack, DegreeScale, RadialLabel, RadialPointer } from "../radial/radial";
import { Crosshair, GeometryGrid } from "../geometry/geometry";
import { defineInstrument } from "./base";

export interface CalibrationAxis {
  label: string;
  /** Measured deviation. */
  value: number;
  /** Acceptable ± band. */
  tolerance: number;
  /** Scale extent ±. */
  range: number;
  unit?: string;
}

export interface CalibrationInstrumentProps {
  /** Three axes; the first two also drive the centre XY plot. */
  axes: [CalibrationAxis, CalibrationAxis, CalibrationAxis];
  label?: string;
}

const W_CI = 300;
const SPAN = 46;

/** Three-axis calibration: arc scales at 120° with tolerance bands, plus an XY deviation plot. */
function CalibrationInstrumentBody({ axes, label = "AXIS CALIBRATION" }: CalibrationInstrumentProps) {
  const c = W_CI / 2;
  const r = 118;
  const sw = useStroke();
  const hatch = useHatch({ tone: "ink-3", spacing: 2.4 });
  const clipId = useDefId("plot");
  const plotR = 58;
  const [ax, ay] = axes;
  const px = c + clamp(ax.value / ax.range, -1, 1) * plotR;
  const py = c - clamp(ay.value / ay.range, -1, 1) * plotR;
  const inTol = axes.map((a) => Math.abs(a.value) <= a.tolerance);
  const tolR = (ax.tolerance / ax.range) * plotR;
  return (
    <>
      {hatch.def}
      <defs>
        <clipPath id={clipId}>
          <circle cx={c} cy={c} r={plotR} />
        </clipPath>
      </defs>
      <Sequence mode="sweep" stagger={110}>
        {axes.map((a, i) => {
          const mid = i * 120;
          const toA = (v: number) => mid + clamp(v / a.range, -1, 1) * SPAN;
          const tolA = (a.tolerance / a.range) * SPAN;
          return (
            <g key={a.label}>
              <ArcTrack r={r} thickness={8} start={mid - SPAN} end={mid - tolA} fill="hatch" tone="ink-4" />
              <ArcTrack r={r} thickness={8} start={mid + tolA} end={mid + SPAN} fill="hatch" tone="ink-4" />
              <ArcTrack r={r} thickness={8} start={mid - tolA} end={mid + tolA} tone="ink-3" />
              <DegreeScale r={r + 6} start={mid - SPAN} end={mid + SPAN} valueRange={[-a.range, a.range]} major={a.range / 2} mid={a.range / 10} minor={a.range / 20} orientation="out" labelOffset={3} labelSize={5.5} format={(v) => (v === 0 ? "0" : `${v > 0 ? "+" : "−"}${Math.abs(v)}`)} />
              <RadialPointer angle={toA(a.value)} r0={r - 12} r1={r - 4} variant="notch" width={3.5} tone={inTol[i] ? "accent" : "alert"} />
              <path d={`M${r2(polar(c, c, r - 14, toA(a.value))[0])} ${r2(polar(c, c, r - 14, toA(a.value))[1])}L${r2(polar(c, c, r + 4, toA(a.value))[0])} ${r2(polar(c, c, r + 4, toA(a.value))[1])}`} stroke={tone(inTol[i] ? "accent" : "alert")} strokeWidth={sw("fine")} />
              <RadialLabel r={r + 26} angle={mid} text={`${a.label} AXIS`} mode="arc" size={6} tone="ink-2" />
              <RadialLabel r={r - 24} angle={mid} text={`${a.value >= 0 ? "+" : "−"}${Math.abs(a.value).toFixed(2)}${a.unit ?? ""}`} mode="upright" size={7.5} tone={inTol[i] ? "ink" : "alert"} />
            </g>
          );
        })}
        <g>
          <circle cx={c} cy={c} r={plotR} fill="none" stroke={tone("ink-4")} strokeWidth={sw("hair")} />
          <g clipPath={`url(#${clipId})`}>
            <GeometryGrid x={c - plotR} y={c - plotR} width={plotR * 2} height={plotR * 2} cell={plotR / 5} major={5} tone="ink-5" opacity={0.7} />
          </g>
          <circle cx={c} cy={c} r={tolR} fill="none" stroke={tone("ink-2")} strokeWidth={sw("fine")} strokeDasharray="2 1.5" />
          <Arc r={plotR + 4} start={-30} end={30} tone="ink-4" weight="hair" />
          <Arc r={plotR + 4} start={90} end={150} tone="ink-4" weight="hair" />
          <Arc r={plotR + 4} start={210} end={270} tone="ink-4" weight="hair" />
        </g>
      </Sequence>
      <Crosshair x={c} y={c} size={plotR} gap={tolR + 3} variant="gap" tone="ink-4" weight="hair" />
      <line x1={c} y1={c} x2={px} y2={py} stroke={tone("accent-2")} strokeWidth={sw("hair")} strokeDasharray="1 1.5" />
      <ellipse cx={px} cy={py} rx={7} ry={4.5} transform={`rotate(-28 ${r2(px)} ${r2(py)})`} fill="none" stroke={tone("accent")} strokeWidth={sw("hair")} />
      <Crosshair x={px} y={py} size={4} gap={1.2} tone="accent" variant="gap" />
      <text x={c + plotR - 2} y={c + plotR - 2} textAnchor="end" {...labelProps(5, "ink-3", 0.14)}>
        TOL ±{ax.tolerance}
      </text>
      <text x={8} y={W_CI - 8} {...labelProps(5.5, "ink-3", 0.2)}>
        {label} · {inTol.filter(Boolean).length}/3 IN TOLERANCE
      </text>
    </>
  );
}

export const CalibrationInstrument = defineInstrument<CalibrationInstrumentProps>("CalibrationInstrument", { width: W_CI }, CalibrationInstrumentBody);
