"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke, type PrimitiveBase } from "../core/graphic";

/**
 * Original technical symbol set, drawn on a 24-unit grid with the centre at
 * (12, 12). Strokes use `currentColor`; fills are reserved for state.
 * Extend by adding entries to SYMBOLS (or pass a custom `draw`).
 */

export type SymbolCategory =
  | "state"
  | "sensor"
  | "direction"
  | "geometry"
  | "node"
  | "calibration"
  | "signal"
  | "instrument"
  | "connection"
  | "notation";

export interface SymbolDef {
  category: SymbolCategory;
  label: string;
  draw: () => React.ReactNode;
}

const F = "currentColor";
const dot = (x: number, y: number, r = 1.2) => <circle cx={x} cy={y} r={r} fill={F} stroke="none" />;

export const SYMBOLS: Record<string, SymbolDef> = {
  /* ---- state --------------------------------------------------------- */
  "state.nominal": { category: "state", label: "Nominal", draw: () => <><circle cx={12} cy={12} r={8} />{dot(12, 12, 2.6)}</> },
  "state.standby": { category: "state", label: "Standby", draw: () => <><circle cx={12} cy={12} r={8} strokeDasharray="2 2.2" /><path d="M8.5 12h7" /></> },
  "state.degraded": { category: "state", label: "Degraded", draw: () => <><circle cx={12} cy={12} r={8} /><path d="M4 12a8 8 0 0 0 16 0Z" fill={F} stroke="none" opacity={0.85} /></> },
  "state.fault": { category: "state", label: "Fault", draw: () => <><path d="M12 3.5L20.5 12L12 20.5L3.5 12Z" /><path d="M12 8v5" strokeWidth={1.6} />{dot(12, 15.8, 1.1)}</> },
  "state.locked": { category: "state", label: "Locked", draw: () => <><circle cx={12} cy={12} r={8} /><path d="M12 2v3.5M12 22v-3.5M2 12h3.5M22 12h-3.5" /><rect x={9.8} y={9.8} width={4.4} height={4.4} fill={F} stroke="none" /></> },
  "state.sync": { category: "state", label: "Synchronised", draw: () => <><path d="M5.2 9.5A7.5 7.5 0 0 1 18 6.8" /><path d="M18.8 14.5A7.5 7.5 0 0 1 6 17.2" /><path d="M18.6 3.6v3.6H15M5.4 20.4v-3.6H9" /></> },
  "state.offline": { category: "state", label: "Offline", draw: () => <><circle cx={12} cy={12} r={8} /><path d="M6.4 17.6L17.6 6.4" /></> },
  "state.pending": { category: "state", label: "Pending", draw: () => <><circle cx={12} cy={12} r={8} strokeDasharray="0.8 2.3" />{dot(8.5, 12, 1)}{dot(12, 12, 1)}{dot(15.5, 12, 1)}</> },

  /* ---- sensor -------------------------------------------------------- */
  "sensor.thermal": { category: "sensor", label: "Thermal", draw: () => <><path d="M10 15.6V5a2 2 0 0 1 4 0v10.6" /><circle cx={12} cy={17.5} r={3} /><path d="M12 9v8.5" strokeWidth={1.6} /><path d="M16.5 6h2M16.5 9h1.4M16.5 12h2" /></> },
  "sensor.optical": { category: "sensor", label: "Optical", draw: () => <><path d="M12 3.5l7.4 4.25v8.5L12 20.5l-7.4-4.25v-8.5Z" /><path d="M12 7.5l3.9 2.25v4.5L12 16.5l-3.9-2.25v-4.5Z" transform="rotate(30 12 12)" />{dot(12, 12, 1.3)}</> },
  "sensor.acoustic": { category: "sensor", label: "Acoustic", draw: () => <>{dot(6, 12, 1.6)}<path d="M10 8.5a5 5 0 0 1 0 7" /><path d="M13.4 6a8.6 8.6 0 0 1 0 12" /><path d="M16.8 3.6a12 12 0 0 1 0 16.8" /></> },
  "sensor.pressure": { category: "sensor", label: "Pressure", draw: () => <><circle cx={12} cy={12} r={8} /><path d="M6.4 15.6a6 6 0 1 1 11.2 0" strokeDasharray="1 1.4" /><path d="M12 12L16 8" /><path d="M12 12v0" />{dot(12, 12, 1.4)}<path d="M8 20h8" /></> },
  "sensor.particle": { category: "sensor", label: "Particle", draw: () => <><circle cx={12} cy={12} r={8.5} strokeDasharray="2.5 1.8" />{dot(12, 12, 2)}<path d="M12 5.5v3M12 15.5v3M5.5 12h3M15.5 12h3" /></> },
  "sensor.magnetic": { category: "sensor", label: "Magnetic", draw: () => <><path d="M7 4v8a5 5 0 0 0 10 0V4" /><path d="M5 4h4M15 4h4M5 7.5h4M15 7.5h4" /></> },
  "sensor.inertial": { category: "sensor", label: "Inertial", draw: () => <><circle cx={12} cy={12} r={8.5} /><ellipse cx={12} cy={12} rx={8.5} ry={3.2} /><ellipse cx={12} cy={12} rx={3.2} ry={8.5} />{dot(12, 12, 1.2)}</> },
  "sensor.proximity": { category: "sensor", label: "Proximity", draw: () => <><path d="M3 19h18" /><path d="M8 19a4 4 0 0 1 8 0" /><path d="M5 19a7 7 0 0 1 14 0" strokeDasharray="1.6 1.6" /><path d="M12 4v6" /><path d="M10 8l2 2 2-2" /></> },

  /* ---- direction ----------------------------------------------------- */
  "direction.heading": { category: "direction", label: "Heading", draw: () => <><circle cx={12} cy={12} r={8.5} strokeDasharray="0.6 2.07" /><path d="M12 5l3.6 10L12 13l-3.6 2Z" fill={F} stroke="none" /></> },
  "direction.bearing": { category: "direction", label: "Bearing", draw: () => <><circle cx={12} cy={12} r={8.5} /><path d="M12 12l5.5-5.5" /><path d="M12 6a6 6 0 0 1 4.24 1.76" strokeDasharray="1 1" /><path d="M12 3.5v3" />{dot(12, 12, 1.2)}</> },
  "direction.ascend": { category: "direction", label: "Ascend", draw: () => <path d="M6 12.5l6-6 6 6M6 18l6-6 6 6" /> },
  "direction.descend": { category: "direction", label: "Descend", draw: () => <path d="M6 6l6 6 6-6M6 11.5l6 6 6-6" /> },
  "direction.rotate": { category: "direction", label: "Rotate CW", draw: () => <><path d="M12 4a8 8 0 1 1-8 8" /><path d="M9.5 1.8L12 4l-2.2 2.6" /><path d="M4 12h0" />{dot(12, 12, 1)}</> },
  "direction.converge": { category: "direction", label: "Converge", draw: () => <><path d="M3 3l5.5 5.5M21 3l-5.5 5.5M3 21l5.5-5.5M21 21l-5.5-5.5" /><path d="M8.5 5v3.5H5M15.5 5v3.5H19M8.5 19v-3.5H5M15.5 19v-3.5H19" /></> },
  "direction.diverge": { category: "direction", label: "Diverge", draw: () => <><path d="M9 9L3.5 3.5M15 9l5.5-5.5M9 15l-5.5 5.5M15 15l5.5 5.5" /><path d="M3.5 7V3.5H7M20.5 7V3.5H17M3.5 17v3.5H7M20.5 17v3.5H17" /></> },
  "direction.vector": { category: "direction", label: "Vector", draw: () => <><circle cx={5.5} cy={18.5} r={1.8} /><path d="M6.8 17.2L18.5 5.5" /><path d="M12.5 5.5h6v6" /></> },

  /* ---- geometry ------------------------------------------------------ */
  "geometry.datum": { category: "geometry", label: "Datum", draw: () => <><circle cx={12} cy={12} r={8} /><path d="M12 4a8 8 0 0 1 8 8h-8ZM12 20a8 8 0 0 1-8-8h8Z" fill={F} stroke="none" /></> },
  "geometry.centroid": { category: "geometry", label: "Centroid", draw: () => <><path d="M12 3.5l8.5 15h-17Z" /><path d="M12 3.5v15M3.5 18.5l12.75-7.5M20.5 18.5L7.75 11" strokeWidth={0.6} strokeDasharray="1 1.2" />{dot(12, 13.5, 1.6)}</> },
  "geometry.normal": { category: "geometry", label: "Surface normal", draw: () => <><path d="M3 19h18" /><path d="M12 19V5" /><path d="M9.5 7.5L12 5l2.5 2.5" /><path d="M12 15.5h3.5V19" strokeWidth={0.7} /></> },
  "geometry.tangent": { category: "geometry", label: "Tangent", draw: () => <><circle cx={12} cy={14} r={6.5} /><path d="M2.5 7.5h19" />{dot(12, 7.5, 1.3)}</> },
  "geometry.intersection": { category: "geometry", label: "Intersection", draw: () => <><path d="M3 19L21 6M3 6l18 13" /><circle cx={12} cy={12.5} r={2.6} /></> },
  "geometry.bounds": { category: "geometry", label: "Bounds", draw: () => <><rect x={6} y={6} width={12} height={12} strokeDasharray="1.5 1.5" /><path d="M3 7V3h4M21 7V3h-4M3 17v4h4M21 17v4h-4" /></> },

  /* ---- node ---------------------------------------------------------- */
  "node.primary": { category: "node", label: "Primary node", draw: () => <><rect x={4} y={4} width={16} height={16} /><rect x={8.5} y={8.5} width={7} height={7} fill={F} stroke="none" /></> },
  "node.relay": { category: "node", label: "Relay", draw: () => <><circle cx={12} cy={12} r={5} /><path d="M2 12h5M17 12h5" />{dot(12, 12, 1.4)}</> },
  "node.terminal": { category: "node", label: "Terminal", draw: () => <><path d="M2 12h7" /><circle cx={14} cy={12} r={5} fill={F} /></> },
  "node.cluster": { category: "node", label: "Cluster", draw: () => <><circle cx={12} cy={5.5} r={2.5} /><circle cx={5.5} cy={17} r={2.5} /><circle cx={18.5} cy={17} r={2.5} /><path d="M10.8 7.7L6.7 14.8M13.2 7.7l4.1 7.1M8 17h8" /></> },
  "node.gateway": { category: "node", label: "Gateway", draw: () => <><path d="M12 3.5L20.5 12L12 20.5L3.5 12Z" /><path d="M1.5 12h21" />{dot(12, 12, 1.4)}</> },
  "node.endpoint": { category: "node", label: "Endpoint", draw: () => <><rect x={11} y={7} width={10} height={10} /><path d="M2 12h9" />{dot(16, 12, 1.4)}</> },

  /* ---- calibration --------------------------------------------------- */
  "calibration.zero": { category: "calibration", label: "Zero", draw: () => <><circle cx={12} cy={12} r={6.5} /><path d="M12 2v4M12 18v4M2 12h20" /></> },
  "calibration.span": { category: "calibration", label: "Span", draw: () => <><path d="M3 6v12M21 6v12M3 12h18" /><path d="M6.5 9.5L3.5 12l3 2.5M17.5 9.5l3 2.5-3 2.5" /></> },
  "calibration.reference": { category: "calibration", label: "Reference level", draw: () => <><path d="M2 15h20" /><path d="M12 15L8 8h8Z" fill={F} stroke="none" /><path d="M5 19h14" strokeDasharray="1 1.5" /></> },
  "calibration.level": { category: "calibration", label: "Level", draw: () => <><rect x={2.5} y={8} width={19} height={8} rx={4} /><circle cx={12} cy={12} r={2.2} /><path d="M8.5 8v8M15.5 8v8" strokeWidth={0.7} /></> },
  "calibration.offset": { category: "calibration", label: "Offset", draw: () => <><path d="M3 8h12M9 16h12" /><path d="M18 4.5V8M18 8l-1.6-1.6M18 8l1.6-1.6M6 19.5V16M6 16l-1.6 1.6M6 16l1.6 1.6" strokeWidth={0.8} /></> },
  "calibration.trim": { category: "calibration", label: "Trim", draw: () => <><path d="M2 12h20" /><rect x={13} y={8} width={4} height={8} fill={F} stroke="none" /><path d="M4 17v2M8 17v2M12 17v3M16 17v2M20 17v2" strokeWidth={0.7} /></> },

  /* ---- signal -------------------------------------------------------- */
  "signal.carrier": { category: "signal", label: "Carrier", draw: () => <path d="M2 12c2.5-7 5-7 7.5 0s5 7 7.5 0 3.3-4.7 5-4.7" /> },
  "signal.pulse": { category: "signal", label: "Pulse train", draw: () => <path d="M2 17h3V7h4v10h3V7h4v10h3V7h3" /> },
  "signal.burst": { category: "signal", label: "Burst", draw: () => <><path d="M2 12h4l1-2 1 4 1-6 1 8 1-9 1 9 1-8 1 6 1-4 1 2h6" /><path d="M6 6.5Q12 1 18 6.5M6 17.5Q12 23 18 17.5" strokeWidth={0.6} strokeDasharray="1 1.2" /></> },
  "signal.noise": { category: "signal", label: "Noise", draw: () => <path d="M2 13l1.5-3 1.2 5 1.6-6 1.3 4 1.5-2 1.2 5 1.6-7 1.4 6 1.2-3 1.5 4 1.4-5 1.5 3 1.2-1H22" /> },
  "signal.lock": { category: "signal", label: "Signal lock", draw: () => <><path d="M6 12c1.5-4 3-4 4.5 0s3 4 4.5 0 2-2.7 3-2.7" /><path d="M2 7V4h4M22 7V4h-4M2 17v3h4M22 17v3h-4" /></> },
  "signal.strength": { category: "signal", label: "Strength", draw: () => <><rect x={3} y={15} width={3} height={5} fill={F} stroke="none" /><rect x={8} y={11} width={3} height={9} fill={F} stroke="none" /><rect x={13} y={7} width={3} height={13} fill={F} stroke="none" /><rect x={18} y={3} width={3} height={17} /></> },

  /* ---- instrument ---------------------------------------------------- */
  "instrument.gauge": { category: "instrument", label: "Gauge", draw: () => <><path d="M5.1 17.5a8 8 0 1 1 13.8 0" /><path d="M12 13.5L15.5 7" />{dot(12, 13.5, 1.5)}<path d="M5.5 10l1.4.6M12 4.5V6M18.5 10l-1.4.6" /></> },
  "instrument.probe": { category: "instrument", label: "Probe", draw: () => <><path d="M3 21l6-6" /><rect x={9.5} y={6} width={5} height={11} transform="rotate(45 12 11.5)" /><path d="M16.5 7.5L21 3" /></> },
  "instrument.integrator": { category: "instrument", label: "Integrator", draw: () => <><rect x={3} y={4} width={18} height={16} /><path d="M14.5 7.5c-1.5-1-2.8 0-2.8 1.6v5.8c0 1.6-1.3 2.6-2.8 1.6" /></> },
  "instrument.filter": { category: "instrument", label: "Low-pass filter", draw: () => <><rect x={3} y={4} width={18} height={16} /><path d="M5.5 9h6c2.5 0 3 6.5 6.5 6.5" /><path d="M5.5 15.5h13" strokeWidth={0.6} strokeDasharray="1 1" /></> },
  "instrument.amplifier": { category: "instrument", label: "Amplifier", draw: () => <><path d="M7 4.5v15L19.5 12Z" /><path d="M2 9h5M2 15h5M19.5 12H22" /><path d="M9 9h2M10 8v2M9 15h2" strokeWidth={0.7} /></> },
  "instrument.oscillator": { category: "instrument", label: "Oscillator", draw: () => <><circle cx={12} cy={12} r={8.5} /><path d="M6.5 12c1.4-3.6 2.8-3.6 4.1 0s2.8 3.6 4.1 0 1.4-2.2 2.8-2.2" /></> },

  /* ---- connection ---------------------------------------------------- */
  "connection.link": { category: "connection", label: "Link", draw: () => <><circle cx={5} cy={12} r={2.6} /><circle cx={19} cy={12} r={2.6} fill={F} /><path d="M7.6 12h8.8" /></> },
  "connection.bus": { category: "connection", label: "Bus", draw: () => <><path d="M2 7h20" strokeWidth={2.2} /><path d="M6 7v10M12 7v10M18 7v10" />{dot(6, 18, 1.3)}{dot(12, 18, 1.3)}{dot(18, 18, 1.3)}</> },
  "connection.split": { category: "connection", label: "Split", draw: () => <><path d="M2 12h7l5-6h8M9 12l5 6h8" />{dot(9, 12, 1.5)}</> },
  "connection.merge": { category: "connection", label: "Merge", draw: () => <><path d="M2 6h8l5 6h7M2 18h8l5-6" />{dot(15, 12, 1.5)}</> },
  "connection.bridge": { category: "connection", label: "Crossover", draw: () => <><path d="M12 3v18" /><path d="M2 12h6.5a3.5 3.5 0 0 1 7 0H22" /></> },
  "connection.duplex": { category: "connection", label: "Duplex", draw: () => <><path d="M3 9h17M17 6l3 3-3 3M21 15H4M7 12l-3 3 3 3" /></> },

  /* ---- notation ------------------------------------------------------ */
  "notation.delta": { category: "notation", label: "Delta", draw: () => <path d="M12 4l8.5 16h-17Z" /> },
  "notation.sigma": { category: "notation", label: "Sum", draw: () => <path d="M18 5H6l6.5 7L6 19h12" /> },
  "notation.lambda": { category: "notation", label: "Wavelength", draw: () => <path d="M5 20l7-10M8 4h2.5L19 20" /> },
  "notation.infinity": { category: "notation", label: "Unbounded", draw: () => <path d="M12 12c-2-3-3.6-4.4-5.6-4.4a4.4 4.4 0 0 0 0 8.8c2 0 3.6-1.4 5.6-4.4s3.6-4.4 5.6-4.4a4.4 4.4 0 0 1 0 8.8c-2 0-3.6-1.4-5.6-4.4Z" /> },
  "notation.approx": { category: "notation", label: "Approximately", draw: () => <path d="M4 9.5c2.7-2.6 5.3 2.6 8 0s5.3-2.6 8 0M4 15.5c2.7-2.6 5.3 2.6 8 0s5.3-2.6 8 0" /> },
  "notation.tolerance": { category: "notation", label: "Tolerance", draw: () => <path d="M12 4v10M7 9h10M7 19h10" /> },
  "notation.gradient": { category: "notation", label: "Gradient", draw: () => <path d="M4 5h16L12 19Z M8 9h8" /> },
};

