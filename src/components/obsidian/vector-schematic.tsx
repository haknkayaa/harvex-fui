"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { CornerBrackets } from "./corner-brackets";
import { useInView, useObsReducedMotion } from "./motion";

export type SchematicMode = "polyhedron" | "waveform" | "grid-lock";

export interface VectorSchematicProps {
  defaultMode?: SchematicMode;
  title?: string;
  code?: string;
  className?: string;
}

export function VectorSchematic({
  defaultMode = "polyhedron",
  title = "VECTOR SCHEMATIC // GEOMETRY",
  code = "HUD-05",
  className,
}: VectorSchematicProps) {
  const [mode, setMode] = React.useState<SchematicMode>(defaultMode);
  const [playing, setPlaying] = React.useState(true);
  const [phase, setPhase] = React.useState(0);
  const reduced = useObsReducedMotion();
  const [rootRef, inView] = useInView<HTMLDivElement>({ rootMargin: "80px" });

  // The waveform loop honours the motion setting and idles offscreen.
  React.useEffect(() => {
    if (!playing || mode !== "waveform" || reduced || !inView) return;
    let raf = 0;
    const loop = () => {
      setPhase((p) => (p + 0.045) % (Math.PI * 2));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, mode, reduced, inView]);

  const wavePath = React.useMemo(() => {
    const pts: string[] = [];
    const count = 48;
    for (let i = 0; i <= count; i++) {
      const x = 24 + (i / count) * 372;
      const t = (i / count) * Math.PI * 4 + phase;
      const env = Math.sin((i / count) * Math.PI);
      const y =
        110 +
        (Math.sin(t) * 32 + Math.cos(t * 2.3) * 14) * (0.25 + 0.75 * env);
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [phase]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "obs-anim-frame relative w-full border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)]",
        className
      )}
    >
      <CornerBrackets size="sm" color="accent" />

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--obs-ink)]/10 bg-[var(--obs-surface-elevated)] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.15em]">
        <span className="flex items-center gap-2 text-[var(--obs-text-muted)]">
          <span
            className={cn(
              "h-1.5 w-1.5 bg-[var(--obs-accent)]",
              playing && "animate-obs-pulse"
            )}
          />
          {title}
        </span>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "polyhedron", label: "HEX" },
              { id: "waveform", label: "WAVE" },
              { id: "grid-lock", label: "GRID" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={cn(
                "border px-2 py-0.5 text-[9px] tracking-[0.14em] transition-colors cursor-pointer",
                mode === item.id
                  ? "border-[var(--obs-accent)] bg-[rgb(var(--obs-accent-rgb)/0.14)] text-[var(--obs-text)]"
                  : "border-transparent text-[var(--obs-text-dim)] hover:text-[var(--obs-text-muted)]"
              )}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause animation" : "Resume animation"}
            className="ml-1 flex h-5 w-5 items-center justify-center border border-[var(--obs-ink)]/14 text-[var(--obs-text-muted)] hover:border-[var(--obs-accent)] hover:text-[var(--obs-text)] transition-colors cursor-pointer"
          >
            {playing ? (
              <Pause className="h-2.5 w-2.5" />
            ) : (
              <Play className="h-2.5 w-2.5" />
            )}
          </button>
        </div>
      </div>

      {/* Vector Canvas */}
      <div className="relative h-[228px] w-full overflow-hidden bg-[var(--obs-bg)] obs-grid-bg">
        <svg viewBox="0 0 420 220" className="h-full w-full">
          {/* Outer registration ruler frame */}
          <rect
            x="14"
            y="14"
            width="392"
            height="192"
            fill="none"
            stroke="rgb(var(--obs-ink-rgb) / 0.08)"
            strokeWidth="1"
          />

          {mode === "polyhedron" && (
            <g>
              {/* Angled 45-degree callout leader lines */}
              <path
                d="M 42 54 L 112 54 L 146 84"
                fill="none"
                stroke="var(--obs-accent)"
                strokeOpacity="0.55"
                strokeWidth="1"
                className={playing ? "animate-obs-draw" : undefined}
              />
              <path
                d="M 378 166 L 308 166 L 274 136"
                fill="none"
                stroke="rgb(var(--obs-ink-rgb) / 0.35)"
                strokeWidth="1"
                className={playing ? "animate-obs-draw" : undefined}
              />

              {/* Rotating outer octagon + counter-rotating inner hexagon */}
              <g transform="translate(210, 110)">
                <g className={playing ? "animate-obs-spin" : undefined}>
                  <polygon
                    points="0,-78 55,-55 78,0 55,55 0,78 -55,55 -78,0 -55,-55"
                    fill="none"
                    stroke="rgb(var(--obs-ink-rgb) / 0.24)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="64"
                    fill="none"
                    stroke="var(--obs-accent)"
                    strokeOpacity="0.55"
                    strokeWidth="1.2"
                    strokeDasharray="24 12 6 12"
                  />
                </g>

                <g className={playing ? "animate-obs-spin-reverse" : undefined}>
                  <polygon
                    points="0,-46 40,-23 40,23 0,46 -40,23 -40,-23"
                    fill="rgb(var(--obs-accent-rgb) / 0.06)"
                    stroke="var(--obs-accent)"
                    strokeOpacity="0.75"
                    strokeWidth="1"
                  />
                  {/* Inner wireframe chords */}
                  <line
                    x1="0"
                    y1="-46"
                    x2="0"
                    y2="46"
                    stroke="rgb(var(--obs-ink-rgb) / 0.2)"
                    strokeWidth="0.8"
                  />
                  <line
                    x1="-40"
                    y1="-23"
                    x2="40"
                    y2="23"
                    stroke="rgb(var(--obs-ink-rgb) / 0.2)"
                    strokeWidth="0.8"
                  />
                  <line
                    x1="40"
                    y1="-23"
                    x2="-40"
                    y2="23"
                    stroke="rgb(var(--obs-ink-rgb) / 0.2)"
                    strokeWidth="0.8"
                  />
                </g>

                {/* Center lock reticle */}
                <circle
                  cx="0"
                  cy="0"
                  r="14"
                  fill="none"
                  stroke="var(--obs-accent)"
                  strokeOpacity="0.5"
                  strokeWidth="1"
                  className={playing ? "animate-obs-reticle-ring" : undefined}
                />
                <rect
                  x="-3"
                  y="-3"
                  width="6"
                  height="6"
                  fill="var(--obs-text)"
                />
              </g>

              {/* Micro callout labels */}
              <text
                x="42"
                y="46"
                fill="var(--obs-accent)"
                fontSize="8.5"
                fontFamily="monospace"
                letterSpacing="1.6"
              >
                POLY // 08-AXIS
              </text>
              <text
                x="306"
                y="180"
                fill="var(--obs-text-muted)"
                fontSize="8.5"
                fontFamily="monospace"
                letterSpacing="1.6"
              >
                VEC.LOCK 99.4
              </text>
            </g>
          )}

          {mode === "waveform" && (
            <g>
              {/* Baseline & calibration guides */}
              <line
                x1="24"
                y1="110"
                x2="396"
                y2="110"
                stroke="rgb(var(--obs-ink-rgb) / 0.14)"
                strokeDasharray="3 5"
              />
              <line
                x1="24"
                y1="66"
                x2="396"
                y2="66"
                stroke="rgb(var(--obs-ink-rgb) / 0.07)"
              />
              <line
                x1="24"
                y1="154"
                x2="396"
                y2="154"
                stroke="rgb(var(--obs-ink-rgb) / 0.07)"
              />

              {/* Secondary harmonic ghost line */}
              <path
                d={wavePath}
                fill="none"
                stroke="rgb(var(--obs-ink-rgb) / 0.18)"
                strokeWidth="1"
                transform="translate(0, 6)"
              />

              {/* Primary accent waveform */}
              <path
                d={wavePath}
                fill="none"
                stroke="var(--obs-accent)"
                strokeWidth="1.6"
              />

              {/* Endcap telemetry nodes */}
              <rect x="21" y="107" width="6" height="6" fill="var(--obs-accent)" />
              <rect x="393" y="107" width="6" height="6" fill="var(--obs-text)" />
              <text
                x="28"
                y="36"
                fill="var(--obs-text-muted)"
                fontSize="8.5"
                fontFamily="monospace"
                letterSpacing="1.5"
              >
                ACOUSTIC HARMONIC // 48-CH SAMPLING
              </text>
            </g>
          )}

          {mode === "grid-lock" && (
            <g>
              {/* Concentric square calibration matrix */}
              {[152, 112, 72, 34].map((size, idx) => (
                <rect
                  key={size}
                  x={210 - size / 2}
                  y={110 - size / 2}
                  width={size}
                  height={size}
                  fill="none"
                  stroke={idx === 1 ? "var(--obs-accent)" : "rgb(var(--obs-ink-rgb) / 0.16)"}
                  strokeOpacity={idx === 1 ? 0.65 : 1}
                  strokeWidth="1"
                  strokeDasharray={idx === 2 ? "6 6" : undefined}
                  className={
                    playing && idx === 2 ? "animate-obs-dash-flow" : undefined
                  }
                />
              ))}

              {/* Diagonal crosshair vectors */}
              <line
                x1="58"
                y1="110"
                x2="362"
                y2="110"
                stroke="rgb(var(--obs-ink-rgb) / 0.16)"
                strokeWidth="0.9"
              />
              <line
                x1="210"
                y1="22"
                x2="210"
                y2="198"
                stroke="rgb(var(--obs-ink-rgb) / 0.16)"
                strokeWidth="0.9"
              />

              {/* Sweeping vertical lock rail */}
              <line
                x1="134"
                y1="26"
                x2="134"
                y2="194"
                stroke="var(--obs-accent)"
                strokeOpacity="0.6"
                strokeWidth="1"
                className={playing ? "animate-obs-trace-x" : undefined}
              />

              {/* Corner diamond lock nodes */}
              {[
                [154, 54],
                [266, 54],
                [154, 166],
                [266, 166],
              ].map(([x, y], i) => (
                <polygon
                  key={i}
                  points={`${x},${y - 4} ${x + 4},${y} ${x},${y + 4} ${x - 4},${y}`}
                  fill="var(--obs-accent)"
                />
              ))}

              <text
                x="28"
                y="36"
                fill="var(--obs-accent)"
                fontSize="8.5"
                fontFamily="monospace"
                letterSpacing="1.6"
              >
                TARGET MATRIX // LOCK-ON
              </text>
            </g>
          )}
        </svg>

        {/* Bottom coordinate status strip */}
        <div className="pointer-events-none absolute inset-x-3 bottom-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--obs-text-dim)]">
          <span>{code}</span>
          <span className="obs-tabular text-[var(--obs-text-muted)]">
            MODE: {mode.toUpperCase()} · {playing ? "LIVE" : "HOLD"}
          </span>
        </div>
      </div>
    </div>
  );
}
