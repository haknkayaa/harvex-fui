"use client";

import * as React from "react";
import { labelProps, tone, useDefId, useGraphic, useStroke, type Tone } from "../core/graphic";
import { Sequence, useDrawOn, useTween } from "../core/motion";
import { arcPath, clamp, extent, polar, r2, radialLine, scaleLinear, scaleLog, sectorPath } from "../core/math";
import { useDotScreen, useHatch } from "../core/defs";
import { CoordinateAxis } from "../geometry/geometry";
import { ChartHeader, PlotCorners, defineChart, eng, pathOf, usePlotArea } from "./base";

/* ========================================================================== */
/*  MultiChannelWaveform                                                      */
/* ========================================================================== */

export interface WaveChannel {
  label: string;
  values: number[];
  unit?: string;
  /** Data range shown in the lane (defaults to the data extent, symmetric). */
  range?: [number, number];
  tone?: Tone;
}

export interface MultiChannelWaveformProps {
  channels: WaveChannel[];
  /** Sample rate in Hz — drives the time axis. */
  sampleRate?: number;
  /** Cursor position 0–1 with per-channel readouts. */
  cursor?: number;
  label?: string;
}

function MultiChannelWaveformBody({ channels, sampleRate = 1000, cursor, label = "ACQUISITION" }: MultiChannelWaveformProps) {
  const a = usePlotArea([18, 46, 20, 56]);
  const sw = useStroke();
  const draw = useDrawOn();
  const lane = a.h / Math.max(1, channels.length);
  const n = Math.max(...channels.map((c) => c.values.length), 2);
  const dur = n / sampleRate;
  const sx = scaleLinear([0, n - 1], [a.x0, a.x1]);
  const cx = cursor !== undefined ? a.x0 + a.w * clamp(cursor, 0, 1) : null;
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "FS", value: `${eng(sampleRate, 0)}Hz` }, { label: "SPAN", value: `${eng(dur, 1)}s` }]} />
      <Sequence mode="rise" stagger={90}>
        {channels.map((ch, i) => {
          const top = a.y0 + i * lane;
          const mid = top + lane / 2;
          const [lo0, hi0] = extent(ch.values);
          const m = Math.max(Math.abs(lo0), Math.abs(hi0)) || 1;
          const [lo, hi] = ch.range ?? [-m, m];
          const sy = scaleLinear([lo, hi], [top + lane - 4, top + 4]);
          const pts = ch.values.map((v, k) => [sx(k), sy(v)] as [number, number]);
          const t = ch.tone ?? (i === 0 ? "accent" : "ink");
          const span = (hi - lo) / 2;
          const last = ch.values[ch.values.length - 1];
          return (
            <g key={ch.label}>
              <line x1={a.x0} y1={r2(sy(0))} x2={a.x1} y2={r2(sy(0))} stroke={tone("ink-4")} strokeWidth={sw("hair")} strokeDasharray="1 2" />
              {i > 0 && <line x1={a.x0 - 52} y1={top} x2={a.x1 + 44} y2={top} stroke={tone("ink-5")} strokeWidth={sw("hair")} />}
              <path d={pathOf(pts)} fill="none" stroke={tone(t)} strokeWidth={sw(i === 0 ? "light" : "fine")} strokeLinejoin="round" {...draw(i, 1200)} />
              <text x={4} y={mid - 4} {...labelProps(6, i === 0 ? "accent" : "ink-2", 0.12)}>
                {String(i + 1).padStart(2, "0")} {ch.label}
              </text>
              <text x={4} y={mid + 6} {...labelProps(7.5, "ink", 0.02)}>
                {last.toFixed(2)}
                <tspan fontSize={5} fill={tone("ink-3")}> {ch.unit ?? ""}</tspan>
              </text>
              {/* Scale bar: half range. */}
              <path d={`M${a.x1 + 6} ${r2(sy(0))}V${r2(sy(span / 2))}M${a.x1 + 4} ${r2(sy(0))}h4M${a.x1 + 4} ${r2(sy(span / 2))}h4`} stroke={tone("ink-2")} strokeWidth={sw("fine")} fill="none" />
              <text x={a.x1 + 11} y={r2(sy(span / 4))} dominantBaseline="central" {...labelProps(5, "ink-3", 0.04)}>
                {eng(span / 2, 1)}
                {ch.unit ?? ""}
              </text>
              {cx !== null && (
                <circle cx={r2(cx)} cy={r2(sy(ch.values[Math.round(((cx - a.x0) / a.w) * (ch.values.length - 1))] ?? 0))} r={1.6} fill="var(--hx-bg, #07090C)" stroke={tone(t)} strokeWidth={sw("fine")} />
              )}
            </g>
          );
        })}
      </Sequence>
      <CoordinateAxis at={a.y1} range={[a.x0, a.x1]} domain={[0, dur * 1000]} ticks={8} format={(v) => `${Math.round(v)}`} label="ms" tickLength={3} />
      {cx !== null && (
        <g>
          <line x1={r2(cx)} y1={a.y0 - 4} x2={r2(cx)} y2={a.y1} stroke={tone("accent-2")} strokeWidth={sw("hair")} />
          <path d={`M${r2(cx - 3)} ${a.y0 - 7}h6l-3 3Z`} fill={tone("accent")} />
          <text x={r2(cx + 4)} y={a.y0 - 4} {...labelProps(5, "accent", 0.06)}>
            t={(((cx - a.x0) / a.w) * dur * 1000).toFixed(1)}ms
          </text>
        </g>
      )}
    </>
  );
}

