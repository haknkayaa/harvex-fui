"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useMountCountUp } from "./motion";
import { Graphic } from "../harvex/core/graphic";
import { Spin } from "../harvex/core/motion";
import {
  Arc,
  DashedRing,
  DataArc,
  DegreeScale,
  FragmentedRing,
  RadialMarkers,
  RadialTicks,
} from "../harvex/radial/radial";

export interface RadialReticleProps {
  /** Primary numeric metric (0-100) */
  value?: number;
  label?: string;
  unit?: string;
  heading?: string;
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Compact radial readout, assembled from Harvex radial primitives:
 * degree scale → machined fragment ring → value arc → counter-rotating reticle.
 */
export function RadialReticle({
  value = 78,
  label = "SONAR LOCK",
  unit = "%",
  heading = "AZM 241.8°",
  size = 216,
  animated = true,
  className,
}: RadialReticleProps) {
  const clamped = Math.max(0, Math.min(100, value));
  // Readout sweeps up from zero on mount, then eases between values.
  const counted = useMountCountUp(clamped, 700);
  const shown = animated ? counted : clamped;

  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center justify-center select-none",
        className
      )}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <Graphic width={220} size={size} animate={animated} title={`${label}: ${clamped}${unit}`} className="h-full w-full">
          <Arc r={104} tone="ink-5" weight="hair" />
          <DegreeScale r={102} major={30} mid={10} minor={5} lengths={[8, 5, 2.5]} labels={false} tone="ink-4" majorTone="ink-3" />
          <Spin period={40}>
            <FragmentedRing r={88} varied seed={21} fragments={9} coverage={0.6} tone="accent-2" step={1.5} />
          </Spin>
          <DataArc r={76} value={clamped} min={0} max={100} start={0} end={360} thickness={3} tone="accent" />
          <RadialMarkers r={81} orientation="out" size={2.4} markers={[{ angle: 0, shape: "tri", tone: "ink-3" }]} />
          <Spin period={60} reverse>
            <DashedRing r={62} dash={1.5} gap={5} tone="ink-4" />
          </Spin>
          <RadialTicks r={56} count={24} length={2} tone="ink-5" orientation="in" />
          <path d="M110 0v14M110 206v14M0 110h14M206 110h14" stroke="var(--hx-ink, #E6E9EE)" strokeOpacity={0.35} strokeWidth={1} />
        </Graphic>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--obs-text-dim)]">
            {heading}
          </span>
          <span className="obs-tabular mt-0.5 font-mono text-2xl font-medium tracking-tight text-[var(--obs-text)]">
            {Math.round(shown)}
            <span className="ml-0.5 text-xs text-[var(--obs-accent)]">{unit}</span>
          </span>
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--obs-text-muted)]">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
