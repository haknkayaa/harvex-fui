"use client";

import * as React from "react";
import { Graphic, labelProps, tone, toneAlpha, type Tone } from "@/components/harvex/core/graphic";
import { noise1, r2, type Vec2 } from "@/components/harvex/core/math";
import { ChamferedFrame, ConnectorPath, GeometryGrid } from "@/components/harvex/geometry/geometry";
import { TechSymbol } from "@/components/harvex/symbols/symbols";
import { MultiChannelWaveform, Oscilloscope, SegmentedHistogram, MultiLayerTimeline } from "@/components/harvex/scientific";
import { SystemHealth } from "@/components/harvex/instruments/system-health";
import { Surface } from "@/components/harvex/composition/surface";
import { useObsReducedMotion } from "@/components/obsidian/motion";
import * as S from "@/lib/graphics-samples";

/**
 * Embedded System Diagnostics — the board itself is the layout: subsystem
 * blocks placed as packages on a PCB, joined by orthogonally routed buses.
 * Each block carries its own state glyph and a miniature readout; hovering
 * a block isolates it and its nets. Captures from those nets sit below as
 * open bench panels.
 */

type BlockId = "pmic" | "adc" | "sens" | "dma" | "mcu" | "flash" | "radio" | "can" | "wdt" | "xtal";

function useTick(ms = 800) {
  const reduced = useObsReducedMotion();
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setT((v) => v + 1), ms);
    return () => window.clearInterval(id);
  }, [reduced, ms]);
  return t;
}

const BG = "var(--hx-bg, #07090C)";

/* ---------------------------------------------------------------- board -- */

interface BlockProps {
  id: BlockId;
  x: number;
  y: number;
  w: number;
  h: number;
  refdes: string;
  title: string;
  state: string;
  stateTone?: Tone;
  pins?: [number, number]; // pins per horizontal / vertical edge
  focus: BlockId | null;
  setFocus: (id: BlockId | null) => void;
  children?: React.ReactNode;
}

function Block({ id, x, y, w, h, refdes, title, state, stateTone = "ink-2", pins, focus, setFocus, children }: BlockProps) {
  const dim = focus !== null && focus !== id;
  const on = focus === id;
  return (
    <g
      opacity={dim ? 0.32 : 1}
      style={{ transition: "opacity 160ms", cursor: "pointer" }}
      onPointerEnter={() => setFocus(id)}
      onPointerLeave={() => setFocus(null)}
      onFocus={() => setFocus(id)}
      onBlur={() => setFocus(null)}
      tabIndex={0}
      role="button"
      aria-label={`${refdes} ${title}`}
    >
      {pins &&
        [0, 1].map((side) =>
          Array.from({ length: pins[0] }, (_, i) => {
            const px = r2(x + ((i + 1) * w) / (pins[0] + 1));
            return <rect key={`h${side}${i}`} x={px - 1.6} y={side ? y + h : y - 4} width={3.2} height={4} fill={tone("ink-4")} />;
          })
        )}
      {pins &&
        [0, 1].map((side) =>
          Array.from({ length: pins[1] }, (_, i) => {
            const py = r2(y + ((i + 1) * h) / (pins[1] + 1));
            return <rect key={`v${side}${i}`} x={side ? x + w : x - 4} y={py - 1.6} width={4} height={3.2} fill={tone("ink-4")} />;
          })
        )}
      <rect x={x} y={y} width={w} height={h} fill={BG} />
      <ChamferedFrame x={x} y={y} width={w} height={h} chamfer={[0, 7, 0, 0]} tone={on ? "accent" : stateTone === "warn" ? "warn" : "ink-3"} weight={on ? "regular" : "fine"} />
      <circle cx={x + 5} cy={y + h - 5} r={1.4} fill={tone("ink-4")} />
      <text x={x + 8} y={y + 12} {...labelProps(6, "ink-3", 0.16)}>
        {refdes}
      </text>
      <text x={x + 8 + refdes.length * 4.6 + 6} y={y + 12} {...labelProps(7.2, "ink", 0.08)}>
        {title}
      </text>
      <TechSymbol name={state} x={x + w - 16} y={y + 10} size={12} tone={stateTone} />
      <line x1={x} y1={y + 19} x2={x + w - 7} y2={y + 19} stroke={tone("ink-4")} strokeWidth={0.5} />
      {children}
    </g>
  );
}