export const MultiChannelWaveform = defineChart<MultiChannelWaveformProps>("MultiChannelWaveform", { width: 440, height: 240 }, MultiChannelWaveformBody);

/* ========================================================================== */
/*  Oscilloscope                                                              */
/* ========================================================================== */

export interface ScopeTrace {
  label: string;
  /** Samples in volts across the full 10-division sweep. */
  values: number[];
  voltsPerDiv: number;
  /** Vertical offset in divisions. */
  offset?: number;
  tone?: Tone;
}

export interface OscilloscopeProps {
  traces: ScopeTrace[];
  /** Seconds per horizontal division. */
  timePerDiv: number;
  /** Trigger level in volts (on the first trace) and horizontal position 0–1. */
  triggerLevel?: number;
  triggerPosition?: number;
  label?: string;
}

function measure(values: number[], dt: number) {
  const [lo, hi] = extent(values);
  const mid = (lo + hi) / 2;
  const rising: number[] = [];
  for (let i = 1; i < values.length; i++) if (values[i - 1] < mid && values[i] >= mid) rising.push(i);
  const period = rising.length > 1 ? ((rising[rising.length - 1] - rising[0]) / (rising.length - 1)) * dt : 0;
  const rms = Math.sqrt(values.reduce((s, v) => s + v * v, 0) / Math.max(1, values.length));
  return { vpp: hi - lo, freq: period > 0 ? 1 / period : 0, rms };
}

