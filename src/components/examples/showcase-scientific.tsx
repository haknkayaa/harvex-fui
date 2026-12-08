"use client";

import * as React from "react";
import { Graphic, labelProps, tone, toneAlpha, FONT_MONO } from "@/components/harvex/core/graphic";
import { r2 } from "@/components/harvex/core/math";
import { CoordinateAxis, AlignmentGuide, GeometryGrid } from "@/components/harvex/geometry/geometry";
import { TechSymbol } from "@/components/harvex/symbols/symbols";
import { Spectrogram, ContourPlot, ScatterPlot, CorrelationMatrix } from "@/components/harvex/scientific";
import { Surface } from "@/components/harvex/composition/surface";
import { useObsReducedMotion } from "@/components/obsidian/motion";
import * as S from "@/lib/graphics-samples";

/**
 * Scientific Analysis Interface — a single dominant field (spectrogram) with
 * marginal projections that share its axes: the frequency slice below shares
 * the x axis, the time trace on the right shares the y axis. One linked
 * cursor drives all three. The analysis column on the right is a stack of
 * open surfaces (dense / frameless / overlay) rather than cards.
 */

const ROWS = 72;
const COLS = 128;
const FREQ: [number, number] = [0, 24]; // kHz
const DURATION = 7.2; // s visible
const FS = 48; // kHz

// Outer coordinate space and the spectrogram plot rectangle inside it
// (Spectrogram's own margins are [20, 40, 24, 30] on a 640×380 space).
const W = 780;
const H = 560;
const P = { x0: 30, x1: 600, y0: 20, y1: 356 };
const PW = P.x1 - P.x0;
const PH = P.y1 - P.y0;
const STRIP = { x0: 652, x1: 764 };
const SLICE = { y0: 396, y1: 528 };

const toDb = (v: number) => -72 + v * 72;
const colX = (c: number) => P.x0 + ((c + 0.5) / COLS) * PW;
const rowY = (r: number) => P.y0 + ((r + 0.5) / ROWS) * PH;
const kHz = (c: number) => FREQ[0] + ((c + 0.5) / COLS) * (FREQ[1] - FREQ[0]);
const secs = (r: number) => ((r + 0.5) / ROWS) * DURATION;

function useLiveClock(enabled: boolean, ms = 650) {
  const reduced = useObsReducedMotion();
  const [t, setT] = React.useState(240);
  React.useEffect(() => {
    if (reduced || !enabled) return;
    const id = window.setInterval(() => setT((v) => v + 1), ms);
    return () => window.clearInterval(id);
  }, [reduced, enabled, ms]);
  return { t, live: enabled && !reduced };
}

/** Local maxima above a floor, strongest first. */
function peaks(row: ArrayLike<number>, floor = 0.42, n = 3) {
  const out: { c: number; v: number }[] = [];
  for (let c = 2; c < row.length - 2; c++) {
    const v = row[c];
    if (v > floor && v >= row[c - 1] && v >= row[c + 1] && v >= row[c - 2] && v >= row[c + 2]) out.push({ c, v });
  }
  return out.sort((a, b) => b.v - a.v).slice(0, n);
}

/** Callout with a dark backing plate so it stays legible over the raster. */
function FieldCallout({ x, y, dx, dy, title, value }: { x: number; y: number; dx: number; dy: number; title: string; value: string }) {
  const ex = x + dx;
  const ey = y + dy;
  const right = dx >= 0;
  const w = Math.max(title.length * 3.6, value.length * 5.4) + 10;
  const bx = right ? ex : ex - w;
  return (
    <g>
      <circle cx={x} cy={y} r={3.2} fill="none" stroke={tone("ink")} strokeWidth={0.75} />
      <circle cx={x} cy={y} r={0.8} fill={tone("ink")} />
      <path d={`M${r2(x)} ${r2(y)}L${r2(ex)} ${r2(ey)}`} stroke={tone("ink")} strokeWidth={0.5} fill="none" />
      <rect x={r2(bx)} y={r2(ey - 9)} width={r2(w)} height={20} fill="color-mix(in srgb, var(--obs-bg) 82%, transparent)" stroke={tone("ink-3")} strokeWidth={0.5} />
      <text x={r2(bx + 5)} y={r2(ey - 1.5)} {...labelProps(4.8, "ink-3", 0.18)}>
        {title}
      </text>
      <text x={r2(bx + 5)} y={r2(ey + 7.5)} {...labelProps(7, "ink", 0.02)}>
        {value}
      </text>
    </g>
  );
}

