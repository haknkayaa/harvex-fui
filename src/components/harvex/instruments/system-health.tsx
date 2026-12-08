"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke, type Tone } from "../core/graphic";
import { Sequence, Spin } from "../core/motion";
import { polar, r2 } from "../core/math";
import { CenterReadout, DashedRing, FragmentedRing, RadialTicks, SegmentRing, SegmentedArc } from "../radial/radial";
import { TechSymbol } from "../symbols/symbols";
import { defineInstrument } from "./base";

export type SubsystemStatus = "ok" | "warn" | "fault" | "off";

export interface Subsystem {
  label: string;
  status: SubsystemStatus;
  /** 0–1 utilisation, shown as radial fill depth. */
  load: number;
}

export interface SystemHealthProps {
  subsystems: Subsystem[];
  /** 0–100 composite score. */
  score: number;
  label?: string;
}

const STATUS_TONE: Record<SubsystemStatus, Tone> = { ok: "ink-2", warn: "warn", fault: "alert", off: "ink-4" };
const STATUS_SYMBOL: Record<SubsystemStatus, string> = { ok: "state.nominal", warn: "state.degraded", fault: "state.fault", off: "state.offline" };

/** Layered health: subsystem segment ring → machined fragment ring → score arc → readout. */
const W_SystemHealth = 300;

function SystemHealthBody({ subsystems, score, label = "HEALTH INDEX" }: SystemHealthProps) {
  const W = W_SystemHealth;
  const c = 150;
  const sw = useStroke();
  const n = subsystems.length;
  const step = 360 / n;
  return (
    <>
      <Sequence mode="sweep" stagger={90}>
        <RadialTicks r={140} count={180} length={1.5} every={180 / n} majorLength={5} tone="ink-5" majorTone="ink-3" orientation="in" />
        <SegmentRing
          r={118}
          thickness={14}
          gap={3}
          rotate={-step / 2}
          segments={subsystems.map((s) => ({ value: s.status === "off" ? 0 : s.load, tone: STATUS_TONE[s.status] === "ink-2" ? "ink-2" : STATUS_TONE[s.status] }))}
        />
        <Spin period={90} reverse>
          <FragmentedRing r={96} varied seed={12} fragments={14} coverage={0.58} tone="ink-3" step={2} />
        </Spin>
        <DashedRing r={88} dash={0.6} gap={2.4} tone="ink-4" />
        <SegmentedArc r={74} thickness={7} segments={40} start={-135} end={135} value={score} gap={1.4} warnAt={101} />
      </Sequence>
      {subsystems.map((s, i) => {
        const a = i * step;
        const [sx, sy] = polar(c, c, 133, a);
        const [lx, ly] = polar(c, c, 101, a);
        const norm = ((a % 360) + 360) % 360;
        const flip = norm > 90 && norm < 270;
        return (
          <g key={s.label}>
            <TechSymbol name={STATUS_SYMBOL[s.status]} x={sx} y={sy} size={9} tone={STATUS_TONE[s.status] === "ink-2" ? "ink-2" : STATUS_TONE[s.status]} weight="fine" />
            <text
              x={r2(lx)}
              y={r2(ly)}
              textAnchor="middle"
              dominantBaseline="central"
              transform={`rotate(${r2(flip ? a + 180 : a)} ${r2(lx)} ${r2(ly)})`}
              {...labelProps(5, s.status === "ok" ? "ink-3" : STATUS_TONE[s.status], 0.18)}
            >
              {s.label} {s.status === "off" ? "—" : `${Math.round(s.load * 100)}`}
            </text>
          </g>
        );
      })}
      <line x1={c - 26} y1={c + 22} x2={c + 26} y2={c + 22} stroke={tone("ink-4")} strokeWidth={sw("hair")} />
      <CenterReadout value={score} digits={1} size={26} label={label} y={c - 2} />
      <text x={c} y={c + 32} textAnchor="middle" {...labelProps(5.5, "ink-3", 0.14)}>
        {subsystems.filter((s) => s.status === "ok").length}/{n} NOMINAL
      </text>
    </>
  );
}

export const SystemHealth = defineInstrument<SystemHealthProps>("SystemHealth", { width: W_SystemHealth }, SystemHealthBody);
