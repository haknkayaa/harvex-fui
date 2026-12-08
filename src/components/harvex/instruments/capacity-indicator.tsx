"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke, type Tone } from "../core/graphic";
import { Sequence, useActivation } from "../core/motion";
import { polar, r2, sectorPath } from "../core/math";
import { useHatch } from "../core/defs";
import { Arc, CenterReadout, DataArc, RadialTicks } from "../radial/radial";
import { defineInstrument } from "./base";

export interface CapacityAllocation {
  label: string;
  value: number;
  tone?: Tone;
  /** Render as reserved (hatched) capacity. */
  reserved?: boolean;
}

export interface CapacityIndicatorProps {
  allocations: CapacityAllocation[];
  capacity: number;
  unit?: string;
  segments?: number;
  label?: string;
}

const START = -104;
const END = 104;
const DEFAULT_TONES: Tone[] = ["accent", "ink", "ink-2", "ink-3"];

/**
 * Segmented capacity: one wide segmented arc partitioned by allocation, with
 * boundary callouts leading to an asymmetric label column.
 */
const W_CapacityIndicator = 420;
const H_CAP = 230;

function CapacityIndicatorBody({ allocations, capacity, unit = "TB", segments = 52, label = "CAPACITY" }: CapacityIndicatorProps) {
  const W = W_CapacityIndicator;
  const H = H_CAP;
  const cx = 210;
  const cy = 168;
  const R = 128;
  const sw = useStroke();
  const act = useActivation();
  const hatch = useHatch({ tone: "ink-3", spacing: 2.2 });
  const used = allocations.reduce((a, b) => a + b.value, 0);
  const span = (END - START) / segments;
  // Segment → allocation index.
  const bounds: number[] = [];
  let acc = 0;
  for (const a of allocations) {
    acc += a.value;
    bounds.push((acc / capacity) * segments);
  }
  const owner = (i: number) => bounds.findIndex((b) => i + 0.5 < b);
  const ri = R - 9;
  const ro = R + 9;
  return (
    <>
      {hatch.def}
      <Sequence mode="sweep" stagger={80} origin={[cx, cy]}>
        <Arc cx={cx} cy={cy} r={ro + 6} start={START} end={END} tone="ink-3" ends="tick-in" endLength={4} />
        <RadialTicks cx={cx} cy={cy} r={ro + 6} start={START} end={END} count={segments / 2 + 1} every={13} length={2} majorLength={5} orientation="out" tone="ink-4" majorTone="ink-2" />
        <DataArc cx={cx} cy={cy} r={ri - 10} value={used} max={capacity} start={START} end={END} thickness={1.5} tone="ink-2" marker />
      </Sequence>
      {Array.from({ length: segments }, (_, i) => {
        const a0 = START + i * span + 0.7;
        const a1 = START + (i + 1) * span - 0.7;
        const o = owner(i);
        const alloc = o >= 0 ? allocations[o] : null;
        const fill = !alloc ? tone("ink-5") : alloc.reserved ? hatch.fill : tone(alloc.tone ?? DEFAULT_TONES[o % DEFAULT_TONES.length]);
        return (
          <g key={i} {...act(i, 16)}>
            <path d={sectorPath(cx, cy, ri, ro, a0, a1)} fill={fill} stroke={alloc?.reserved ? tone("ink-3") : "none"} strokeWidth={sw("hair")} />
          </g>
        );
      })}
      {/* Callouts: allocations left of top go to the left column, the rest right. */}
      {(() => {
        let li = 0;
        let ri2 = 0;
        return allocations.map((a, i) => {
          const startSeg = i === 0 ? 0 : bounds[i - 1];
          const mid = START + ((startSeg + bounds[i]) / 2) * span;
          const [px, py] = polar(cx, cy, ro + 2, mid);
          const left = mid < 0;
          const row = left ? li++ : ri2++;
          const ty = 26 + row * 40;
          const [ex] = polar(cx, cy, ro + 16, mid);
          const elbowX = left ? Math.min(ex, cx - ro - 14) : Math.max(ex, cx + ro + 14);
          const tx = left ? 8 : W - 8;
          const pct = (a.value / capacity) * 100;
          return (
            <g key={a.label}>
              <path d={`M${r2(px)} ${r2(py)}L${r2(elbowX)} ${r2(ty)}H${tx}`} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />
              <circle cx={px} cy={py} r={1.2} fill={tone("ink")} />
              <text x={tx} y={ty - 4} textAnchor={left ? "start" : "end"} {...labelProps(5.5, "ink-3", 0.16)}>
                {String(i + 1).padStart(2, "0")} {a.label}
              </text>
              <text x={tx} y={ty + 10} textAnchor={left ? "start" : "end"} {...labelProps(9, "ink", 0.02)}>
                {a.value.toFixed(1)}
                <tspan fill={tone("ink-3")} fontSize={5.5}> {unit} · {pct.toFixed(0)}%</tspan>
              </text>
            </g>
          );
        });
      })()}
      <CenterReadout x={cx} y={cy - 18} value={(used / capacity) * 100} digits={1} unit="%" size={28} label={label} sublabel={`${used.toFixed(1)} / ${capacity} ${unit}`} />
      <g transform={`translate(${cx - 62} ${H - 8})`}>
        {allocations.map((a, i) => (
          <g key={a.label} transform={`translate(${i * 32} 0)`}>
            <rect x={0} y={-5} width={5} height={5} fill={a.reserved ? hatch.fill : tone(a.tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length])} stroke={a.reserved ? tone("ink-3") : "none"} strokeWidth={sw("hair")} />
            <text x={8} y={-2.5} dominantBaseline="central" {...labelProps(5, "ink-3")}>
              {String(i + 1).padStart(2, "0")}
            </text>
          </g>
        ))}
      </g>
    </>
  );
}

export const CapacityIndicator = defineInstrument<CapacityIndicatorProps>("CapacityIndicator", { width: W_CapacityIndicator, height: H_CAP }, CapacityIndicatorBody);