function KV({ x, y, k, v, unit, t: tn = "ink" }: { x: number; y: number; k: string; v: string; unit?: string; t?: Tone }) {
  return (
    <g>
      <text x={x} y={y} {...labelProps(5.6, "ink-3", 0.14)}>
        {k}
      </text>
      <text x={x} y={y + 11} {...labelProps(9, tn, 0.02)}>
        {v}
        {unit && <tspan fontSize={5.6} fill={tone("ink-3")}> {unit}</tspan>}
      </text>
    </g>
  );
}

function Bar({ x, y, w, v, mark, t: tn = "accent" }: { x: number; y: number; w: number; v: number; mark?: number; t?: Tone }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={3} fill={tone("ink-5")} />
      <rect x={x} y={y} width={r2(w * Math.max(0, Math.min(1, v)))} height={3} fill={tone(tn)} />
      {mark !== undefined && <line x1={r2(x + w * mark)} y1={y - 2} x2={r2(x + w * mark)} y2={y + 5} stroke={tone("alert")} strokeWidth={0.75} />}
    </g>
  );
}

function arcD(cx: number, cy: number, r: number, frac: number) {
  const f = Math.max(0.001, Math.min(0.999, frac));
  const a = -Math.PI / 2 + f * Math.PI * 2;
  return `M${r2(cx)} ${r2(cy - r)}A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}`;
}

function Spark({ x, y, w, h, values }: { x: number; y: number; w: number; h: number; values: number[] }) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const d = values.map((v, i) => `${i ? "L" : "M"}${r2(x + (i / (values.length - 1)) * w)} ${r2(y + h - ((v - lo) / (hi - lo || 1)) * h)}`).join("");
  return <path d={d} fill="none" stroke={tone("ink-2")} strokeWidth={0.7} strokeLinejoin="round" />;
}

interface Net {
  id: string;
  a: BlockId;
  b?: BlockId;
  points: Vec2[];
  label: string;
  at: Vec2;
  flow?: boolean;
  dash?: string;
  tone?: Tone;
}

const NETS: Net[] = [
  { id: "pwr", a: "pmic", b: "mcu", points: [[250, 166], [600, 166], [600, 200]], label: "3V3 · 1V8 RAILS", at: [262, 161], dash: "4 2", tone: "ink-3" },
  { id: "j1", a: "pmic", points: [[30, 214], [44, 214], [44, 150], [60, 150]], label: "", at: [0, 0], tone: "ink-3" },
  { id: "adc", a: "adc", b: "dma", points: [[250, 270], [400, 270], [400, 152]], label: "SAR 12b · 1 MS/s", at: [262, 265], flow: true },
  { id: "ahb", a: "dma", b: "mcu", points: [[470, 114], [530, 114], [530, 200]], label: "AHB", at: [478, 109], flow: true },
  { id: "qspi", a: "mcu", b: "flash", points: [[690, 200], [690, 148]], label: "QSPI · 80 MHz", at: [695, 180], flow: true },
  { id: "uart", a: "mcu", b: "radio", points: [[750, 236], [860, 236], [860, 130], [900, 130]], label: "UART3 · 921.6k", at: [760, 231], flow: true },
  { id: "can", a: "mcu", b: "can", points: [[750, 330], [860, 330], [860, 382], [900, 382]], label: "CAN1 · 500 kbit/s", at: [760, 325], tone: "warn" },
  { id: "j2", a: "can", points: [[1100, 382], [1168, 382]], label: "J2", at: [1150, 377], tone: "warn" },
  { id: "i2c", a: "sens", b: "mcu", points: [[250, 440], [290, 440], [290, 352], [500, 352]], label: "I²C1 · 400 kHz", at: [298, 347], flow: true },
  { id: "iwdg", a: "wdt", b: "mcu", points: [[470, 446], [530, 446], [530, 380]], label: "IWDG", at: [478, 441] },
  { id: "clk", a: "xtal", b: "mcu", points: [[640, 420], [640, 380]], label: "HSE", at: [645, 404] },
];

