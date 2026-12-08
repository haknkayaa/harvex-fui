"use client";

import * as React from "react";
import { Graphic, labelProps } from "../core/graphic";
import { Sequence } from "../core/motion";
import { pad } from "../core/math";
import {
  AngularIndicator,
  Arc,
  CenterReadout,
  DegreeScale,
  FragmentedRing,
  RadialMarkers,
  RadialPointer,
  RadialSector,
  RadialTicks,
} from "../radial/radial";
import { defineInstrument } from "./base";

export interface BearingTarget {
  bearing: number;
  label: string;
}

export interface PrecisionAngularScaleProps {
  /** Current heading in degrees (0–360). */
  heading: number;
  /** Rate of turn in °/s, drawn as a lead arc. */
  rate?: number;
  /** Absolute bearings of tracked references. */
  targets?: BearingTarget[];
  /** Field of view centred on the lubber line, degrees. */
  fov?: number;
  label?: string;
  sublabel?: string;
}

/**
 * Compass-card instrument: the 360° card rotates under a fixed lubber line,
 * with a ×9 vernier sub-scale magnifying ±10° around the heading.
 */
const W_PrecisionAngularScale = 320;

function PrecisionAngularScaleBody({
  heading,
  rate = 0,
  targets = [],
  fov = 48,
  label = "HEADING",
  sublabel = "MAG REF · DEV +2.4°"
}: PrecisionAngularScaleProps) {
  const W = W_PrecisionAngularScale;
  const c = W / 2;
  const h = ((heading % 360) + 360) % 360;
  const rateSpan = Math.max(-50, Math.min(50, rate * 10));
  return (
    <>
      <Sequence mode="sweep" stagger={90}>
        <FragmentedRing r={153} varied seed={4} fragments={11} coverage={0.62} tone="ink-3" />
        <g>
          {/* Card: rotates under the fixed lubber line. */}
          <DegreeScale r={131} major={30} mid={10} minor={2} rotate={-h} labelMode="radial" labelOffset={4} labelSize={7} format={(v) => (v % 90 === 0 ? ["N", "E", "S", "W"][v / 90] : String(v / 10).padStart(2, "0"))} />
          <Arc r={132} tone="ink-4" weight="hair" />
        </g>
        <RadialMarkers r={134} orientation="out" size={3.4} markers={targets.map((t) => ({ angle: t.bearing - h, label: t.label, shape: "tri" as const, tone: "accent" as const }))} labelOffset={1} />
        {rateSpan !== 0 && (
          <AngularIndicator r={108} from={0} to={rateSpan} label={`${rate > 0 ? "+" : ""}${rate.toFixed(2)}°/s`} tone="accent-2" extend={3} labelRadius={108} labelAt="end" />
        )}
        <g>
          {/* Vernier: ±10° around the heading magnified onto an 80° arc. */}
          <Arc r={98} start={-44} end={44} tone="ink-3" weight="hair" ends="tick-out" endLength={5} />
          <DegreeScale r={98} start={-40} end={40} valueRange={[h - 10, h + 10]} major={5} mid={1} minor={0.5} lengths={[6, 4, 2]} orientation="in" labelOffset={3.5} labelSize={5.5} format={(v) => pad(((v % 360) + 360) % 360, 3)} majorTone="ink-2" />
        </g>
        <RadialTicks r={76} count={72} length={1.6} tone="ink-4" orientation="out" />
        <RadialSector r0={30} r1={76} start={-fov / 2} end={fov / 2} fillOpacity={0.05} edges="radial" tone="ink-3" weight="hair" />
        <RadialPointer angle={0} r1={129} variant="notch" width={4} tone="accent" />
      </Sequence>
      <CenterReadout value={h} digits={1} padTo={3} unit="°" size={26} label={label} sublabel={sublabel} y={c + 8} />
      <text x={6} y={W - 8} {...labelProps(6, "ink-3", 0.2)}>
        FOV {fov}° · VERNIER ×4
      </text>
    </>
  );
}

export const PrecisionAngularScale = defineInstrument<PrecisionAngularScaleProps>("PrecisionAngularScale", { width: W_PrecisionAngularScale, title: (p) => `${p.label ?? "HEADING"} ${p.heading.toFixed(1)}°` }, PrecisionAngularScaleBody);
