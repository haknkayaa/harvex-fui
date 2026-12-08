"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke } from "../core/graphic";
import { Sequence } from "../core/motion";
import { arcPath, clamp, polar, r2 } from "../core/math";
import { Arc, CenterReadout, RadialHistogram, RadialLabel, RadialTicks } from "../radial/radial";
import { defineInstrument } from "./base";

export interface CircularSpectrumProps {
  /** Primary channel magnitudes in dB, low → high frequency. */
  bins: number[];
  /** Optional secondary channel drawn inward (e.g. right vs left). */
  secondary?: number[];
  /** Peak-hold values (same length as bins). */
  peaks?: number[];
  floor?: number;
  ceiling?: number;
  /** Frequency span in Hz (log-spaced bins). */
  range?: [number, number];
  label?: string;
}

const START = 18;
const END = 342;

const fmtHz = (f: number) => (f >= 1000 ? `${(f / 1000).toFixed(f >= 10000 ? 0 : 1)}k` : `${Math.round(f)}`);

/** Log-frequency spectrum wrapped around a 324° arc; the top gap carries the title. */
const W_CircularSpectrum = 300;

function CircularSpectrumBody({ bins, secondary, peaks, floor = -72, ceiling = 0, range = [20, 20000], label = "SPECTRUM" }: CircularSpectrumProps) {
  const W = W_CircularSpectrum;
  const c = 150;
  const r0 = 66;
  const r1 = 128;
  const sw = useStroke();
  const toK = (db: number) => clamp((db - floor) / (ceiling - floor), 0, 1);
  const n = bins.length;
  const bin = (END - START) / n;
  const peakIdx = bins.reduce((best, v, i) => (v > bins[best] ? i : best), 0);
  const peakHz = range[0] * Math.pow(range[1] / range[0], (peakIdx + 0.5) / n);
  const decades = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].filter((f) => f >= range[0] && f <= range[1]);
  const fToA = (f: number) => START + (Math.log(f / range[0]) / Math.log(range[1] / range[0])) * (END - START);
  const dbRings = [-60, -48, -36, -24, -12, 0].filter((d) => d > floor && d <= ceiling);
  let peakD = "";
  if (peaks)
    peaks.forEach((p, i) => {
      const r = r0 + (r1 - r0) * toK(p);
      const a = START + bin * (i + 0.5);
      peakD += arcPath(c, c, r, a - bin * 0.4, a + bin * 0.4);
    });
  const [pa, pb] = polar(c, c, r1 + 3, START + bin * (peakIdx + 0.5));
  return (
    <>
      <Sequence mode="sweep" stagger={80}>
        <g>
          {dbRings.map((d) => (
            <path key={d} d={arcPath(c, c, r0 + (r1 - r0) * toK(d), START, END)} fill="none" stroke={tone(d === 0 ? "ink-3" : "ink-5")} strokeWidth={sw("hair")} strokeDasharray={d === 0 ? undefined : "1 2"} />
          ))}
        </g>
        <Arc r={r0} start={START} end={END} tone="ink-3" ends="tick-out" endLength={r1 - r0} />
        <RadialTicks r={r1 + 8} start={START} end={END} count={n + 1} length={1.5} tone="ink-5" orientation="out" />
        <g>
          {decades.map((f) => {
            const a = fToA(f);
            const [x1, y1] = polar(c, c, r1 + 8, a);
            const [x2, y2] = polar(c, c, r1 + 14, a);
            return <line key={f} x1={r2(x1)} y1={r2(y1)} x2={r2(x2)} y2={r2(y2)} stroke={tone("ink-2")} strokeWidth={sw("fine")} />;
          })}
          {decades.map((f) => (
            <RadialLabel key={f} r={r1 + 20} angle={fToA(f)} text={fmtHz(f)} mode="upright" size={5.5} tone="ink-2" />
          ))}
        </g>
      </Sequence>
      <RadialHistogram r0={r0 + 1} r1={r1} values={bins.map(toK)} max={1} start={START} end={END} barWidth={0.56} tone="ink-2" threshold={toK(bins[peakIdx]) - 0.12} thresholdTone="accent" />
      {peakD && <path d={peakD} fill="none" stroke={tone("ink-2")} strokeWidth={sw("hair")} />}
      {secondary && <RadialHistogram r0={r0 - 6} r1={r0 - 6 - 30} values={secondary.map(toK)} max={1} start={START} end={END} lines tone="ink-3" weight="fine" />}
      {dbRings.map((d) => {
        const [x, y] = polar(c, c, r0 + (r1 - r0) * toK(d), START - 3);
        return (
          <text key={d} x={x} y={y} textAnchor="end" dominantBaseline="central" {...labelProps(4.8, "ink-3", 0.02)}>
            {d}
          </text>
        );
      })}
      <circle cx={pa} cy={pb} r={1.6} fill={tone("accent")} />
      <text x={c} y={8} textAnchor="middle" {...labelProps(5.5, "ink-2", 0.24)}>
        {label}
      </text>
      <CenterReadout value={peakHz} digits={0} unit="Hz" size={17} label="PEAK" sublabel={`${bins[peakIdx].toFixed(1)} dB`} />
    </>
  );
}

export const CircularSpectrum = defineInstrument<CircularSpectrumProps>("CircularSpectrum", { width: W_CircularSpectrum }, CircularSpectrumBody);
