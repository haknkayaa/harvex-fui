import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalBackdropProps {
  /** Subtle geometric density */
  density?: "minimal" | "schematic";
  className?: string;
  /** Pause ambient geometry without removing its static composition. */
  animate?: boolean;
}

export function TacticalBackdrop({
  density = "schematic",
  className,
  animate = true,
}: TacticalBackdropProps) {
  return (
    <div
      aria-hidden="true"
      data-fui-paused={!animate}
      className={cn(
        "obs-anim-fade pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      {/* Quiet horizontal hairline scan trace */}
      <div className="absolute inset-x-0 top-0 h-px overflow-hidden">
        <div
          className="h-px w-1/4 animate-obs-trace-x"
          style={{
            background:
              "linear-gradient(90deg, transparent, var(--obs-accent), transparent)",
            opacity: 0.65,
          }}
        />
      </div>

      {/* Quiet vertical telemetry hairline sweep */}
      <div
        className="absolute inset-x-0 top-0 h-[1px] animate-obs-trace-y"
        style={{
          background:
            "linear-gradient(90deg, transparent 5%, rgb(var(--obs-accent-rgb) / 0.22) 50%, transparent 95%)",
        }}
      />

      {/* Architectural SVG blueprint lines & rotating geometric shapes */}
      <svg
        viewBox="0 0 1200 520"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        {/* 45-degree technical guide vectors */}
        <g stroke="rgb(var(--obs-ink-rgb) / 0.06)" strokeWidth="1" fill="none">
          <line x1="0" y1="120" x2="1200" y2="120" />
          <line x1="0" y1="400" x2="1200" y2="400" />
          <line x1="760" y1="0" x2="760" y2="520" />
          <path d="M 680 0 L 760 80 L 1200 80" />
          <path d="M 820 520 L 900 440 L 1200 440" />
        </g>

        {/* Animated dashed vector routing path using dynamic accent */}
        <path
          d="M 760 80 L 940 80 L 1005 145 L 1160 145"
          fill="none"
          stroke="var(--obs-accent)"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="6 8"
          className="animate-obs-dash-flow"
        />

        {/* Sparse filled topology fragments and moving sample nodes. */}
        {density === "schematic" && <g>
          <path d="M780 92h160l30 30H810Z" fill="var(--obs-accent)" opacity=".10"/>
          <path d="M1020 416h180v18h-160Z" fill="var(--obs-amber)" opacity=".16"/>
          <g fill="var(--obs-accent)" opacity=".42">
            {Array.from({length: 14}, (_, i) => <rect key={i} x={780 + i * 24} y={452 + (i % 3) * 6} width={i % 4 === 0 ? 6 : 2} height={i % 4 === 0 ? 6 : 2} className="obs-fui-particle" style={{animationDelay: `${-i * .47}s`}}/>)}
          </g>
          <path d="M820 396h-45l-22 22H650" fill="none" stroke="var(--obs-accent)" opacity=".28" strokeDasharray="2 6" className="animate-obs-dash-flow"/>
        </g>}
        {/* Large rotating geometric octagon & calibration rings (right flank) */}
        {density === "schematic" && (
          <g transform="translate(990, 265)">
            <g className="animate-obs-spin-slower">
              <polygon
                points="0,-168 119,-119 168,0 119,119 0,168 -119,119 -168,0 -119,-119"
                fill="none"
                stroke="rgb(var(--obs-ink-rgb) / 0.08)"
                strokeWidth="1"
              />
              <circle
                cx="0"
                cy="0"
                r="142"
                fill="none"
                stroke="var(--obs-accent)"
                strokeOpacity="0.20"
                strokeWidth="1"
                strokeDasharray="32 18 6 18"
              />
            </g>

            <g className="animate-obs-spin-reverse">
              <polygon
                points="0,-102 88,-51 88,51 0,102 -88,51 -88,-51"
                fill="none"
                stroke="var(--obs-accent)"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
              <circle
                cx="0"
                cy="0"
                r="72"
                fill="none"
                stroke="rgb(var(--obs-ink-rgb) / 0.10)"
                strokeWidth="0.9"
                strokeDasharray="3 8"
              />
            </g>

            {/* Central static registration crosshair */}
            <g stroke="rgb(var(--obs-ink-rgb) / 0.22)" strokeWidth="1">
              <line x1="-22" y1="0" x2="-6" y2="0" />
              <line x1="6" y1="0" x2="22" y2="0" />
              <line x1="0" y1="-22" x2="0" y2="-6" />
              <line x1="0" y1="6" x2="0" y2="22" />
            </g>
            <rect
              x="-2.5"
              y="-2.5"
              width="5"
              height="5"
              fill="var(--obs-accent)"
              fillOpacity="0.65"
            />
          </g>
        )}

        {/* Drifting micro crosshair markers */}
        <g
          className="animate-obs-drift"
          stroke="var(--obs-accent)"
          strokeOpacity="0.38"
          strokeWidth="1"
        >
          <path d="M 64 72 h 10 M 69 67 v 10" />
          <path d="M 520 436 h 10 M 525 431 v 10" />
          <path d="M 755 256 h 10 M 760 251 v 10" />
        </g>

        {/* Minimal diamond node accents */}
        <g fill="none" stroke="var(--obs-accent)" strokeOpacity="0.32" strokeWidth="1">
          <polygon points="760,115 765,120 760,125 755,120" />
          <polygon points="760,395 765,400 760,405 755,400" />
        </g>
      </svg>
    </div>
  );
}