export type SymbolName = keyof typeof SYMBOLS;

export const SYMBOL_CATEGORIES: SymbolCategory[] = [
  "state", "sensor", "direction", "geometry", "node", "calibration", "signal", "instrument", "connection", "notation",
];

export interface TechSymbolProps extends PrimitiveBase {
  name: SymbolName | string;
  /** Centre position. */
  x: number;
  y: number;
  size?: number;
  label?: string;
  labelPosition?: "right" | "below";
}

/** Place a symbol inside any <Graphic> at (x, y). */
export function TechSymbol({ name, x, y, size = 16, label, labelPosition = "right", tone: t = "ink", weight, opacity = 1, className }: TechSymbolProps) {
  const sw = useStroke();
  const def = SYMBOLS[name];
  if (!def) return null;
  const k = size / 24;
  // Keep symbol strokes visually constant regardless of size.
  const stroke = sw(weight, "light") / k;
  return (
    <g className={className} opacity={opacity}>
      <g
        transform={`translate(${x - size / 2} ${y - size / 2}) scale(${k})`}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="square"
        strokeLinejoin="miter"
        style={{ color: tone(t) }}
      >
        {def.draw()}
      </g>
      {label && (
        <text
          x={labelPosition === "right" ? x + size / 2 + 4 : x}
          y={labelPosition === "right" ? y : y + size / 2 + 7}
          textAnchor={labelPosition === "right" ? "start" : "middle"}
          dominantBaseline="central"
          {...labelProps(6, "ink-2")}
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** Standalone symbol (own SVG), e.g. inline with HTML text. */
export function SymbolGlyph({ name, size = 24, tone: t = "ink", weight, title, className }: { name: SymbolName | string; size?: number; title?: string } & PrimitiveBase) {
  return (
    <Graphic width={24} height={24} size={size} title={title ?? SYMBOLS[name]?.label} className={className} animate={false}>
      <TechSymbol name={name} x={12} y={12} size={24} tone={t} weight={weight} />
    </Graphic>
  );
}
