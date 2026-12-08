"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke } from "../core/graphic";
import { Sequence, useDrawOn } from "../core/motion";
import { arcPath, clamp, polar, r2 } from "../core/math";
import { Arc, CenterReadout, DegreeScale, RadialGrid, RadialLabel } from "../radial/radial";
import { defineInstrument } from "./base";

export interface PolarChannel {
  label: string;
  /** Samples, oldest first. */
  values: number[];
  min?: number;
  max?: number;
  unit?: string;
  /** Threshold (data units) drawn as a dashed arc inside the band. */
  limit?: number;
}

export interface PolarChannelMonitorProps {
  channels: PolarChannel[];
  /** Time window shown, seconds (labels the time spokes). */
  window?: number;
  label?: string;
}

const START = -150;
const END = 150;

function Trace({ ch, r0, r1, index }: { ch: PolarChannel; r0: number; r1: number; index: number }) {
  const sw = useStroke();
  const draw = useDrawOn();
  const min = ch.min ?? Math.min(...ch.values);
  const max = ch.max ?? Math.max(...ch.values);
  const n = ch.values.length;
  const pts = ch.values.map((v, i) => {
    const a = START + ((END - START) * i) / Math.max(1, n - 1);
    const k = clamp((v - min) / (max - min || 1), 0, 1);
    return polar(150, 150, r0 + (r1 - r0) * k, a);
  });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${r2(p[0])} ${r2(p[1])}`).join("");
  const last = pts[pts.length - 1];
  const hot = index === 0;
  const limitR = ch.limit !== undefined ? r0 + (r1 - r0) * clamp((ch.limit - min) / (max - min || 1), 0, 1) : null;
  return (
    <g>
      {limitR !== null && <path d={arcPath(150, 150, limitR, START, END)} fill="none" stroke={tone("warn")} strokeWidth={sw("hair")} strokeDasharray="1 2" />}
      <path d={d} fill="none" stroke={tone(hot ? "accent" : "ink-2")} strokeWidth={sw(hot ? "light" : "fine")} strokeLinejoin="round" {...draw(index, 1400)} />
      <circle cx={last[0]} cy={last[1]} r={1.8} fill={tone(hot ? "accent" : "ink")} />
    </g>
  );
}

/**
 * Multi-channel polar monitor: each channel owns a concentric band and its
 * history is traced around a 300° time axis (now = 5 o'clock end).
 */
const W_PolarChannelMonitor = 300;

function PolarChannelMonitorBody({ channels, window = 60, label = "CHANNELS" }: PolarChannelMonitorProps) {
  const W = W_PolarChannelMonitor;
  const outer = 132;
  const inner = 52;
  const band = (outer - inner) / Math.max(1, channels.length);
  const sw = useStroke();
  const head = channels[0];
  const headLast = head?.values[head.values.length - 1] ?? 0;
  return (
    <>
      <Sequence mode="sweep" stagger={80}>
        <RadialGrid r0={inner} r1={outer} rings={channels.length} spokes={10} start={START} end={END} tone="ink-5" />
        <DegreeScale r={outer + 4} start={START} end={END} valueRange={[-window, 0]} major={window / 5} mid={window / 10} minor={window / 30} orientation="out" labelOffset={4} labelSize={6} format={(v) => (v === 0 ? "NOW" : `${v}s`)} />
        <Arc r={inner - 4} start={START} end={END} tone="ink-3" ends="tick-out" endLength={4} />
      </Sequence>
      {channels.map((ch, i) => {
        const r1 = outer - band * i - 2;
        const r0 = r1 - band + 4;
        return (
          <g key={ch.label}>
            <Trace ch={ch} r0={r0} r1={r1} index={i} />
            <RadialLabel r={(r0 + r1) / 2} angle={START - 6} text={ch.label} mode="tangent" size={5.5} anchor="end" tone={i === 0 ? "accent" : "ink-3"} />
          </g>
        );
      })}
      {/* Channel legend in the open sector. */}
      <g>
        {channels.map((ch, i) => {
          const v = ch.values[ch.values.length - 1];
          const y = 236 + i * 9;
          return (
            <g key={ch.label}>
              <line x1={118} y1={y} x2={124} y2={y} stroke={tone(i === 0 ? "accent" : "ink-2")} strokeWidth={sw("light")} />
              <text x={128} y={y} dominantBaseline="central" {...labelProps(5.5, "ink-3", 0.14)}>
                {ch.label}
              </text>
              <text x={186} y={y} textAnchor="end" dominantBaseline="central" {...labelProps(6, "ink", 0.02)}>
                {v.toFixed(1)}
                {ch.unit ? ` ${ch.unit}` : ""}
              </text>
            </g>
          );
        })}
      </g>
      <CenterReadout value={headLast} digits={1} unit={head?.unit} size={20} label={head?.label} sublabel={label} y={146} />
    </>
  );
}

export const PolarChannelMonitor = defineInstrument<PolarChannelMonitorProps>("PolarChannelMonitor", { width: W_PolarChannelMonitor }, PolarChannelMonitorBody);
