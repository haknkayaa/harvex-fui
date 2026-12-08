"use client";

import * as React from "react";
import { labelProps, tone, useStroke } from "../core/graphic";
import { Sequence, useDrawOn } from "../core/motion";
import { clamp, mean, polar, r2, std } from "../core/math";
import { AngularIndicator, Arc, CenterReadout, DegreeScale, RadialHistogram, RadialMarkers, RadialPointer } from "../radial/radial";
import { defineInstrument } from "./base";

export interface RadialDistributionProps {
  /** Raw samples; binned over `domain`. */
  samples: number[];
  domain: [number, number];
  bins?: number;
  unit?: string;
  label?: string;
  /** Percentiles to mark (0–100). */
  percentiles?: number[];
}

const START = -135;
const END = 135;
const W_RD = 300;

function quantile(sorted: number[], p: number) {
  if (!sorted.length) return 0;
  const i = clamp((p / 100) * (sorted.length - 1), 0, sorted.length - 1);
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

/**
 * Distribution wrapped on a 270° value axis: histogram bars, cumulative
 * curve (radius = CDF), mean needle, ±1σ span and percentile flags.
 */
function RadialDistributionBody({ samples, domain, bins = 40, unit = "ms", label = "LATENCY", percentiles = [50, 95, 99] }: RadialDistributionProps) {
  const c = W_RD / 2;
  const r0 = 66;
  const r1 = 122;
  const sw = useStroke();
  const draw = useDrawOn();
  const [d0, d1] = domain;
  const counts = new Array(bins).fill(0);
  for (const s of samples) {
    const k = Math.floor(((s - d0) / (d1 - d0)) * bins);
    if (k >= 0 && k < bins) counts[k]++;
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const mu = mean(samples);
  const sigma = std(samples);
  const toA = (v: number) => START + clamp((v - d0) / (d1 - d0), 0, 1) * (END - START);
  // Cumulative distribution as a polar curve between r0 and r1.
  let cum = 0;
  const cdf = counts.map((n, i) => {
    cum += n;
    return polar(c, c, r0 + (r1 - r0) * (cum / Math.max(1, samples.length)), START + ((i + 1) / bins) * (END - START));
  });
  const cdfD = [polar(c, c, r0, START), ...cdf].map((p, i) => `${i ? "L" : "M"}${r2(p[0])} ${r2(p[1])}`).join("");
  const pv = percentiles.map((p) => ({ p, v: quantile(sorted, p) }));
  const top = pv[pv.length - 1];
  return (
    <>
      <Sequence mode="sweep" stagger={80}>
        <DegreeScale r={r1 + 8} start={START} end={END} valueRange={domain} major={(d1 - d0) / 6} mid={(d1 - d0) / 30} minor={(d1 - d0) / 60} orientation="out" labelOffset={4} labelSize={6} format={(v) => `${Math.round(v)}`} />
        <Arc r={r0 - 2} start={START} end={END} tone="ink-3" ends="tick-out" endLength={r1 - r0 + 6} weight="hair" />
        <Arc r={(r0 + r1) / 2} start={START} end={END} tone="ink-5" dash="1 2" weight="hair" />
      </Sequence>
      <RadialHistogram r0={r0} r1={r1} values={counts} start={START} end={END} barWidth={0.42} tone="ink-4" threshold={Infinity} />
      <path d={cdfD} fill="none" stroke={tone("ink")} strokeWidth={sw("fine")} {...draw(2, 1600)} />
      <AngularIndicator r={r0 - 12} from={toA(mu - sigma)} to={toA(mu + sigma)} label="±1σ" tone="ink-2" extend={3} />
      <RadialPointer angle={toA(mu)} r0={r0 - 6} r1={r1 + 4} variant="split" hub={false} tone="accent" />
      <RadialMarkers
        r={r1 + 28}
        orientation="in"
        size={3}
        labelOffset={-14}
        markers={pv.map(({ p, v }, i) => ({ angle: toA(v), label: `P${p}`, shape: "tri" as const, tone: i === pv.length - 1 ? ("accent" as const) : ("ink-2" as const) }))}
      />
      <CenterReadout value={top.v} digits={1} unit={unit} size={22} label={`${label} P${top.p}`} sublabel={`μ ${mu.toFixed(1)} · σ ${sigma.toFixed(1)}`} y={c + 2} />
      <text x={c} y={c + 70} textAnchor="middle" {...labelProps(5.5, "ink-3", 0.16)}>
        N={samples.length} · {bins} BINS
      </text>
    </>
  );
}

export const RadialDistribution = defineInstrument<RadialDistributionProps>("RadialDistribution", { width: W_RD }, RadialDistributionBody);