function OscilloscopeBody({ traces, timePerDiv, triggerLevel = 0, triggerPosition = 0.5, label = "SCOPE" }: OscilloscopeProps) {
  const a = usePlotArea([20, 10, 30, 10]);
  const sw = useStroke();
  const draw = useDrawOn();
  const dx = a.w / 10;
  const dy = a.h / 8;
  const cy = a.y0 + a.h / 2;
  const cxm = a.x0 + a.w / 2;
  let grid = "";
  for (let i = 1; i < 10; i++) grid += `M${r2(a.x0 + i * dx)} ${a.y0}V${a.y1}`;
  for (let j = 1; j < 8; j++) grid += `M${a.x0} ${r2(a.y0 + j * dy)}H${a.x1}`;
  let minor = "";
  for (let i = 0; i <= 50; i++) minor += `M${r2(a.x0 + (i * dx) / 5)} ${cy - 1.6}v3.2`;
  for (let j = 0; j <= 40; j++) minor += `M${cxm - 1.6} ${r2(a.y0 + (j * dy) / 5)}h3.2`;
  const first = traces[0];
  const m = first ? measure(first.values, (timePerDiv * 10) / first.values.length) : { vpp: 0, freq: 0, rms: 0 };
  const yOf = (tr: ScopeTrace, v: number) => clamp(cy - (v / tr.voltsPerDiv + (tr.offset ?? 0)) * dy, a.y0, a.y1);
  const trigY = first ? yOf(first, triggerLevel) : cy;
  const trigX = a.x0 + a.w * triggerPosition;
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "VPP", value: `${eng(m.vpp, 2)}V` }, { label: "FREQ", value: `${eng(m.freq, 2)}Hz`, tone: "accent" }, { label: "RMS", value: `${eng(m.rms, 2)}V` }]} />
      <rect x={a.x0} y={a.y0} width={a.w} height={a.h} fill="none" stroke={tone("ink-3")} strokeWidth={sw("fine")} />
      <path d={grid} stroke={tone("ink-5")} strokeWidth={sw("hair")} strokeDasharray="0.6 2.4" fill="none" />
      <path d={`M${a.x0} ${cy}H${a.x1}M${cxm} ${a.y0}V${a.y1}`} stroke={tone("ink-4")} strokeWidth={sw("hair")} />
      <path d={minor} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
      {traces.map((tr, i) => {
        const n = tr.values.length;
        const pts = tr.values.map((v, k) => [a.x0 + (k / (n - 1)) * a.w, yOf(tr, v)] as [number, number]);
        return <path key={tr.label} d={pathOf(pts)} fill="none" stroke={tone(tr.tone ?? (i === 0 ? "accent" : "ink-2"))} strokeWidth={sw(i === 0 ? "light" : "fine")} strokeLinejoin="round" {...draw(i, 900)} />;
      })}
      {/* Trigger: level arrow on the left edge, position marker on top. */}
      <path d={`M${a.x0 - 1} ${r2(trigY)}l-5 -3v6Z`} fill={tone("accent")} />
      <line x1={a.x0} y1={r2(trigY)} x2={a.x0 + 10} y2={r2(trigY)} stroke={tone("accent-2")} strokeWidth={sw("hair")} />
      <path d={`M${r2(trigX - 3)} ${a.y0 - 6}h6l-3 4Z`} fill={tone("ink")} />
      <text x={r2(trigX + 5)} y={a.y0 - 2.5} {...labelProps(5, "ink-2", 0.1)}>
        T
      </text>
      {/* Bottom status: per-channel scale, timebase, trigger. */}
      {traces.map((tr, i) => (
        <g key={tr.label} transform={`translate(${a.x0 + i * 72} ${a.y1 + 11})`}>
          <rect x={0} y={-4} width={8} height={7} fill={tone(tr.tone ?? (i === 0 ? "accent" : "ink-2"))} />
          <text x={4} y={0} textAnchor="middle" dominantBaseline="central" {...labelProps(4.6, "none", 0)} fill="var(--hx-bg, #07090C)">
            {i + 1}
          </text>
          <text x={11} y={0} dominantBaseline="central" {...labelProps(6, "ink", 0.04)}>
            {eng(tr.voltsPerDiv, 0)}V
            <tspan fill={tone("ink-3")} fontSize={4.8}>/DIV</tspan>
          </text>
        </g>
      ))}
      <text x={a.x1} y={a.y1 + 11} textAnchor="end" dominantBaseline="central" {...labelProps(6, "ink", 0.04)}>
        {eng(timePerDiv, 0)}s<tspan fill={tone("ink-3")} fontSize={4.8}>/DIV</tspan>
        <tspan dx={8} fill={tone("ink-3")} fontSize={4.8}>
          TRIG ↑
        </tspan>{" "}
        {eng(triggerLevel, 2)}V
      </text>
      <text x={a.x0} y={a.y1 + 22} dominantBaseline="central" {...labelProps(4.8, "ink-3", 0.16)}>
        10 × 8 DIV · {first?.values.length ?? 0} PTS · DC COUPLED
      </text>
    </>
  );
}

