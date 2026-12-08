"use client";

import * as React from "react";
import { useObsReducedMotion } from "../../obsidian/motion";

export type IconVariant = "outline" | "duotone" | "filled";
export type IconState = "idle" | "active" | "warning" | "offline";
export interface HarvexIconProps extends Omit<React.SVGProps<SVGSVGElement>, "children"> {
  size?: number;
  /** Selective filled geometry; outline preserves the original line artwork. */
  variant?: IconVariant;
  /** Any CSS color; defaults to the active Harvex accent. */
  accent?: string;
  state?: IconState;
  animated?: boolean;
  speed?: number;
  label?: string;
}
type Drawing = (motion: boolean, period: string) => React.ReactNode;
const ACCENT = "var(--hx-icon-accent, currentColor)";

// Original, icon-specific silhouettes. The moving linework stays independent.
const accents: Record<string, React.ReactNode> = {
  RadarIcon: <circle cx="12" cy="12" r="5"/>,
  AntennaIcon: <><path d="M9 16h6l2 5H7Z"/><circle cx="12" cy="8" r="2.2"/></>,
  ProcessorIcon: <><rect x="5" y="5" width="14" height="14"/><rect x="10" y="10" width="4" height="4" opacity=".8"/></>,
  DataBusIcon: <><rect x="2" y="5" width="5" height="14"/><rect x="17" y="5" width="5" height="14"/></>,
  SatelliteIcon: <g transform="rotate(-35 12 12)"><rect x="2" y="9" width="5" height="6"/><rect x="17" y="9" width="5" height="6"/></g>,
  LidarIcon: <><path d="M9 9h6v7H9Z"/><path d="M12 4 5 8h14Z" opacity=".6"/></>,
  WaveformIcon: <path d="M2 12h3l2-6 4 12 3-11 3 5h5v7H2Z"/>,
  MemoryIcon: <><rect x="5" y="9" width="4" height="6"/><rect x="15" y="9" width="4" height="6"/></>,
  NetworkIcon: <path d="M12 4 20 12 12 20 4 12Z"/>,
  PowerIcon: <path d="M13 8 8 14h4l-1 5 5-7h-4Z"/>,
  FpgaIcon: <><path d="M6 6h4v4H6ZM14 14h4v4h-4Z"/><path d="M14 6h4v4h-4ZM6 14h4v4H6Z" opacity=".35"/></>,
  ThermalIcon: <><circle cx="12" cy="18" r="3.2"/><rect x="10.5" y="10" width="3" height="8"/></>,
};

function icon(name: string, draw: Drawing) {
  function Icon({ size = 24, state = "idle", animated = true, speed = 1, label, variant = "outline", accent, strokeWidth = 1.25, style, ...props }: HarvexIconProps) {
    const reduced = useObsReducedMotion();
    const motion = animated && state === "active" && !reduced;
    const period = String(2.4 / Math.max(.25, Math.min(4, Number.isFinite(speed) ? speed : 1))) + "s";
    const color = variant === "outline" ? "currentColor" : accent ?? "var(--hx-accent, var(--obs-accent, #6e9dae))";
    const variables = { ...style, "--hx-icon-accent": color } as React.CSSProperties;
    return <svg data-icon-variant={variant} style={variables} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...props}>
      <g opacity={state === "offline" ? .35 : 1}>
        {variant !== "outline" && <g data-icon-fill="" fill={ACCENT} stroke="none" opacity={variant === "filled" ? .58 : .24}>{accents[name]}</g>}
        {draw(motion, period)}
      </g>
      {state === "warning" && <path d="M19 2h3v3" stroke="var(--hx-warn, #c2954e)" strokeWidth="1.8"/>}
      {state === "offline" && <path d="M3 21 21 3" strokeWidth="1.6" />}
    </svg>;
  }
  Icon.displayName = name;
  return Icon;
}
const pulse = (motion: boolean, period: string) => motion ? <animate attributeName="opacity" values=".2;1;.2" dur={period} repeatCount="indefinite"/> : null;
const rotate = (motion: boolean, period: string) => motion ? <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur={period} repeatCount="indefinite"/> : null;
const flow = (motion: boolean, period: string) => motion ? <animate attributeName="stroke-dashoffset" from="0" to="-12" dur={period} repeatCount="indefinite"/> : null;

