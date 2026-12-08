"use client";

import * as React from "react";
import { labelProps, tone, useStroke } from "../core/graphic";
import { ScanSweep, Sequence } from "../core/motion";
import { polar, r2 } from "../core/math";
import { DegreeScale, PolarGrid, RadialHistogram, RadialSector } from "../radial/radial";
import { defineInstrument } from "./base";

export interface PolarPoint {
  /** Degrees, 0 = north, clockwise. */
  bearing: number;
  range: number;
  /** Relative weight (size). */
  weight?: number;
}

export interface PolarDistributionMapProps {
  points: PolarPoint[];
  maxRange: number;
  unit?: string;
  /** Bearing bins for the outer density ring. */
  bins?: number;
  /** Show a rotating acquisition sweep (motion only). */
  scan?: boolean;
  label?: string;
}

const W_PD = 300;

/** Range/bearing distribution with an outer bearing-density histogram and the densest sector called out. */
function PolarDistributionMapBody({ points, maxRange, unit = "km", bins = 36, scan = false, label = "CONTACT DISTRIBUTION" }: PolarDistributionMapProps) {
  const c = W_PD / 2;
  const R = 106;
  const sw = useStroke();
  const counts = new Array(bins).fill(0);
  for (const p of points) counts[Math.floor((((p.bearing % 360) + 360) % 360) / (360 / bins)) % bins]++;
  const maxBin = counts.reduce((best, v, i) => (v > counts[best] ? i : best), 0);
  const binA = 360 / bins;
  const ringStep = maxRange / 4;
  const [calloutX, calloutY] = polar(c, c, R + 40, maxBin * binA + binA / 2);
  const right = calloutX > c;
  return (
    <>
      <Sequence mode="sweep" stagger={80}>
        <PolarGrid r={R} rings={[1, 2, 3, 4].map((k) => k * ringStep)} max={maxRange} spokes={12} format={(v) => `${Math.round(v)}${v === maxRange ? unit : ""}`} ringLabelAngle={4} />
        <DegreeScale r={R + 4} major={30} mid={10} minor={5} lengths={[5, 3, 1.5]} orientation="out" labels={false} />
        <RadialHistogram r0={R + 12} r1={R + 30} values={counts} barWidth={0.7} tone="ink-3" threshold={counts[maxBin]} thresholdTone="accent" />
      </Sequence>
      <RadialSector r0={0} r1={R} start={maxBin * binA} end={(maxBin + 1) * binA} fillOpacity={0.07} edges="radial" tone="accent" weight="hair" />
      {scan && <ScanSweep r1={R} angle={maxBin * binA} trail={28} period={8} tone="ink-3" />}
      {points.map((p, i) => {
        const [x, y] = polar(c, c, (Math.min(p.range, maxRange) / maxRange) * R, p.bearing);
        const s = 1.2 + (p.weight ?? 0.5) * 2;
        const hot = Math.floor((((p.bearing % 360) + 360) % 360) / binA) === maxBin;
        return <path key={i} d={`M${r2(x - s)} ${r2(y)}h${r2(s * 2)}M${r2(x)} ${r2(y - s)}v${r2(s * 2)}`} stroke={tone(hot ? "accent" : "ink-2")} strokeWidth={sw(hot ? "fine" : "hair")} />;
      })}
      {[0, 90, 180, 270].map((a, i) => {
        const [x, y] = polar(c, c, R + 38, a);
        return (
          <text key={a} x={x} y={y} textAnchor="middle" dominantBaseline="central" {...labelProps(6.5, "ink-2", 0.1)}>
            {["000", "090", "180", "270"][i]}
          </text>
        );
      })}
      <text x={right ? W_PD - 6 : 6} y={calloutY < c ? 14 : W_PD - 22} textAnchor={right ? "end" : "start"} {...labelProps(5.5, "ink-3", 0.18)}>
        PEAK SECTOR {String(Math.round(maxBin * binA)).padStart(3, "0")}–{String(Math.round((maxBin + 1) * binA)).padStart(3, "0")}°
      </text>
      <text x={right ? W_PD - 6 : 6} y={calloutY < c ? 26 : W_PD - 10} textAnchor={right ? "end" : "start"} {...labelProps(9, "accent", 0.02)}>
        {counts[maxBin]}
        <tspan fontSize={5.5} fill={tone("ink-3")}> / {points.length} CONTACTS</tspan>
      </text>
      <text x={6} y={calloutY < c ? W_PD - 8 : 14} {...labelProps(5.5, "ink-3", 0.2)}>
        {label}
      </text>
    </>
  );
}

export const PolarDistributionMap = defineInstrument<PolarDistributionMapProps>("PolarDistributionMap", { width: W_PD }, PolarDistributionMapBody);