function FieldView({ data, cursor, setCursor, pinned, setPinned, t }: {
  data: Float32Array;
  cursor: { r: number; c: number };
  setCursor: (c: { r: number; c: number }) => void;
  pinned: boolean;
  setPinned: (p: boolean) => void;
  t: number;
}) {
  const sliceRow = Array.from(data.subarray(cursor.r * COLS, (cursor.r + 1) * COLS));
  const column = Array.from({ length: ROWS }, (_, r) => data[r * COLS + cursor.c]);
  const sp = peaks(sliceRow);
  const cx = colX(cursor.c);
  const cy = rowY(cursor.r);
  const v = data[cursor.r * COLS + cursor.c];

  // Feature positions located in the data itself, so callouts sit on the ridges.
  const cr = 46;
  const ridge = (r: number, lo: number, hi: number, avoid = -1) => {
    let best = lo;
    for (let c = lo; c <= hi; c++) {
      if (avoid >= 0 && Math.abs(c - avoid) < 6) continue;
      if (data[r * COLS + c] > data[r * COLS + best]) best = c;
    }
    return best;
  };
  const chirpC = ridge(cr, 8, Math.round(0.8 * COLS), Math.round(0.28 * COLS));
  const chirpRate = ((0.56 / 120) * (FREQ[1] - FREQ[0])) / (DURATION / ROWS); // kHz per s
  const burstC = Math.round(0.73 * COLS);
  let burstR = 2;
  while (burstR < ROWS - 1 && ((((t - burstR) % 18) + 18) % 18) >= 6) burstR++;
  burstR = Math.min(ROWS - 1, burstR + 2);

  const locate = (e: React.MouseEvent<SVGRectElement>) => {
    const el = e.currentTarget;
    const m = el.getScreenCTM();
    if (!m) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return {
      c: Math.max(0, Math.min(COLS - 1, Math.floor(((pt.x - P.x0) / PW) * COLS))),
      r: Math.max(0, Math.min(ROWS - 1, Math.floor(((pt.y - P.y0) / PH) * ROWS))),
    };
  };

  // Slice (shares x with the field) and trace (shares y).
  const sy = (val: number) => SLICE.y1 - val * (SLICE.y1 - SLICE.y0);
  let sliceD = "";
  sliceRow.forEach((val, c) => (sliceD += `${c ? "L" : "M"}${r2(colX(c))} ${r2(sy(val))}`));
  const sliceArea = `${sliceD}L${r2(colX(COLS - 1))} ${SLICE.y1}L${r2(colX(0))} ${SLICE.y1}Z`;
  const tx = (val: number) => STRIP.x0 + val * (STRIP.x1 - STRIP.x0);
  let traceD = "";
  column.forEach((val, r) => (traceD += `${r ? "L" : "M"}${r2(tx(val))} ${r2(rowY(r))}`));

  // Spectrogram expects oldest-first rows; our window is newest-first.
  const raster = React.useMemo(() => {
    const out = new Float32Array(ROWS * COLS);
    for (let r = 0; r < ROWS; r++) out.set(data.subarray(r * COLS, (r + 1) * COLS), (ROWS - 1 - r) * COLS);
    return out;
  }, [data]);

  return (
    <Graphic width={W} height={H} fluid title="Spectrogram with linked frequency slice and time trace">
      <Spectrogram x={0} y={0} width={640} height={380} size={640} data={raster} rows={ROWS} cols={COLS} domain={[0, 1]} freqRange={[0, 24000]} duration={DURATION} unit="REL" label="FIELD · STFT 256 / HANN / 75%" markers={[{ freq: 6720, label: "F0 TONE" }]} />

      {/* Measurement callouts on features */}
      <FieldCallout x={colX(chirpC)} y={rowY(cr)} dx={-70} dy={-26} title="SWEEP RATE" value={`${chirpRate.toFixed(2)} kHz/s`} />
      <FieldCallout x={colX(burstC)} y={rowY(burstR)} dx={34} dy={burstR > 40 ? -40 : 64} title="GATED BURST" value="17.5 kHz · 6/18" />

      {/* Linked cursor */}
      <g pointerEvents="none">
        <line x1={cx} y1={P.y0} x2={cx} y2={SLICE.y1} stroke={tone("accent")} strokeWidth={0.6} strokeDasharray={pinned ? undefined : "2 2"} />
        <line x1={P.x0} y1={cy} x2={STRIP.x1} y2={cy} stroke={tone("accent")} strokeWidth={0.6} strokeDasharray={pinned ? undefined : "2 2"} />
        <rect x={cx - 3} y={cy - 3} width={6} height={6} fill="none" stroke={tone("ink")} strokeWidth={0.75} />
        <g transform={`translate(${r2(cx > P.x1 - 110 ? cx - 108 : cx + 6)} ${r2(cy < P.y0 + 30 ? cy + 6 : cy - 26)})`}>
          <rect width={102} height={20} fill="color-mix(in srgb, var(--obs-bg) 86%, transparent)" stroke={tone("accent-2")} strokeWidth={0.5} />
          <text x={5} y={8} {...labelProps(4.8, "ink-3", 0.16)}>
            {pinned ? "PINNED" : "PROBE"} · T−{secs(cursor.r).toFixed(2)} s
          </text>
          <text x={5} y={16.5} {...labelProps(6.5, "ink", 0.02)}>
            {kHz(cursor.c).toFixed(2)} kHz · {toDb(v).toFixed(1)} dB
          </text>
        </g>
      </g>
      <rect
        x={P.x0}
        y={P.y0}
        width={PW}
        height={PH}
        fill="transparent"
        style={{ cursor: "crosshair" }}
        onPointerMove={(e) => {
          if (pinned) return;
          const c = locate(e);
          if (c) setCursor(c);
        }}
        onClick={(e) => {
          const c = locate(e);
          if (c) setCursor(c);
          setPinned(!pinned);
        }}
      />

      {/* Time trace — shares the field's y axis */}
      <text x={STRIP.x0} y={12} {...labelProps(5, "ink-3", 0.16)}>
        TRACE · {kHz(cursor.c).toFixed(2)} kHz
      </text>
      <GeometryGrid x={STRIP.x0} y={P.y0} width={STRIP.x1 - STRIP.x0} height={PH} cell={PH / 8} major={2} tone="ink-5" />
      <line x1={STRIP.x0} y1={P.y0} x2={STRIP.x0} y2={P.y1} stroke={tone("ink-3")} strokeWidth={0.5} />
      <path d={traceD} fill="none" stroke={tone("ink")} strokeWidth={0.75} strokeLinejoin="round" />
      <CoordinateAxis at={P.y1} range={[STRIP.x0, STRIP.x1]} domain={[-72, 0]} ticks={[-72, -36, 0]} minorPerMajor={3} tickLength={3} />
      <text x={STRIP.x1} y={P.y1 + 16} textAnchor="end" {...labelProps(4.8, "ink-3", 0.16)}>
        dB
      </text>

      {/* Frequency slice — shares the field's x axis */}
      <text x={P.x0} y={SLICE.y0 - 8} {...labelProps(5, "ink-3", 0.16)}>
        SLICE · T−{secs(cursor.r).toFixed(2)} s · {sp.length} PEAKS &gt; −42 dB
      </text>
      <GeometryGrid x={P.x0} y={SLICE.y0} width={PW} height={SLICE.y1 - SLICE.y0} cell={(SLICE.y1 - SLICE.y0) / 4} major={2} tone="ink-5" />
      <path d={sliceArea} fill={toneAlpha("accent", 0.08)} />
      <path d={sliceD} fill="none" stroke={tone("accent")} strokeWidth={0.9} strokeLinejoin="round" />
      <AlignmentGuide orientation="horizontal" at={sy(0.42)} from={P.x0} to={P.x1} label="−42 dB" />
      <CoordinateAxis orientation="left" at={P.x0} range={[SLICE.y1, SLICE.y0]} domain={[-72, 0]} ticks={[-72, -48, -24, 0]} minorPerMajor={1} tickLength={3} />
      <CoordinateAxis at={SLICE.y1} range={[P.x0, P.x1]} domain={[0, 24]} ticks={8} label="kHz" tickLength={3} />
      {sp.map((p, i) => (
        <g key={p.c}>
          <path d={`M${r2(colX(p.c) - 2.5)} ${r2(sy(p.v) - 7)}h5l-2.5 3.5Z`} fill={tone(i === 0 ? "ink" : "ink-2")} />
          <text x={r2(colX(p.c) + 4)} y={r2(sy(p.v) - 4)} {...labelProps(5, i === 0 ? "ink" : "ink-2", 0.04)}>
            M{i + 1} {kHz(p.c).toFixed(2)}k {toDb(p.v).toFixed(1)}
          </text>
        </g>
      ))}
      <text x={W - 2} y={H - 2} textAnchor="end" fontFamily={FONT_MONO} fontSize={5} fill={tone("ink-3")} letterSpacing="0.16em">
        FS {FS} kHz · Δf {(FS / 2 / COLS).toFixed(3)} kHz · CLICK TO {pinned ? "RELEASE" : "PIN"}
      </text>
    </Graphic>
  );
}

