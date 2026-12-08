"use client";

import * as React from "react";
import { labelProps, tone, useStroke } from "../core/graphic";
import { Sequence, SignalPulse } from "../core/motion";
import { r2 } from "../core/math";
import { ConcentricRings, DegreeScale, OrbitalPath, RadialTicks, orbitPoint } from "../radial/radial";
import { defineInstrument } from "./base";

export interface OrbitingBody {
  id: string;
  label: string;
  /** Semi-major axis, 0–1 of the view radius. */
  a: number;
  /** View flattening (ry / rx), 0–1: lower reads as a more inclined orbit. */
  flatten?: number;
  /** Rotation of the orbit in the view, degrees. */
  tilt?: number;
  /** Phase along the orbit, degrees. */
  phase: number;
  /** Orbital period (display only). */
  period?: string;
  /** Range / altitude readout (display only). */
  range?: string;
}

export interface OrbitalDataViewProps {
  bodies: OrbitingBody[];
  /** Highlighted body id. */
  focus?: string;
  epoch?: string;
  label?: string;
}

const W_OD = 380;
const H_OD = 260;

/** Orbital plot with a data ledger: every body is linked by a leader to its row. */
function OrbitalDataViewBody({ bodies, focus, epoch = "T+00:42:18", label = "ORBITAL ELEMENTS" }: OrbitalDataViewProps) {
  const cx = 130;
  const cy = 132;
  const R = 112;
  const sw = useStroke();
  const ledgerX = 268;
  const rowH = Math.min(34, (H_OD - 50) / Math.max(1, bodies.length));
  return (
    <>
      <Sequence mode="sweep" stagger={70} origin={[cx, cy]}>
        <ConcentricRings cx={cx} cy={cy} r0={24} r1={R} count={6} fade alternate="1 3" />
        <DegreeScale cx={cx} cy={cy} r={R + 8} start={200} end={340} valueRange={[0, 140]} major={20} mid={10} minor={2} orientation="out" labelSize={5} labelOffset={3} format={(v) => `${v}°`} />
        <RadialTicks cx={cx} cy={cy} r={R + 8} start={-20} end={160} count={91} length={1.5} tone="ink-5" orientation="out" />
        <g>
          {bodies.map((b, i) => (
            <OrbitalPath
              key={b.id}
              cx={cx}
              cy={cy}
              rx={b.a * R}
              ry={b.a * R * (b.flatten ?? 0.42)}
              tilt={b.tilt ?? 0}
              position={b.phase}
              bodyRadius={b.id === focus ? 3 : 2}
              trail={b.id === focus ? 54 : 26}
              tone={b.id === focus ? "ink-2" : "ink-3"}
              weight={i === 0 ? "fine" : "hair"}
            />
          ))}
        </g>
      </Sequence>
      {/* Primary body */}
      <circle cx={cx} cy={cy} r={11} fill="var(--hx-bg, #07090C)" stroke={tone("ink-2")} strokeWidth={sw("fine")} />
      <path d={`M${cx - 11} ${cy}A11 11 0 0 0 ${cx + 11} ${cy}Z`} fill={tone("ink-4")} />
      <SignalPulse x={cx} y={cy} r={22} rings={2} tone="ink-3" />
      {/* Ledger */}
      <line x1={ledgerX - 8} y1={18} x2={ledgerX - 8} y2={H_OD - 14} stroke={tone("ink-4")} strokeWidth={sw("hair")} />
      <text x={ledgerX} y={14} {...labelProps(5.5, "ink-3", 0.2)}>
        {label}
      </text>
      {bodies.map((b, i) => {
        const [bx, by] = orbitPoint(cx, cy, b.a * R, b.a * R * (b.flatten ?? 0.42), b.tilt ?? 0, b.phase);
        const ry = 34 + i * rowH;
        const hot = b.id === focus;
        return (
          <g key={b.id}>
            <path d={`M${r2(bx)} ${r2(by)}L${r2(Math.max(bx + 8, ledgerX - 30))} ${r2(ry)}H${ledgerX - 10}`} fill="none" stroke={tone(hot ? "accent-2" : "ink-4")} strokeWidth={sw("hair")} />
            <rect x={ledgerX - 10} y={ry - 1.5} width={3} height={3} fill={tone(hot ? "accent" : "ink-3")} />
            <text x={ledgerX} y={ry} dominantBaseline="central" {...labelProps(7, hot ? "ink" : "ink-2", 0.08)}>
              {b.label}
            </text>
            <text x={W_OD - 4} y={ry} textAnchor="end" dominantBaseline="central" {...labelProps(5.5, hot ? "accent" : "ink-3", 0.06)}>
              {String(Math.round(((b.phase % 360) + 360) % 360)).padStart(3, "0")}°
            </text>
            <text x={ledgerX} y={ry + 9} {...labelProps(5, "ink-3", 0.1)}>
              {b.period ?? ""} {b.range ? `· ${b.range}` : ""}
            </text>
          </g>
        );
      })}
      <text x={8} y={H_OD - 8} {...labelProps(5.5, "ink-3", 0.2)}>
        EPOCH {epoch}
      </text>
    </>
  );
}

export const OrbitalDataView = defineInstrument<OrbitalDataViewProps>("OrbitalDataView", { width: W_OD, height: H_OD }, OrbitalDataViewBody);