function Board({ t }: { t: number }) {
  const [focus, setFocus] = React.useState<BlockId | null>(null);
  const n = (k: number, s: number) => noise1(t / k, s);
  const v33 = 3.302 + 0.004 * n(3, 1);
  const v18 = 1.799 + 0.002 * n(3, 2);
  const vbat = 3.91 - (t % 400) * 0.0004;
  const cpu = 0.63 + 0.08 * n(2, 3);
  const heap = 0.71 + 0.02 * n(9, 4);
  const tec = Math.round(96 + 10 * n(4, 5));
  const rssi = Math.round(-71 + 4 * n(3, 6));
  const wdt = ((t * 0.37) % 1 + 1) % 1;
  const adcTrace = Array.from({ length: 48 }, (_, i) => noise1((i + t * 3) / 6, 8) + 0.4 * Math.sin((i + t * 3) / 2.2));
  const p = { focus, setFocus };
  const netOpacity = (net: Net) => (focus === null || net.a === focus || net.b === focus ? 1 : 0.18);

  return (
    <Graphic width={1200} height={520} fluid title="Board-level block diagram of the controller">
      {/* PCB outline, keep-out and mounting holes */}
      <GeometryGrid x={24} y={26} width={1152} height={474} cell={12} major={8} tone="ink-5" opacity={0.6} />
      <ChamferedFrame x={14} y={16} width={1172} height={494} chamfer={[22, 22, 22, 22]} tone="ink-3" />
      <ChamferedFrame x={20} y={22} width={1160} height={482} chamfer={[18, 18, 18, 18]} tone="ink-5" />
      {[
        [42, 42],
        [1158, 42],
        [42, 484],
        [1158, 484],
      ].map(([cx, cy]) => (
        <g key={`${cx}${cy}`}>
          <circle cx={cx} cy={cy} r={7} fill="none" stroke={tone("ink-3")} strokeWidth={0.6} />
          <circle cx={cx} cy={cy} r={3.2} fill="none" stroke={tone("ink-4")} strokeWidth={0.6} />
        </g>
      ))}
      <text x={1158} y={12} textAnchor="end" {...labelProps(6, "ink-3", 0.18)}>
        PCB HX-ECU-7 · REV C · 4-LAYER · 1.6 mm
      </text>
      <text x={60} y={12} {...labelProps(6, "ink-3", 0.18)}>
        HOVER A PACKAGE TO ISOLATE ITS NETS
      </text>

      {/* Edge connectors */}
      <rect x={14} y={196} width={16} height={130} fill={BG} stroke={tone("ink-3")} strokeWidth={0.6} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={18} y={202 + i * 12} width={8} height={6} fill="none" stroke={tone("ink-3")} strokeWidth={0.5} />
      ))}
      <text x={36} y={322} {...labelProps(5.6, "ink-3", 0.14)}>
        J1 · 12 V / SWD
      </text>
      <rect x={1168} y={360} width={18} height={46} fill={BG} stroke={tone("warn")} strokeWidth={0.6} />
      {Array.from({ length: 3 }, (_, i) => (
        <circle key={i} cx={1177} cy={369 + i * 14} r={2.6} fill="none" stroke={tone("warn")} strokeWidth={0.5} />
      ))}

      {/* Nets first, so packages occlude them */}
      {NETS.map((net) => (
        <g key={net.id} opacity={netOpacity(net)} style={{ transition: "opacity 160ms" }}>
          <ConnectorPath points={net.points} flow={net.flow} dash={net.dash} tone={net.tone ?? "ink-2"} weight={focus && (net.a === focus || net.b === focus) ? "regular" : "fine"} nodes={false} endCap={net.b ? "open-arrow" : "none"} />
          {net.label && (
            <text x={net.at[0]} y={net.at[1]} {...labelProps(5.8, net.tone === "warn" ? "warn" : "ink-2", 0.12)}>
              {net.label}
            </text>
          )}
        </g>
      ))}

      {/* U2 PMIC */}
      <Block id="pmic" x={60} y={60} w={190} h={118} refdes="U2" title="PMIC" state="state.nominal" pins={[6, 4]} {...p}>
        {[
          ["3V3", v33, 3.3, 3.465],
          ["1V8", v18, 1.8, 1.89],
          ["VBAT", vbat, 4.2, 4.25],
        ].map(([k, v, nom, max], i) => (
          <g key={k as string}>
            <text x={70} y={r2(98 + i * 25)} {...labelProps(5.6, "ink-3", 0.14)}>
              {k as string}
            </text>
            <text x={240} y={r2(98 + i * 25)} textAnchor="end" {...labelProps(8.5, "ink", 0.02)}>
              {(v as number).toFixed(3)}
              <tspan fontSize={5.6} fill={tone("ink-3")}> V</tspan>
            </text>
            <Bar x={70} y={r2(103 + i * 25)} w={170} v={(v as number) / (max as number)} mark={(nom as number) / (max as number)} t="ink-2" />
          </g>
        ))}
      </Block>

      {/* U5 AFE / ADC */}
      <Block id="adc" x={60} y={232} w={190} h={112} refdes="U5" title="AFE · ADC" state="state.sync" pins={[6, 3]} {...p}>
        <GeometryGrid x={70} y={262} width={170} height={44} cell={11} major={4} tone="ink-5" />
        <Spark x={70} y={264} w={170} h={40} values={adcTrace} />
        <KV x={70} y={320} k="ENOB" v="10.8" unit="bit" />
        <KV x={130} y={320} k="SINAD" v="66.7" unit="dB" />
        <KV x={194} y={320} k="FS" v="1.00" unit="M" />
      </Block>

      {/* Sensor cluster */}
      <Block id="sens" x={60} y={398} w={190} h={84} refdes="S1–3" title="SENSORS" state="state.nominal" {...p}>
        {[
          ["sensor.inertial", "IMU", `${(0.98 + 0.02 * n(2, 9)).toFixed(2)} g`],
          ["sensor.thermal", "TEMP", `${(41.2 + 0.8 * n(5, 10)).toFixed(1)} °C`],
          ["sensor.pressure", "BARO", `${(101.3 + 0.1 * n(6, 11)).toFixed(1)} kPa`],
        ].map(([sym, k, v], i) => (
          <g key={k}>
            <TechSymbol name={sym} x={82 + i * 60} y={438} size={16} tone="ink-2" />
            <text x={74 + i * 60} y={460} {...labelProps(5.4, "ink-3", 0.14)}>
              {k}
            </text>
            <text x={74 + i * 60} y={471} {...labelProps(7, "ink", 0.02)}>
              {v}
            </text>
          </g>
        ))}
      </Block>

      {/* U4 DMA */}
      <Block id="dma" x={330} y={76} w={140} h={76} refdes="U1.D" title="DMA2" state="state.sync" {...p}>
        <KV x={340} y={110} k="STREAM 0 · ADC → SRAM" v="1.94" unit="MB/s" />
        <Bar x={340} y={134} w={120} v={((t * 0.13) % 1 + 1) % 1} t="accent" />
        <text x={460} y={146} textAnchor="end" {...labelProps(5.2, "ink-3", 0.12)}>
          HT / TC IRQ
        </text>
      </Block>

      {/* U1 MCU — the dominant package */}
      <Block id="mcu" x={500} y={200} w={250} h={180} refdes="U1" title="MCU · CORTEX-M7 · 480 MHz" state="state.nominal" pins={[16, 10]} {...p}>
        <circle cx={560} cy={282} r={34} fill="none" stroke={tone("ink-5")} strokeWidth={4} />
        <path d={arcD(560, 282, 34, cpu)} fill="none" stroke={tone("accent")} strokeWidth={4} />
        <circle cx={560} cy={282} r={26} fill="none" stroke={tone("ink-5")} strokeWidth={2} />
        <path d={arcD(560, 282, 26, heap)} fill="none" stroke={tone("ink-2")} strokeWidth={2} />
        <text x={560} y={282} textAnchor="middle" {...labelProps(13, "ink", 0)}>
          {Math.round(cpu * 100)}
          <tspan fontSize={6} fill={tone("ink-3")}>%</tspan>
        </text>
        <text x={560} y={293} textAnchor="middle" {...labelProps(5.2, "ink-3", 0.16)}>
          CPU
        </text>
        <KV x={612} y={240} k="HEAP" v={`${Math.round(heap * 100)}`} unit="% · 512K" />
        <KV x={612} y={268} k="IRQ RATE" v={`${(14.2 + 0.6 * n(2, 12)).toFixed(1)}`} unit="k/s" />
        <KV x={612} y={296} k="STACK HWM" v="1 836" unit="/ 4 096 B" />
        <KV x={680} y={240} k="T_J" v={`${(52 + 1.5 * n(4, 13)).toFixed(1)}`} unit="°C" />
        <KV x={680} y={268} k="UPTIME" v={`${(41 * 3600 + 17 * 60 + t).toLocaleString("en-US")}`} unit="s" />
        <line x1={510} y1={330} x2={740} y2={330} stroke={tone("ink-4")} strokeWidth={0.5} />
        {["CTRL", "CAN", "TLM", "LOG", "IDLE"].map((task, i) => {
          const share = [0.31, 0.12, 0.14, 0.06, 0.37][i];
          const x0 = 510 + [0, 0.31, 0.43, 0.57, 0.63][i] * 230;
          return (
            <g key={task}>
              <rect x={r2(x0)} y={338} width={r2(share * 230 - 1.5)} height={6} fill={i === 0 ? tone("accent") : toneAlpha("ink", 0.12 + 0.12 * (4 - i))} />
              <text x={r2(x0)} y={355} {...labelProps(5, "ink-3", 0.12)}>
                {task}
              </text>
              <text x={r2(x0)} y={365} {...labelProps(6, "ink-2", 0.02)}>
                {Math.round(share * 100)}%
              </text>
            </g>
          );
        })}
      </Block>

      {/* U3 QSPI flash */}
      <Block id="flash" x={560} y={56} w={180} h={92} refdes="U3" title="NOR FLASH · 128 Mb" state="state.nominal" pins={[4, 0]} {...p}>
        <KV x={570} y={92} k="WEAR" v="12.4" unit="%" />
        <KV x={630} y={92} k="WRITE" v={`${(3.1 + 0.4 * n(2, 14)).toFixed(1)}`} unit="MB/s" />
        <KV x={696} y={92} k="ECC" v="0" />
        <Bar x={570} y={124} w={160} v={0.124} t="ink-2" />
        <text x={570} y={138} {...labelProps(5.2, "ink-3", 0.12)}>
          P/E CYCLES 12 400 / 100 000
        </text>
      </Block>

      {/* U6 radio */}
      <Block id="radio" x={900} y={66} w={200} h={124} refdes="U6" title="RADIO · 868 MHz" state="state.locked" pins={[0, 4]} {...p}>
        {[0, 1, 2, 3, 4].map((i) => {
          const lit = rssi > -95 + i * 8;
          return <rect key={i} x={912 + i * 9} y={r2(130 - (i + 1) * 6)} width={6} height={(i + 1) * 6} fill={lit ? tone("ink") : tone("ink-5")} />;
        })}
        <KV x={970} y={104} k="RSSI" v={`${rssi}`} unit="dBm" />
        <KV x={1030} y={104} k="SNR" v={`${(9.4 + 0.8 * n(3, 15)).toFixed(1)}`} unit="dB" />
        <KV x={912} y={152} k="PER" v="0.21" unit="%" />
        <KV x={970} y={152} k="TX" v="+14" unit="dBm" />
        <KV x={1030} y={152} k="CH" v="3 / 8" />
        <path d="M1100 92h16v-26" fill="none" stroke={tone("ink-3")} strokeWidth={0.6} />
        <TechSymbol name="signal.strength" x={1124} y={58} size={14} tone="ink-2" />
        <text x={1110} y={42} {...labelProps(5.4, "ink-3", 0.14)}>
          ANT1
        </text>
      </Block>

      {/* U7 CAN transceiver — degraded */}
      <Block id="can" x={900} y={330} w={200} h={104} refdes="U7" title="CAN XCVR" state="state.degraded" stateTone="warn" pins={[0, 3]} {...p}>
        <KV x={912} y={366} k="TX ERR (TEC)" v={`${tec}`} unit="/ 255" t="warn" />
        <KV x={1010} y={366} k="RX ERR (REC)" v="12" unit="/ 255" />
        <Bar x={912} y={396} w={176} v={tec / 255} mark={128 / 255} t="warn" />
        <text x={r2(912 + (176 * 128) / 255 + 3)} y={410} {...labelProps(5.2, "alert", 0.12)}>
          ERROR-PASSIVE @ 128
        </text>
        <text x={912} y={424} {...labelProps(5.4, "ink-3", 0.12)}>
          BUS LOAD {Math.round(38 + 4 * n(2, 16))}% · STUFF ERR ×7
        </text>
      </Block>

      {/* Watchdog */}
      <Block id="wdt" x={330} y={410} w={140} h={72} refdes="U1.W" title="IWDG" state="state.locked" {...p}>
        <text x={340} y={442} {...labelProps(5.6, "ink-3", 0.14)}>
          WINDOW 8–32 ms
        </text>
        <rect x={340} y={450} width={120} height={8} fill="none" stroke={tone("ink-4")} strokeWidth={0.5} />
        <rect x={r2(340 + 120 * 0.25)} y={450} width={r2(120 * 0.75)} height={8} fill={toneAlpha("ink", 0.08)} />
        <line x1={r2(340 + 120 * (0.25 + 0.6 * wdt))} y1={447} x2={r2(340 + 120 * (0.25 + 0.6 * wdt))} y2={461} stroke={tone("accent")} strokeWidth={1.2} />
        <text x={340} y={474} {...labelProps(5.6, "ink-2", 0.08)}>
          LAST KICK {Math.round(8 + 22 * wdt)} ms · RESETS 0
        </text>
      </Block>

      {/* Crystal */}
      <Block id="xtal" x={590} y={420} w={124} h={56} refdes="Y1" title="HSE" state="state.sync" {...p}>
        <text x={600} y={452} {...labelProps(9, "ink", 0.02)}>
          25.000 012
          <tspan fontSize={5.6} fill={tone("ink-3")}> MHz</tspan>
        </text>
        <text x={600} y={467} {...labelProps(5.4, "ink-3", 0.12)}>
          +0.48 ppm · PLL LOCK
        </text>
      </Block>
    </Graphic>
  );
}