const DETECTIONS = [
  { sym: "signal.burst", id: "D-0412", label: "GATED BURST", band: "16.9–18.2 kHz", conf: 0.94 },
  { sym: "signal.carrier", id: "D-0411", label: "TONAL · F0", band: "6.72 kHz", conf: 0.99 },
  { sym: "direction.ascend", id: "D-0409", label: "LINEAR SWEEP", band: "4.3 → 18.0 kHz", conf: 0.87 },
  { sym: "signal.noise", id: "D-0406", label: "BROADBAND RISE", band: "< 3 kHz", conf: 0.61 },
];

export function ScientificAnalysis() {
  const [pinned, setPinned] = React.useState(false);
  const [running, setRunning] = React.useState(true);
  const [cursor, setCursor] = React.useState({ r: 22, c: Math.round(0.28 * COLS) });
  const { t, live } = useLiveClock(running);
  const data = React.useMemo(() => S.spectrogramWindow(t, ROWS, COLS), [t]);
  const contour = React.useMemo(() => S.field(64, 44, 4), []);
  const scatter = React.useMemo(() => S.scatterSample(), []);
  const corr = React.useMemo(() => S.correlationSample(["CH1", "CH2", "CH3", "CH4", "PRESS", "TEMP", "FLOW"]), []);

  return (
    <div className="relative p-6 sm:p-8">
      <div aria-hidden="true" className="obs-grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

      {/* Run header — a single hairline, no box */}
      <div className="relative mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 border-b border-[var(--obs-ink)]/10 pb-3 font-mono">
        <div>
          <div className="text-[10px] tracking-[0.22em] text-[var(--obs-text-dim)]">RUN 0412 · ACOUSTIC EMISSION · SENSOR ARRAY B</div>
          <div className="mt-1 text-[22px] font-light tracking-[-0.01em] text-[var(--obs-text)]">Spectral analysis</div>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-1 text-[10px] tracking-[0.12em] sm:grid-cols-4">
          {[
            ["SAMPLE RATE", `${FS} kHz`],
            ["WINDOW", "HANN 256"],
            ["FRAME", `t = ${String(t).padStart(5, "0")}`],
            ["SOURCES", "4 TRACKED"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[var(--obs-text-dim)]">{k}</dt>
              <dd className="obs-tabular text-[var(--obs-text)]">{v}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          aria-pressed={!running}
          className="flex items-center gap-2 border border-[var(--obs-ink)]/15 px-2.5 py-1 text-[10px] tracking-[0.16em] text-[var(--obs-text-muted)] transition-colors hover:text-[var(--obs-ink)]"
        >
          <span className={live ? "h-1.5 w-1.5 bg-[var(--obs-accent)]" : "h-1.5 w-1.5 border border-[var(--obs-ink)]/40"} />
          {live ? "ACQUIRING" : "HELD"}
        </button>
      </div>

      <div className="relative grid gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
        {/* Primary field with marginal projections */}
        <div className="min-w-0 space-y-6">
          <FieldView data={data} cursor={cursor} setCursor={setCursor} pinned={pinned} setPinned={setPinned} t={t} />

          {/* Detection ledger: open table, hairline rows only */}
          <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div>
            <table className="w-full border-collapse font-mono text-[10.5px]">
              <thead>
                <tr className="text-left text-[9.5px] tracking-[0.18em] text-[var(--obs-text-dim)]">
                  <th className="pb-2 font-normal">ID</th>
                  <th className="pb-2 font-normal">CLASS</th>
                  <th className="pb-2 font-normal">BAND</th>
                  <th className="pb-2 text-right font-normal">CONF</th>
                </tr>
              </thead>
              <tbody>
                {DETECTIONS.map((d, i) => (
                  <tr key={d.id} className="border-t border-[var(--obs-ink)]/[0.07]">
                    <td className="py-1.5 text-[var(--obs-text-dim)]">{d.id}</td>
                    <td className="py-1.5">
                      <span className="flex items-center gap-2 text-[var(--obs-text)]">
                        <Graphic width={16} height={16} size={14} animate={false}>
                          <TechSymbol name={d.sym} x={8} y={8} size={14} tone={i === 0 ? "accent" : "ink-2"} />
                        </Graphic>
                        {d.label}
                      </span>
                    </td>
                    <td className="obs-tabular py-1.5 text-[var(--obs-text-muted)]">{d.band}</td>
                    <td className="py-1.5">
                      <span className="flex items-center justify-end gap-2">
                        <span className="relative h-[3px] w-16 bg-[var(--obs-ink)]/10">
                          <span className="absolute inset-y-0 left-0" style={{ width: `${d.conf * 100}%`, background: d.conf > 0.8 ? "var(--obs-accent)" : "rgb(var(--obs-ink-rgb) / 0.45)" }} />
                        </span>
                        <span className="obs-tabular w-8 text-right text-[var(--obs-text)]">{d.conf.toFixed(2)}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
              <div className="mt-4 flex gap-6 border-t border-[var(--obs-ink)]/10 pt-3 font-mono text-[10px] tracking-[0.12em] text-[var(--obs-text-dim)]">
                <span>INTEGRATION 7.2 s</span>
                <span>P<sub>FA</sub> 1e−4</span>
                <span className="text-[var(--obs-text-muted)]">CFAR · OS-k 24/32</span>
              </div>
            </div>
            <Surface mode="frameless" code="A3" title="Band energy vs line pressure" meta="OLS · 95% CI">
              <ScatterPlot fluid points={scatter} xLabel="LINE PRESSURE · kPa" yLabel="BAND ENERGY · dB" label="REGRESSION" />
            </Surface>
          </div>
        </div>

        {/* Analysis column: three open surfaces, three different treatments */}
        <div className="grid min-w-0 content-start gap-8 md:grid-cols-2 xl:grid-cols-1">
          <Surface mode="dense" code="A2" title="Source field · isolines" meta="z = Φ(x, y)">
            <ContourPlot fluid data={contour} cols={64} rows={44} levels={12} xDomain={[0, 6.4]} yDomain={[0, 4.4]} label="POTENTIAL · ARRAY PLANE" />
          </Surface>
          <Surface mode="overlay" code="A4" title="Channel correlation" meta="PEARSON r">
          <CorrelationMatrix fluid labels={corr.labels} matrix={corr.matrix} />
          </Surface>
        </div>
      </div>
    </div>
  );
}