export const Oscilloscope = defineChart<OscilloscopeProps>("Oscilloscope", { width: 340, height: 260 }, OscilloscopeBody);

/* ========================================================================== */
/*  SpectrumAnalyzer                                                          */
/* ========================================================================== */

export interface SpectrumMarker {
  freq: number;
  label?: string;
}

export interface SpectrumAnalyzerProps {
  /** Frequencies (Hz, ascending) and magnitudes (dB). */
  freq: number[];
  db: number[];
  peakHold?: number[];
  markers?: SpectrumMarker[];
  /** Reference level (top of screen, dB) and displayed dynamic range. */
  refLevel?: number;
  range?: number;
  /** Limit line; samples above are flagged. */
  limit?: number;
  rbw?: string;
  vbw?: string;
  label?: string;
}

function SpectrumAnalyzerBody({ freq, db, peakHold, markers = [], refLevel = 0, range = 80, limit, rbw = "1 kHz", vbw = "3 kHz", label = "SPECTRUM ANALYZER" }: SpectrumAnalyzerProps) {
  const a = usePlotArea([20, 12, 24, 30]);
  const sw = useStroke();
  const draw = useDrawOn();
  const dots = useDotScreen({ tone: "accent-3", spacing: 2.2, r: 0.4 });
  const hatch = useHatch({ tone: "alert", spacing: 2.4 });
  const fx = scaleLog([freq[0], freq[freq.length - 1]], [a.x0, a.x1]);
  const fy = scaleLinear([refLevel - range, refLevel], [a.y1, a.y0], true);
  const { major, minor } = fx.ticks();
  const pts = freq.map((f, i) => [fx(f), fy(db[i])] as [number, number]);
  const trace = pathOf(pts);
  const area = `${trace}L${r2(a.x1)} ${a.y1}L${r2(a.x0)} ${a.y1}Z`;
  const nearest = (f: number) => freq.reduce((best, v, i) => (Math.abs(Math.log(v / f)) < Math.abs(Math.log(freq[best] / f)) ? i : best), 0);
  const fmtF = (f: number) => `${eng(f, f >= 1000 ? 2 : 0)}Hz`;
  const over = limit !== undefined ? db.filter((d) => d > limit).length : 0;
  return (
    <>
      {dots.def}
      {hatch.def}
      <ChartHeader title={label} readouts={[{ label: "REF", value: `${refLevel}dBm` }, { label: "RBW", value: rbw }, { label: "VBW", value: vbw }]} />
      <g stroke={tone("ink-5")} strokeWidth={sw("hair")} fill="none">
        {minor.map((f) => (
          <line key={f} x1={r2(fx(f))} y1={a.y0} x2={r2(fx(f))} y2={a.y1} strokeDasharray="0.5 2.5" />
        ))}
        {major.map((f) => (
          <line key={f} x1={r2(fx(f))} y1={a.y0} x2={r2(fx(f))} y2={a.y1} stroke={tone("ink-4")} />
        ))}
        {Array.from({ length: Math.floor(range / 10) + 1 }, (_, i) => (
          <line key={i} x1={a.x0} y1={r2(fy(refLevel - i * 10))} x2={a.x1} y2={r2(fy(refLevel - i * 10))} />
        ))}
      </g>
      <PlotCorners a={a} />
      {limit !== undefined && (
        <g>
          <rect x={a.x0} y={a.y0} width={a.w} height={r2(fy(limit) - a.y0)} fill={hatch.fill} opacity={0.35} />
          <line x1={a.x0} y1={r2(fy(limit))} x2={a.x1} y2={r2(fy(limit))} stroke={tone("alert")} strokeWidth={sw("fine")} strokeDasharray="4 2" />
          <text x={a.x1 - 2} y={r2(fy(limit) - 3)} textAnchor="end" {...labelProps(5, "alert", 0.12)}>
            LIMIT {limit} dB · {over} OVER
          </text>
        </g>
      )}
      <path d={area} fill={dots.fill} />
      {peakHold && <path d={pathOf(freq.map((f, i) => [fx(f), fy(peakHold[i])] as [number, number]))} fill="none" stroke={tone("ink-3")} strokeWidth={sw("hair")} strokeDasharray="1.5 1.5" />}
      <path d={trace} fill="none" stroke={tone("accent")} strokeWidth={sw("fine")} strokeLinejoin="round" {...draw(0, 1300)} />
      {markers.map((m, i) => {
        const k = nearest(m.freq);
        const x = fx(freq[k]);
        const y = fy(db[k]);
        const right = x < a.x0 + a.w * 0.7;
        return (
          <g key={i}>
            <path d={`M${r2(x)} ${r2(y - 2)}l3 -4h-6Z`} fill={tone("ink")} />
            <line x1={r2(x)} y1={r2(y - 6)} x2={r2(x)} y2={r2(Math.max(a.y0 + 4, y - 22 - i * 10))} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
            <text x={r2(x + (right ? 3 : -3))} y={r2(Math.max(a.y0 + 4, y - 22 - i * 10))} textAnchor={right ? "start" : "end"} {...labelProps(5.5, "ink", 0.06)}>
              {m.label ?? `M${i + 1}`} {fmtF(freq[k])} <tspan fill={tone("accent")}>{db[k].toFixed(1)}dB</tspan>
            </text>
          </g>
        );
      })}
      {major.map((f) => (
        <text key={f} x={r2(fx(f))} y={a.y1 + 8} textAnchor="middle" {...labelProps(5.5, "ink-3", 0.04)}>
          {eng(f, 0)}
        </text>
      ))}
      <text x={a.x1} y={a.y1 + 17} textAnchor="end" {...labelProps(5, "ink-3", 0.18)}>
        FREQUENCY · Hz · LOG
      </text>
      {Array.from({ length: Math.floor(range / 20) + 1 }, (_, i) => (
        <text key={i} x={a.x0 - 4} y={r2(fy(refLevel - i * 20))} textAnchor="end" dominantBaseline="central" {...labelProps(5.5, "ink-3", 0.02)}>
          {refLevel - i * 20}
        </text>
      ))}
      <text x={a.x0 - 4} y={a.y0 - 6} textAnchor="end" {...labelProps(5, "ink-3", 0.16)}>
        dB
      </text>
    </>
  );
}