/* ---------------------------------------------------------- bench panels -- */

const FAULTS: { code: string; t: string; msg: string; sev: "alert" | "warn" | "ok" }[] = [
  { code: "0x2E", t: "41:17:06.212", msg: "CAN1 TEC > 96 · bus-off risk", sev: "warn" },
  { code: "0x31", t: "41:16:58.004", msg: "CTRL deadline miss · 620 µs", sev: "alert" },
  { code: "0x09", t: "41:12:40.880", msg: "Flash ECC corrected (1 bit)", sev: "ok" },
  { code: "0x2E", t: "41:09:13.551", msg: "CAN1 stuff error burst ×7", sev: "warn" },
];

function ctrlSpans(): { start: number; end: number; state?: "active" | "fault" | "planned" | "maintenance"; label?: string }[] {
  return Array.from({ length: 10 }, (_, k) => (k === 6 ? { start: 6, end: 6.62, state: "fault" as const, label: "OVR" } : { start: k, end: k + 0.28 }));
}

export function EmbeddedDiagnostics() {
  const t = useTick();
  const bus = React.useMemo(() => S.busCapture(240, 71), []);
  const ripple = React.useMemo(() => S.waveform(400, 9, [[6, 1, 0], [30, 0.25, 0.3]], 0.15).map((v) => v * 0.012), []);
  const sw = React.useMemo(() => S.waveform(400, 10, [[24, 1, 0]], 0).map((v) => (v > 0 ? 3.3 : 0)), []);
  const isr = React.useMemo(() => S.latencySamples(900, 5).map((v) => v / 10), []);
  const load = React.useMemo(() => S.series(80, 12, 62, 12), []);
  const cursor = r2(((t * 0.23) % 10 + 10) % 10);

  return (
    <div className="relative p-6 sm:p-8">
      {/* Device strip */}
      <div className="mb-5 grid items-end gap-x-10 gap-y-3 font-mono md:grid-cols-[1fr_auto]">
        <div>
          <div className="text-[10px] tracking-[0.22em] text-[var(--obs-text-dim)]">TARGET · HX-ECU-7 · SN 07-2291-C · SWD @ 4 MHz</div>
          <div className="mt-1 flex items-baseline gap-4">
            <span className="text-[22px] font-light text-[var(--obs-text)]">Embedded diagnostics</span>
            <span className="border border-[color:var(--obs-warn,#D9A441)]/60 px-1.5 py-px text-[10px] tracking-[0.16em] text-[color:var(--obs-warn,#D9A441)]">1 DEGRADED</span>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-x-8 text-[10px] tracking-[0.12em] sm:grid-cols-5">
          {[
            ["FIRMWARE", "4.2.1-rc3"],
            ["RTOS", "TICK 1 kHz"],
            ["BUILD", "a6ae930"],
            ["CORE", "VDD 1.21 V"],
            ["LINK", "J-LINK OK"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[var(--obs-text-dim)]">{k}</dt>
              <dd className="obs-tabular text-[var(--obs-text)]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Board t={t} />

      <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-3">
        <Surface mode="panel" code="P1" title="SPI1 capture · flash" meta="LOGIC 4 CH · 48 MS/s">
          <MultiChannelWaveform fluid sampleRate={48e6} cursor={0.42} label="CMD 0x0B FAST READ" channels={[
            { label: "CS#", values: bus.cs, range: [-0.4, 1.4] },
            { label: "SCK", values: bus.sck, range: [-0.4, 1.4], tone: "ink-2" },
            { label: "MOSI", values: bus.mosi, range: [-0.4, 1.4], tone: "accent" },
            { label: "MISO", values: bus.miso, range: [-0.4, 1.4] },
          ]} />
        </Surface>
        <Surface mode="panel" code="P2" title="3V3 rail ripple" meta="AC · 20 MHz BWL">
          <Oscilloscope fluid timePerDiv={0.000002} triggerLevel={0} triggerPosition={0.25} label="BUCK OUTPUT" traces={[
            { label: "3V3 AC", values: ripple, voltsPerDiv: 0.01, offset: 0.02 },
            { label: "SW NODE", values: sw, voltsPerDiv: 2, offset: -6, tone: "ink-3" },
          ]} />
        </Surface>
        <Surface mode="panel" code="P3" title="ISR entry latency" meta="EXTI0 · n = 900">
          <SegmentedHistogram fluid samples={isr} domain={[0, 11]} bins={28} unit="µs" thresholds={[{ value: 8, label: "BUDGET" }]} label="LATENCY · µs" />
        </Surface>
      </div>

      <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Surface mode="frameless" code="P4" title="RTOS schedule · last 10 ms" meta="TRACE · SEGGER SYSVIEW">
          <MultiLayerTimeline fluid domain={[0, 10]} cursor={cursor} format={(v) => `${v} ms`} tracks={[
            { label: "CTRL 1k", spans: ctrlSpans(), events: [{ t: 6.62, label: "DEADLINE", kind: "alert" }] },
            { label: "CAN RX", spans: [{ start: 0.4, end: 0.7 }, { start: 2.2, end: 2.5 }, { start: 4.9, end: 5.6, state: "maintenance", label: "RETX" }, { start: 8.1, end: 8.4 }] },
            { label: "TELEMETRY", spans: [{ start: 1.3, end: 3.4, label: "FRAME 2207" }, { start: 7.2, end: 8.9, label: "FRAME 2208" }] },
            { label: "LOGGER", spans: [{ start: 3.6, end: 4.6 }, { start: 9.1, end: 10, state: "planned" }], events: [{ t: 4.6, label: "FLUSH", kind: "milestone" }] },
            { label: "CPU LOAD", series: load },
          ]} />
        </Surface>
        <div className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <div className="mx-auto w-full max-w-[280px]">
            <SystemHealth fluid score={Math.round(86 + 2 * noise1(t / 6, 17))} label="DEVICE HEALTH" subsystems={[
              { label: "PWR", status: "ok", load: 0.48 },
              { label: "MCU", status: "ok", load: 0.63 },
              { label: "CAN", status: "warn", load: 0.88 },
              { label: "RF", status: "ok", load: 0.41 },
              { label: "MEM", status: "ok", load: 0.12 },
              { label: "SNS", status: "ok", load: 0.3 },
            ]} />
          </div>
          <Surface mode="dense" code="E" title="Fault log" meta="DTC · LAST 4">
            <ul className="font-mono text-[10.5px]">
              {FAULTS.map((f, i) => (
                <li key={i} className="grid grid-cols-[34px_1fr] gap-x-2 border-t border-[var(--obs-ink)]/[0.07] py-1.5 first:border-t-0">
                  <span className={f.sev === "alert" ? "text-[color:var(--obs-alert,#E5484D)]" : f.sev === "warn" ? "text-[color:var(--obs-warn,#D9A441)]" : "text-[var(--obs-text-muted)]"}>{f.code}</span>
                  <span className="text-[var(--obs-text)]">{f.msg}</span>
                  <span />
                  <span className="obs-tabular text-[9.5px] text-[var(--obs-text-dim)]">{f.t}</span>
                </li>
              ))}
            </ul>
          </Surface>
        </div>
      </div>
    </div>
  );
}
