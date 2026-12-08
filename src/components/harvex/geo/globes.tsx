"use client";

import * as React from "react";
import { labelProps, type Tone } from "../core/graphic";
import type { GeoPoint } from "./projection";
import {
  BorderLayer,
  GeographicConnection,
  GeographicMarker,
  LandLayer,
  LatitudeLongitudeGrid,
  OrthographicMap,
  useGeo,
  type OrthographicMapProps,
} from "./geo-map";

type GlobePresetBase = Omit<OrthographicMapProps, "children"> & { children?: React.ReactNode };

/** Small readout of the view centre, inside the globe's coordinate space. */
function CenterTag({ center }: { center: GeoPoint }) {
  const p = useGeo();
  const lat = `${Math.abs(center.lat).toFixed(1)}°${center.lat >= 0 ? "N" : "S"}`;
  const lon = `${Math.abs(center.lon).toFixed(1)}°${center.lon >= 0 ? "E" : "W"}`;
  return (
    <text x={6} y={p.height - 6} {...labelProps(5.5, "ink-3", 0.16)}>
      {lat} {lon}
    </text>
  );
}

export interface WireframeGlobeProps extends GlobePresetBase {
  /** Graticule spacing in degrees. */
  step?: number;
  /** Show coastlines as a faint reference. */
  coastlines?: boolean;
  readout?: boolean;
}

/** Graticule sphere with see-through far side; coastlines optional. */
export function WireframeGlobe({ step = 15, coastlines = true, readout = true, center = { lat: 22, lon: 18 }, children, ...rest }: WireframeGlobeProps) {
  return (
    <OrthographicMap center={center} {...rest}>
      <LatitudeLongitudeGrid step={step} tone="ink-3" />
      {coastlines && <LandLayer variant="outline" tone="ink-4" weight="hair" />}
      {children}
      {readout && <CenterTag center={center} />}
    </OrthographicMap>
  );
}

export interface DotMatrixGlobeProps extends GlobePresetBase {
  /** Dot spacing in degrees (smaller = denser). */
  density?: number;
  dotSize?: number;
  dotTone?: Tone;
  graticule?: boolean;
}

/** Land rendered as an equal-area dot field from the 1° land mask, faded toward the limb. */
export function DotMatrixGlobe({ density = 2, dotSize = 0.75, dotTone = "ink-2", graticule = true, center = { lat: 18, lon: 20 }, children, ...rest }: DotMatrixGlobeProps) {
  return (
    <OrthographicMap center={center} disk="none" {...rest}>
      {graticule && <LatitudeLongitudeGrid step={30} backside={false} tone="ink-5" />}
      <LandLayer variant="dots" density={density} dotSize={dotSize} tone={dotTone} />
      {children}
    </OrthographicMap>
  );
}

export interface GlobeMarkerSpec extends GeoPoint {
  id: string;
  label?: string;
  sublabel?: string;
  pulse?: boolean;
  tone?: Tone;
}

export interface GlobeRouteSpec {
  from: string;
  to: string;
  flow?: boolean;
  tone?: Tone;
}

export interface GeographicGlobeProps extends GlobePresetBase {
  markers?: GlobeMarkerSpec[];
  routes?: GlobeRouteSpec[];
  borders?: boolean;
  land?: "outline" | "fill" | "hatch" | "dots";
  step?: number;
}

/** Land, borders, graticule, markers and great-circle routes on one globe. */
export function GeographicGlobe({ markers = [], routes = [], borders = true, land = "fill", step = 20, center = { lat: 30, lon: 25 }, children, ...rest }: GeographicGlobeProps) {
  const byId = new Map(markers.map((m) => [m.id, m]));
  return (
    <OrthographicMap center={center} {...rest}>
      <LatitudeLongitudeGrid step={step} tone="ink-5" />
      <LandLayer variant={land} fill="ink-5" tone="ink-3" />
      {borders && <BorderLayer tone="ink-4" />}
      {routes.map((r, i) => {
        const a = byId.get(r.from);
        const b = byId.get(r.to);
        if (!a || !b) return null;
        return <GeographicConnection key={i} from={a} to={b} flow={r.flow} tone={r.tone ?? "accent"} />;
      })}
      {markers.map((m) => (
        <GeographicMarker key={m.id} lat={m.lat} lon={m.lon} label={m.label} sublabel={m.sublabel} pulse={m.pulse} tone={m.tone ?? "accent"} />
      ))}
      {children}
    </OrthographicMap>
  );
}

/** Real-world reference sites used by examples and the atlas. */
export const SAMPLE_SITES: GlobeMarkerSpec[] = [
  { id: "ist", label: "ISTANBUL", sublabel: "41.01N 28.98E", lat: 41.0082, lon: 28.9784 },
  { id: "lon", label: "LONDON", sublabel: "51.51N 0.13W", lat: 51.5074, lon: -0.1278 },
  { id: "nyc", label: "NEW YORK", sublabel: "40.71N 74.01W", lat: 40.7128, lon: -74.006 },
  { id: "tyo", label: "TOKYO", sublabel: "35.68N 139.65E", lat: 35.6762, lon: 139.6503 },
  { id: "sin", label: "SINGAPORE", sublabel: "1.35N 103.82E", lat: 1.3521, lon: 103.8198 },
  { id: "sao", label: "SÃO PAULO", sublabel: "23.55S 46.63W", lat: -23.5505, lon: -46.6333 },
  { id: "nbo", label: "NAIROBI", sublabel: "1.29S 36.82E", lat: -1.2921, lon: 36.8219 },
  { id: "syd", label: "SYDNEY", sublabel: "33.87S 151.21E", lat: -33.8688, lon: 151.2093 },
];