export const SpectrumAnalyzer = defineChart<SpectrumAnalyzerProps>("SpectrumAnalyzer", { width: 440, height: 230 }, SpectrumAnalyzerBody);

/* ========================================================================== */
/*  WaterfallSpectrum                                                         */
/* ========================================================================== */

export interface WaterfallSpectrumProps {
  /** Spectra, oldest first; each the same length, values in dB. */
  frames: number[][];
  floor?: number;
  ceiling?: number;
  /** Frequency span for the axis (Hz, linear). */
  span?: [number, number];
  /** Seconds between frames. */
  interval?: number;
  label?: string;
}

function WaterfallSpectrumBody({ frames, floor = -80, ceiling = 0, span = [0, 24000], interval = 0.1, label = "WATERFALL" }: WaterfallSpectrumProps) {
  const { width, height } = useGraphic();
  const sw = useStroke();
  const n = frames.length;
  // Front plane rectangle and depth offset per frame (oblique projection).
  const fx0 = 34;
  const fx1 = width - 70;
  const base = height - 26;
  const amp = 52;
  const ddx = 48 / Math.max(1, n - 1);
  const ddy = -(height - 26 - amp - 30) / Math.max(1, n - 1);
  const k = (v: number) => clamp((v - floor) / (ceiling - floor), 0, 1);
  // Draw back → front so nearer slices occlude farther ones.
  const order = frames.map((_, i) => i);
  return (
    <>
      <ChartHeader title={label} readouts={[{ label: "DEPTH", value: `${n}×${eng(interval, 1)}s` }, { label: "SPAN", value: `${eng(span[1] - span[0], 1)}Hz` }]} />
      {/* Depth axis + back plane outline */}
      <path
        d={`M${fx0} ${base}L${r2(fx0 + ddx * (n - 1))} ${r2(base + ddy * (n - 1))}M${fx1} ${base}L${r2(fx1 + ddx * (n - 1))} ${r2(base + ddy * (n - 1))}M${r2(fx0 + ddx * (n - 1))} ${r2(base + ddy * (n - 1))}H${r2(fx1 + ddx * (n - 1))}`}
        fill="none"
        stroke={tone("ink-4")}
        strokeWidth={sw("hair")}
        strokeDasharray="1 2"
      />
      {order.map((i) => {
        const fr = frames[i];
        const depth = n - 1 - i; // newest frame (last) is in front
        const ox = ddx * depth;
        const oy = ddy * depth;
        const m = fr.length;
        const pts = fr.map((v, j) => [fx0 + ox + ((fx1 - fx0) * j) / (m - 1), base + oy - k(v) * amp] as [number, number]);
        const line = pathOf(pts);
        const poly = `${line}L${r2(fx1 + ox)} ${r2(base + oy)}L${r2(fx0 + ox)} ${r2(base + oy)}Z`;
        const front = depth === 0;
        const fade = 1 - depth / n;
        return (
          <g key={i}>
            <path d={poly} fill="var(--hx-bg, #07090C)" />
            <path d={line} fill="none" stroke={tone(front ? "accent" : depth % 8 === 0 ? "ink-2" : "ink-3")} strokeWidth={sw(front ? "light" : "hair")} opacity={front ? 1 : 0.35 + fade * 0.65} strokeLinejoin="round" />
          </g>
        );
      })}
      <CoordinateAxis at={base + 2} range={[fx0, fx1]} domain={[span[0] / 1000, span[1] / 1000]} ticks={6} format={(v) => `${v}`} label="kHz" tickLength={3} />
      {[0, Math.floor((n - 1) / 2), n - 1].map((d) => (
        <text key={d} x={r2(fx1 + ddx * d + 4)} y={r2(base + ddy * d)} dominantBaseline="central" {...labelProps(5, "ink-3", 0.06)}>
          −{(d * interval).toFixed(1)}s
        </text>
      ))}
      <text x={fx1 + 4} y={base + 12} {...labelProps(5, "ink-3", 0.16)}>
        TIME
      </text>
    </>
  );
}

