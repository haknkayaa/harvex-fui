"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke } from "../core/graphic";
import { Sequence } from "../core/motion";
import { mean, radialLine } from "../core/math";
import { useHatch } from "../core/defs";
import { ArcTrack, CenterReadout, DataArc, DegreeScale, RadialTicks } from "../radial/radial";
import { defineInstrument } from "./base";

export interface DiagnosticChannel {
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  /** Warning and alarm limits in data units (upper bound). */
  warn?: number;
  alarm?: number;
  digits?: number;
}

export interface DiagnosticRingsProps {
  channels: DiagnosticChannel[];
  label?: string;
}

/** Rings run from 9 o'clock clockwise to 6 o'clock; the bottom-left quadrant holds the labels. */
const START = 270;
const END = 540;

/**
 * Multi-ring diagnostic: one ring per channel, normalised to its own range,
 * with hatched alarm bands and labels stacked in the open quadrant.
 */
const W_DiagnosticRings = 300;

function DiagnosticRingsBody({ channels, label = "SYSTEM INTEGRITY" }: DiagnosticRingsProps) {
  const W = W_DiagnosticRings;
  const c = 150;
  const sw = useStroke();
  const hatch = useHatch({ tone: "alert", spacing: 2.2 });
  const outer = 124;
  const pitch = Math.min(17, 70 / Math.max(1, channels.length));
  const health = channels.map((ch) => {
    const lim = ch.alarm ?? ch.max ?? 100;
    return ch.value >= lim ? 0 : ch.warn !== undefined && ch.value >= ch.warn ? 0.6 : 1;
  });
  const integrity = mean(health) * 100;
  return (
    <>
      {hatch.def}
      <Sequence mode="sweep" stagger={70}>
        <DegreeScale r={outer + 14} start={START} end={END} valueRange={[0, 100]} major={25} mid={5} minor={1} lengths={[6, 3.5, 2]} orientation="out" labelOffset={4} labelSize={6} format={(v) => `${v}`} />
        <RadialTicks r={outer + 10} start={START} end={END} step={1} length={1} tone="ink-5" />
        {channels.map((ch, i) => {
          const r = outer - i * pitch;
          const min = ch.min ?? 0;
          const max = ch.max ?? 100;
          const toA = (v: number) => START + ((v - min) / (max - min)) * (END - START);
          const state = health[i];
          return (
            <g key={ch.label}>
              <ArcTrack r={r} thickness={4.5} start={START} end={END} tone="ink-4" />
              {ch.alarm !== undefined && <ArcTrack r={r} thickness={4.5} start={toA(ch.alarm)} end={END} fill="hatch" tone="alert" caps={false} weight="hair" opacity={0.75} />}
              {ch.warn !== undefined && <path d={radialLine(c, c, r - 5, r + 5, toA(ch.warn))} stroke={tone("warn")} strokeWidth={sw("light")} />}
              <DataArc r={r} value={ch.value} min={min} max={max} start={START} end={END} thickness={4.5} track={false} tone={state === 1 ? (i === 0 ? "accent" : "ink-2") : state > 0 ? "warn" : "alert"} />
            </g>
          );
        })}
      </Sequence>
      {/* Labels at each ring's 6 o'clock terminus, right-aligned into the open quadrant. */}
      {channels.map((ch, i) => {
        const r = outer - i * pitch;
        const y = c + r;
        const state = health[i];
        return (
          <g key={ch.label}>
            <text x={c - 6} y={y - 1} textAnchor="end" dominantBaseline="central" {...labelProps(5.5, "ink-3", 0.16)}>
              {ch.label}
            </text>
            <text x={c - 60} y={y - 1} textAnchor="end" dominantBaseline="central" {...labelProps(7, state === 1 ? "ink" : state > 0 ? "warn" : "alert", 0.02)}>
              {ch.value.toFixed(ch.digits ?? 1)}
              <tspan fontSize={5} fill={tone("ink-3")}>
                {" "}
                {ch.unit ?? ""}
              </tspan>
            </text>
          </g>
        );
      })}
      <CenterReadout value={integrity} digits={1} unit="%" size={22} label={label} sublabel={`${channels.length} CH · ${health.filter((h) => h < 1).length} FLAGGED`} y={144} />
    </>
  );
}

export const DiagnosticRings = defineInstrument<DiagnosticRingsProps>("DiagnosticRings", { width: W_DiagnosticRings }, DiagnosticRingsBody);
