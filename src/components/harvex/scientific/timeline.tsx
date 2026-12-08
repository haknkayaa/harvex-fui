"use client";

import * as React from "react";
import { labelProps, tone, useStroke, type Tone } from "../core/graphic";
import { Sequence } from "../core/motion";
import { extent, niceTicks, r2, scaleLinear } from "../core/math";
import { useHatch } from "../core/defs";
import { ChartHeader, defineChart, pathOf, usePlotArea } from "./base";

export interface TimelineSpan {
  start: number;
  end: number;
  label?: string;
  /** active = solid, planned = outline, maintenance = hatched, fault = alert. */
  state?: "active" | "planned" | "maintenance" | "fault";
}

export interface TimelineEvent {
  t: number;
  label?: string;
  kind?: "marker" | "alert" | "milestone";
}

export interface TimelineTrack {
  label: string;
  spans?: TimelineSpan[];
  events?: TimelineEvent[];
  /** Optional sparkline drawn across the lane (evenly spaced over the domain). */
  series?: number[];
}

export interface MultiLayerTimelineProps {
  tracks: TimelineTrack[];
  domain: [number, number];
  /** Current time. */
  cursor?: number;
  /** Tick formatter for the time axis. */
  format?: (t: number) => string;
  label?: string;
}

const STATE_TONE: Record<NonNullable<TimelineSpan["state"]>, Tone> = { active: "ink-2", planned: "ink-3", maintenance: "ink-2", fault: "alert" };

function MultiLayerTimelineBody({ tracks, domain, cursor, format = (t) => `${String(Math.floor(t)).padStart(2, "0")}:00`, label = "MISSION TIMELINE" }: MultiLayerTimelineProps) {
  const a = usePlotArea([30, 10, 10, 70]);
  const sw = useStroke();
  const hatch = useHatch({ tone: "ink-2", spacing: 2.2 });
  const sx = scaleLinear(domain, [a.x0, a.x1]);
  const lane = a.h / Math.max(1, tracks.length);
  const ticks = niceTicks(domain[0], domain[1], 8);
  const step = ticks[1] - ticks[0];
  const minor: number[] = [];
  for (let t = ticks[0] - step; t <= domain[1]; t += step / 4) if (t >= domain[0]) minor.push(t);
  const cx = cursor !== undefined ? sx(cursor) : null;
  return (
    <>
      {hatch.def}
      <ChartHeader title={label} readouts={cursor !== undefined ? [{ label: "T", value: format(cursor), tone: "accent" }] : []} />
      {/* Time ruler */}
      <path d={`M${a.x0} ${a.y0 - 6}H${a.x1}` + minor.map((t) => `M${r2(sx(t))} ${a.y0 - 6}v2`).join("") + ticks.map((t) => `M${r2(sx(t))} ${a.y0 - 6}v4`).join("")} stroke={tone("ink-3")} strokeWidth={sw("hair")} fill="none" />
      {ticks.map((t) => (
        <g key={t}>
          <text x={r2(sx(t))} y={a.y0 - 10} textAnchor="middle" {...labelProps(5, "ink-3", 0.04)}>
            {format(t)}
          </text>
          <line x1={r2(sx(t))} y1={a.y0} x2={r2(sx(t))} y2={a.y1} stroke={tone("ink-5")} strokeWidth={sw("hair")} strokeDasharray="0.5 2.5" />
        </g>
      ))}
      <Sequence mode="rise" stagger={70}>
        {tracks.map((tr, i) => {
          const top = a.y0 + i * lane;
          const mid = top + lane / 2;
          const series = tr.series;
          let spark: string | null = null;
          if (series && series.length > 1) {
            const [lo, hi] = extent(series);
            const ys = scaleLinear([lo, hi], [top + lane - 3, top + 3]);
            spark = pathOf(series.map((v, k) => [a.x0 + (k / (series.length - 1)) * a.w, ys(v)]));
          }
          return (
            <g key={tr.label}>
              <line x1={4} y1={r2(top + lane)} x2={a.x1} y2={r2(top + lane)} stroke={tone("ink-5")} strokeWidth={sw("hair")} />
              <text x={4} y={r2(mid)} dominantBaseline="central" {...labelProps(5.5, "ink-2", 0.12)}>
                {String(i + 1).padStart(2, "0")} {tr.label}
              </text>
              {spark && <path d={spark} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} />}
              {tr.spans?.map((s, k) => {
                const x0 = sx(Math.max(domain[0], s.start));
                const x1 = sx(Math.min(domain[1], s.end));
                const h = Math.min(6, lane * 0.36);
                const st = s.state ?? "active";
                const fill = st === "maintenance" ? hatch.fill : st === "planned" ? "none" : tone(STATE_TONE[st]);
                return (
                  <g key={k}>
                    <rect x={r2(x0)} y={r2(mid - h / 2)} width={r2(Math.max(0.8, x1 - x0))} height={r2(h)} fill={fill} stroke={tone(STATE_TONE[st])} strokeWidth={sw("hair")} strokeDasharray={st === "planned" ? "2 1.5" : undefined} />
                    <path d={`M${r2(x0)} ${r2(mid - h)}v${r2(h * 2)}M${r2(x1)} ${r2(mid - h)}v${r2(h * 2)}`} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
                    {s.label && x1 - x0 > s.label.length * 3.4 + 4 && (
                      <text x={r2(x0 + 2)} y={r2(mid - h / 2 - 2.5)} {...labelProps(4.6, "ink-3", 0.1)}>
                        {s.label}
                      </text>
                    )}
                  </g>
                );
              })}
              {tr.events?.map((e, k) => {
                const x = sx(e.t);
                const t: Tone = e.kind === "alert" ? "alert" : e.kind === "milestone" ? "accent" : "ink";
                return (
                  <g key={`e${k}`}>
                    <line x1={r2(x)} y1={r2(top + 2)} x2={r2(x)} y2={r2(top + lane - 2)} stroke={tone(t)} strokeWidth={sw("hair")} />
                    <path d={`M${r2(x)} ${r2(mid - 3)}l3 3l-3 3l-3 -3Z`} fill={e.kind === "marker" || !e.kind ? "var(--hx-bg, #07090C)" : tone(t)} stroke={tone(t)} strokeWidth={sw("fine")} />
                    {e.label && (
                      <text x={r2(x + 4)} y={r2(mid + 7)} {...labelProps(4.6, t === "ink" ? "ink-2" : t, 0.08)}>
                        {e.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </Sequence>
      {cx !== null && (
        <g>
          <rect x={a.x0} y={a.y0} width={r2(cx - a.x0)} height={a.h} fill={tone("ink-5")} opacity={0.5} />
          <line x1={r2(cx)} y1={a.y0 - 6} x2={r2(cx)} y2={a.y1} stroke={tone("accent")} strokeWidth={sw("fine")} />
          <path d={`M${r2(cx - 3)} ${a.y0 - 9}h6l-3 4Z`} fill={tone("accent")} />
        </g>
      )}
    </>
  );
}

export const MultiLayerTimeline = defineChart<MultiLayerTimelineProps>("MultiLayerTimeline", { width: 460, height: 200 }, MultiLayerTimelineBody);