export const RadarIcon = icon("RadarIcon", (m,p) => <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" opacity=".45"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3" opacity=".65"/><g><path d="M12 12 18.4 5.6" strokeWidth="1.6"/><path d="M12 12 18.4 5.6A9 9 0 0 1 21 12Z" fill={ACCENT} opacity=".16" stroke="none"/>{rotate(m,p)}</g><circle cx="15" cy="14" r="1.2" fill={ACCENT} stroke="none">{pulse(m,p)}</circle></>);
export const AntennaIcon = icon("AntennaIcon", (m,p) => <><path d="M12 10v11m-4 0h8M9 16h6"/><circle cx="12" cy="8" r="1.4" fill={ACCENT}/><g><path d="M7.6 3.6a6 6 0 0 0 0 8.8m8.8-8.8a6 6 0 0 1 0 8.8M4.4 1a10 10 0 0 0 0 14m15.2-14a10 10 0 0 1 0 14"/>{pulse(m,p)}</g></>);
export const ProcessorIcon = icon("ProcessorIcon", (m,p) => <><path d="M5 5h14v14H5zM8 8h8v8H8zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"/><rect x="10" y="10" width="4" height="4" fill={ACCENT} stroke="none">{pulse(m,p)}</rect></>);
export const DataBusIcon = icon("DataBusIcon", (m,p) => <><path d="M2 5h5v14H2zM17 5h5v14h-5zM7 8h10M7 16h10"/><path d="M7 12h10" strokeDasharray="2 2" strokeWidth="1.8">{flow(m,p)}</path><path d="M4.5 8v8m15-8v8" opacity=".4"/></>);
export const SatelliteIcon = icon("SatelliteIcon", (m,p) => <><g transform="rotate(-35 12 12)"><path d="M9 8h6v8H9zM2 9h5v6H2zM17 9h5v6h-5zM7 12h2m6 0h2M12 8V5m-3 0a3 3 0 0 1 6 0"/><path d="M4.5 9v6m15-6v6"/></g><path d="M15 3a7 7 0 0 1 6 6m-4-8a10 10 0 0 1 6 6">{pulse(m,p)}</path></>);
export const LidarIcon = icon("LidarIcon", (m,p) => <><path d="M3 19h18M7 19v-3h10v3M9 16V9h6v7M12 9V3M5 5 9 9m10-4-4 4"/><g><path d="M4 5h2m6-3v2m6 1h2M4 12h1m14 0h1"/>{pulse(m,p)}</g></>);
export const WaveformIcon = icon("WaveformIcon", (m,p) => <><path d="M2 19h20M2 5v14" opacity=".45"/><path d="M2 12h3l2-6 4 12 3-11 3 5h5" strokeDasharray="36 0">{m && <animate attributeName="stroke-dasharray" values="6 4;32 0;6 4" dur={p} repeatCount="indefinite"/>}</path></>);
export const MemoryIcon = icon("MemoryIcon", (m,p) => <><path d="M3 6h18v12H3zM6 18v3m4-3v3m4-3v3m4-3v3M5 9h4v6H5zM10 9h4v6h-4zM15 9h4v6h-4z"/><path d="M6 12h12" strokeDasharray="1 4" strokeWidth="2">{flow(m,p)}</path></>);
export const NetworkIcon = icon("NetworkIcon", (m,p) => <><path d="M12 4 4 12l8 8 8-8zM4 12h16M12 4v16" strokeDasharray="2 1">{flow(m,p)}</path>{[[12,4],[4,12],[12,20],[20,12]].map(([x,y])=><rect key={x+":"+y} x={x-1.5} y={y-1.5} width="3" height="3" fill={ACCENT} stroke="none"/>)}<circle cx="12" cy="12" r="2" fill={ACCENT}>{pulse(m,p)}</circle></>);
export const PowerIcon = icon("PowerIcon", (m,p) => <><path d="M12 2v9M7 5a9 9 0 1 0 10 0"/><path d="M13 8 8 14h4l-1 5 5-7h-4z" fill={ACCENT} stroke="none">{pulse(m,p)}</path></>);
export const FpgaIcon = icon("FpgaIcon", (m,p) => <><rect x="3" y="3" width="18" height="18"/><path d="M6 6h4v4H6zM14 6h4v4h-4zM6 14h4v4H6zM14 14h4v4h-4zM10 8h4M8 10v4m8-4v4m-6 2h4" /><path d="M6 12h12" strokeDasharray="2 2">{flow(m,p)}</path></>);
export const ThermalIcon = icon("ThermalIcon", (m,p) => <><path d="M10 15V5a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0zM17 5h3m-3 4h2m-2 4h3"/><circle cx="12" cy="18" r="1.7" fill={ACCENT} stroke="none">{pulse(m,p)}</circle><path d="M12 17V8" strokeWidth="1.6"/></>);

export const motionIconCatalog = [
  { name: "RadarIcon", category: "Sensor", Component: RadarIcon },
  { name: "AntennaIcon", category: "RF", Component: AntennaIcon },
  { name: "ProcessorIcon", category: "Electronics", Component: ProcessorIcon },
  { name: "DataBusIcon", category: "Embedded", Component: DataBusIcon },
  { name: "SatelliteIcon", category: "Space", Component: SatelliteIcon },
  { name: "LidarIcon", category: "Sensor", Component: LidarIcon },
  { name: "WaveformIcon", category: "Signal", Component: WaveformIcon },
  { name: "MemoryIcon", category: "Electronics", Component: MemoryIcon },
  { name: "NetworkIcon", category: "Network", Component: NetworkIcon },
  { name: "PowerIcon", category: "Power", Component: PowerIcon },
  { name: "FpgaIcon", category: "Embedded", Component: FpgaIcon },
  { name: "ThermalIcon", category: "Sensor", Component: ThermalIcon },
] as const;
