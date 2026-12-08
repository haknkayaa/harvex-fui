"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useMountCountUp } from "./motion";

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
  const r = 74;
  const circumference = 2 * Math.PI * r;
  // Arc and readout sweep up from zero on mount, then ease between values.
  const shown = useMountCountUp(clamped, 700);
  const dashOffset = circumference * (1 - shown / 100);

  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center justify-center select-none",
        className
      )}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 220 220"
          className="h-full w-full overflow-visible"
          aria-label={`${label}: ${clamped}${unit}`}
        >
          {/* Outer faint reference circle */}
          <circle
            cx="110"
            cy="110"
            r="102"
            fill="none"
            stroke="rgba(218, 226, 236, 0.10)"
            strokeWidth="1"
          />

          {/* 36 calibrated degree ticks */}
          <g>
            {Array.from({ length: 36 }).map((_, i) => {
              const angle = (i * 10 * Math.PI) / 180;
              const isMajor = i % 3 === 0;
              const r1 = isMajor ? 92 : 96;
              const r2 = 102;
              const x1 = 110 + r1 * Math.cos(angle);
              const y1 = 110 + r1 * Math.sin(angle);
              const x2 = 110 + r2 * Math.cos(angle);
              const y2 = 110 + r2 * Math.sin(angle);
              return (
                <line
                  key={i}
                  x1={x1.toFixed(2)}
                  y1={y1.toFixed(2)}
                  x2={x2.toFixed(2)}
                  y2={y2.toFixed(2)}
                  stroke={
                    isMajor
                      ? "rgba(218, 226, 236, 0.36)"
                      : "rgba(218, 226, 236, 0.14)"
                  }
                  strokeWidth={isMajor ? "1.2" : "0.8"}
                />
              );
            })}
          </g>

          {/* Slow rotating segmented technical ring */}
          <g
            className={cn(
              "origin-center",
              animated && "animate-obs-spin"
            )}
            style={{ transformOrigin: "110px 110px" }}
          >
            <circle
              cx="110"
              cy="110"
              r="85"
              fill="none"
              stroke="var(--obs-accent)"
              strokeOpacity="0.38"
              strokeWidth="1"
              strokeDasharray="28 14 6 14"
            />
          </g>

          {/* Value track background */}
          <circle
            cx="110"
            cy="110"
            r={r}
            fill="none"
            stroke="rgba(218, 226, 236, 0.08)"
            strokeWidth="3"
          />

          {/* Active dynamic accent telemetry arc */}
          <circle
            cx="110"
            cy="110"
            r={r}
            fill="none"
            stroke="var(--obs-accent)"
            strokeWidth="3"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="butt"
            transform="rotate(-90 110 110)"
          />

          {/* Counter-rotating inner dashed reticle */}
          <g
            className={cn(
              "origin-center",
              animated && "animate-obs-spin-reverse"
            )}
            style={{ transformOrigin: "110px 110px" }}
          >
            <circle
              cx="110"
              cy="110"
              r="60"
              fill="none"
              stroke="rgba(218, 226, 236, 0.16)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
          </g>

          {/* Hairline cardinal crosshairs */}
          <line x1="110" y1="2" x2="110" y2="20" stroke="rgba(218, 226, 236, 0.35)" strokeWidth="1" />
          <line x1="110" y1="200" x2="110" y2="218" stroke="rgba(218, 226, 236, 0.35)" strokeWidth="1" />
          <line x1="2" y1="110" x2="20" y2="110" stroke="rgba(218, 226, 236, 0.35)" strokeWidth="1" />
          <line x1="200" y1="110" x2="218" y2="110" stroke="rgba(218, 226, 236, 0.35)" strokeWidth="1" />
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#545E6C]">
            {heading}
          </span>
          <span className="obs-tabular mt-0.5 font-mono text-2xl font-medium tracking-tight text-[#E6E9EE]">
            {Math.round(shown)}
            <span className="ml-0.5 text-xs text-[var(--obs-accent)]">{unit}</span>
          </span>
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#8E98A6]">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
