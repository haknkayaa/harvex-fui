"use client";

import * as React from "react";
import { labelProps, tone, useStroke } from "../core/graphic";
import { Sequence, Spin, useAngleTween } from "../core/motion";
import { polar } from "../core/math";
import { AngularIndicator, ArcTrack, DashedRing, DegreeScale, RadialMarkers, RadialSector, RadialTicks } from "../radial/radial";
import { Crosshair } from "../geometry/geometry";
import { defineInstrument } from "./base";

export interface RotationalPositionProps {
  /** Measured shaft angle, degrees. */
  angle: number;
  /** Commanded angle, degrees. */
  target?: number;
  rpm?: number;
  /** Index marks on the rotor. */
  indexMarks?: number;
  /** Electrical phase labels at fixed positions. */
  phases?: string[];
  label?: string;
}

const W_RP = 300;

/** Rotor indicator: the disk turns inside a fixed scale; target bug, error span, phase datum. */
function RotationalPositionBody({ angle, target, rpm = 0, indexMarks = 6, phases = ["A", "B", "C"], label = "SHAFT POSITION" }: RotationalPositionProps) {
  const c = W_RP / 2;
  const sw = useStroke();
  const a = useAngleTween(angle, 800);
  const norm = ((angle % 360) + 360) % 360;
  const err = target !== undefined ? ((((target - angle) % 360) + 540) % 360) - 180 : 0;
  return (
    <>
      <Sequence mode="sweep" stagger={80}>
        <DegreeScale r={134} major={30} mid={10} minor={2} labelOffset={5} labelSize={6.5} />
        <RadialTicks r={140} count={360} length={1} tone="ink-5" orientation="out" />
        {target !== undefined ? (
          <RadialMarkers r={136} orientation="out" size={4} markers={[{ angle: target, shape: "tri", tone: "accent" }]} />
        ) : (
          <g />
        )}
      </Sequence>
      {/* Rotor */}
      <g transform={`rotate(${a} ${c} ${c})`}>
        <ArcTrack r={100} thickness={10} tone="ink-3" fill="ink-5" />
        <RadialSector r0={62} r1={95} start={-5} end={5} hatch tone="ink-2" edges="radial" />
        <RadialMarkers r={95} orientation="in" size={3.4} markers={Array.from({ length: indexMarks }, (_, i) => ({ angle: (360 / indexMarks) * i, shape: "tri" as const, tone: i === 0 ? ("accent" as const) : ("ink-2" as const) }))} />
        <RadialTicks r={105} count={indexMarks * 12} length={10} every={2} majorLength={10} tone="ink-5" majorTone="ink-4" />
        <circle cx={c} cy={c} r={44} fill="none" stroke={tone("ink-3")} strokeWidth={sw("fine")} />
        {Array.from({ length: 5 }, (_, i) => {
          const [x, y] = polar(c, c, 28, i * 72 + 36);
          return <circle key={i} cx={x} cy={y} r={3} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />;
        })}
      </g>
      {rpm > 0 && (
        <Spin period={Math.max(4, 600 / rpm)} cx={c} cy={c}>
          <DashedRing r={114} dash={6} gap={10} tone="ink-4" weight="hair" />
        </Spin>
      )}
      {target !== undefined && Math.abs(err) > 0.05 && (
        <AngularIndicator r={113} from={angle} to={angle + err} label={`Δ${err > 0 ? "+" : "−"}${Math.abs(err).toFixed(1)}°`} tone="accent" extend={4} labelRadius={113} labelAt="end" />
      )}
      {phases.map((p, i) => {
        const [x, y] = polar(c, c, 54, (360 / phases.length) * i);
        return (
          <text key={p} x={x} y={y} textAnchor="middle" dominantBaseline="central" {...labelProps(6, "ink-3", 0.1)}>
            {p}
          </text>
        );
      })}
      <Crosshair x={c} y={c} size={8} gap={2.5} tone="ink-3" />
      <text x={8} y={14} {...labelProps(5.5, "ink-3", 0.18)}>
        {label}
      </text>
      <text x={8} y={28} {...labelProps(11, "ink", 0.02)}>
        {norm.toFixed(1).padStart(5, "0")}°
      </text>
      {target !== undefined && (
        <>
          <text x={W_RP - 8} y={14} textAnchor="end" {...labelProps(5.5, "accent", 0.18)}>
            COMMAND
          </text>
          <text x={W_RP - 8} y={28} textAnchor="end" {...labelProps(11, "ink-2", 0.02)}>
            {(((target % 360) + 360) % 360).toFixed(1).padStart(5, "0")}°
          </text>
        </>
      )}
      <text x={W_RP - 8} y={W_RP - 22} textAnchor="end" {...labelProps(5.5, "ink-3", 0.18)}>
        ROTOR SPEED
      </text>
      <text x={W_RP - 8} y={W_RP - 8} textAnchor="end" {...labelProps(11, "ink", 0.02)}>
        {rpm.toLocaleString("en-US")}
        <tspan fontSize={6} fill={tone("accent")}> RPM</tspan>
      </text>
    </>
  );
}

export const RotationalPosition = defineInstrument<RotationalPositionProps>("RotationalPosition", { width: W_RP }, RotationalPositionBody);