export const WaterfallSpectrum = defineChart<WaterfallSpectrumProps>("WaterfallSpectrum", { width: 440, height: 250 }, WaterfallSpectrumBody);

/* ========================================================================== */
/*  AnalogSignalMeter                                                         */
/* ========================================================================== */

export interface AnalogSignalMeterProps {
  /** Level in dB (VU). */
  value: number;
  /** Held peak, dB. */
  peak?: number;
  label?: string;
  /** Channel / source caption. */
  caption?: string;
}

const VU_MARKS = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3];
const amp = (db: number) => Math.pow(10, db / 20);

function AnalogSignalMeterBody({ value, peak, label = "VU", caption = "CH A · LINE" }: AnalogSignalMeterProps) {
  const { width, height } = useGraphic();
  const sw = useStroke();
  const hatch = useHatch({ tone: "alert", spacing: 2.2 });
  const cx = width / 2;
  const cy = height + 34;
  const R = height - 8 + 34 - 26;
  const A0 = -46;
  const A1 = 46;
  const toA = (db: number) => A0 + ((amp(db) - amp(-20)) / (amp(3) - amp(-20))) * (A1 - A0);
  const v = useTween(clamp(value, -22, 4), { duration: 500 });
  const needle = toA(v);
  const [nx, ny] = polar(cx, cy, R + 6, needle);
  const [bx, by] = polar(cx, cy, R - 70, needle);
  const clip = `M0 0H${width}V${height - 14}H0Z`;
  const clipId = useDefId("vu");
  return (
    <>
      {hatch.def}
      <defs>
        <clipPath id={clipId}>
          <path d={clip} />
        </clipPath>
      </defs>
      <Sequence mode="fade" stagger={80}>
        <path d={arcPath(cx, cy, R, A0, A1)} fill="none" stroke={tone("ink-2")} strokeWidth={sw("fine")} />
        <path d={sectorPath(cx, cy, R, R + 7, toA(0), A1)} fill={hatch.fill} stroke={tone("alert")} strokeWidth={sw("hair")} />
        <path d={arcPath(cx, cy, R + 7, toA(0), A1)} fill="none" stroke={tone("alert")} strokeWidth={sw("light")} />
        <g>
          {VU_MARKS.map((d) => {
            const a = toA(d);
            const [lx, ly] = polar(cx, cy, R + 15, a);
            return (
              <g key={d}>
                <path d={radialLine(cx, cy, R, R + (d === 0 || d === -20 ? 9 : 6), a)} stroke={tone(d > 0 ? "alert" : "ink")} strokeWidth={sw("fine")} />
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" {...labelProps(d === 0 ? 7.5 : 6, d > 0 ? "alert" : "ink-2", 0)}>
                  {d > 0 ? `+${d}` : d}
                </text>
              </g>
            );
          })}
          {Array.from({ length: 21 }, (_, i) => {
            const d = -20 + (i * 23) / 20;
            return <path key={i} d={radialLine(cx, cy, R - 3, R, toA(d))} stroke={tone("ink-3")} strokeWidth={sw("hair")} />;
          })}
        </g>
        <g>
          {/* Secondary amplitude scale (% of 0 VU). */}
          <path d={arcPath(cx, cy, R - 20, A0, A1)} fill="none" stroke={tone("ink-4")} strokeWidth={sw("hair")} />
          {[0, 20, 40, 60, 80, 100].map((p) => {
            const db = 20 * Math.log10(Math.max(p / 100, amp(-20)));
            const a = toA(db);
            const [lx, ly] = polar(cx, cy, R - 28, a);
            return (
              <g key={p}>
                <path d={radialLine(cx, cy, R - 23, R - 20, a)} stroke={tone("ink-3")} strokeWidth={sw("hair")} />
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" {...labelProps(4.8, "ink-3", 0)}>
                  {p}
                </text>
              </g>
            );
          })}
        </g>
      </Sequence>
      {peak !== undefined && <path d={radialLine(cx, cy, R - 4, R + 4, toA(clamp(peak, -20, 3)))} stroke={tone("accent")} strokeWidth={sw("medium")} />}
      <g clipPath={`url(#${clipId})`}>
        <line x1={r2(bx)} y1={r2(by)} x2={r2(nx)} y2={r2(ny)} stroke={tone("ink")} strokeWidth={sw("light")} />
      </g>
      <line x1={8} y1={height - 14} x2={width - 8} y2={height - 14} stroke={tone("ink-4")} strokeWidth={sw("hair")} />
      <text x={10} y={height - 22} {...labelProps(13, "ink-2", 0.3)}>
        {label}
      </text>
      <text x={8} y={height - 4} {...labelProps(5, "ink-3", 0.18)}>
        {caption}
      </text>
      <text x={width - 8} y={height - 4} textAnchor="end" {...labelProps(6.5, value > 0 ? "alert" : "ink", 0.04)}>
        {value >= 0 ? "+" : "−"}
        {Math.abs(value).toFixed(1)} dB
      </text>
      <rect x={width - 16} y={6} width={8} height={5} fill={peak !== undefined && peak > 0 ? tone("alert") : "none"} stroke={tone(peak !== undefined && peak > 0 ? "alert" : "ink-3")} strokeWidth={sw("hair")} />
      <text x={width - 19} y={8.5} textAnchor="end" dominantBaseline="central" {...labelProps(4.8, "ink-3", 0.16)}>
        PEAK
      </text>
    </>
  );
}

export const AnalogSignalMeter = defineChart<AnalogSignalMeterProps>("AnalogSignalMeter", { width: 260, height: 150 }, AnalogSignalMeterBody);

