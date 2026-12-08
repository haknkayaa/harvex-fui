"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { noise1, rng, gauss } from "@/components/harvex/core/math";
import type { Tone, Weight } from "@/components/harvex/core/graphic";
import {
  BorderLayer,
  DotMatrixGlobe,
  FlatWorldMap,
  GeographicConnection,
  GeographicCoverage,
  GeographicMarker,
  LandLayer,
  LatitudeLongitudeGrid,
  useGeo,
} from "@/components/harvex/geo";
import { distanceKm, flatProjection } from "@/components/harvex/geo/projection";
import { Annotation } from "@/components/harvex/composition";
import { PolarChannelMonitor } from "@/components/harvex/instruments/polar-channel-monitor";
import { RadialDistribution } from "@/components/harvex/instruments/radial-distribution";
import { MultiLayerTimeline } from "@/components/harvex/scientific";
import { useObsReducedMotion } from "@/components/obsidian/motion";

/**
 * Network Operations Visualization — a global backbone drawn on an
 * Equal-Earth base layer that fills the stage. Everything else is overlaid on
 * or hung off the map: KPIs and legend in the projection's empty corners, a
 * dot-matrix globe inset in the South Pacific focused on the selected PoP,
 * a PoP rail on the right, and an incident timeline / latency / link table
 * strip underneath. Selecting a PoP (marker or row) refocuses the globe,
 * highlights its routes and draws RTT coverage rings around it.
 */

/* -------------------------------------------------------------------------- */
/*  Topology (real PoP cities, synthetic deterministic traffic)               */
/* -------------------------------------------------------------------------- */

interface Pop {
  id: string;
  code: string;
  city: string;
  lat: number;
  lon: number;
  side?: "left" | "right";
}

const POPS: Pop[] = [
  { id: "lon", code: "LON1", city: "LONDON", lat: 51.5074, lon: -0.1278, side: "left" },
  { id: "fra", code: "FRA2", city: "FRANKFURT", lat: 50.1109, lon: 8.6821 },
  { id: "mrs", code: "MRS1", city: "MARSEILLE", lat: 43.2965, lon: 5.3698, side: "left" },
  { id: "ist", code: "IST1", city: "ISTANBUL", lat: 41.0082, lon: 28.9784 },
  { id: "jnb", code: "JNB1", city: "JOHANNESBURG", lat: -26.2041, lon: 28.0473 },
  { id: "bom", code: "BOM1", city: "MUMBAI", lat: 19.076, lon: 72.8777 },
  { id: "sin", code: "SIN3", city: "SINGAPORE", lat: 1.3521, lon: 103.8198 },
  { id: "tyo", code: "TYO2", city: "TOKYO", lat: 35.6762, lon: 139.6503 },
  { id: "syd", code: "SYD1", city: "SYDNEY", lat: -33.8688, lon: 151.2093 },
  { id: "sjc", code: "SJC1", city: "SAN JOSE", lat: 37.3382, lon: -121.8863, side: "left" },
  { id: "iad", code: "IAD4", city: "ASHBURN", lat: 39.0438, lon: -77.4874 },
  { id: "mia", code: "MIA1", city: "MIAMI", lat: 25.7617, lon: -80.1918, side: "left" },
  { id: "gru", code: "GRU1", city: "SÃO PAULO", lat: -23.5505, lon: -46.6333 },
];

interface Link {
  a: string;
  b: string;
  /** Capacity, Gbps. */
  cap: number;
  /** Baseline utilisation 0–1. */
  base: number;
}

const LINKS: Link[] = [
  { a: "lon", b: "iad", cap: 1600, base: 0.62 },
  { a: "lon", b: "fra", cap: 1600, base: 0.55 },
  { a: "fra", b: "ist", cap: 800, base: 0.48 },
  { a: "mrs", b: "fra", cap: 800, base: 0.41 },
  { a: "mrs", b: "bom", cap: 800, base: 0.71 },
  { a: "mrs", b: "sin", cap: 400, base: 0.83 },
  { a: "ist", b: "bom", cap: 400, base: 0.37 },
  { a: "bom", b: "sin", cap: 800, base: 0.58 },
  { a: "sin", b: "tyo", cap: 1200, base: 0.66 },
  { a: "sin", b: "syd", cap: 800, base: 0.44 },
  { a: "tyo", b: "sjc", cap: 1600, base: 0.57 },
  { a: "syd", b: "sjc", cap: 400, base: 0.52 },
  { a: "sjc", b: "iad", cap: 1600, base: 0.49 },
  { a: "iad", b: "mia", cap: 800, base: 0.38 },
  { a: "mia", b: "gru", cap: 400, base: 0.77 },
  { a: "lon", b: "jnb", cap: 400, base: 0.46 },
  { a: "jnb", b: "bom", cap: 200, base: 0.31 },
  { a: "gru", b: "jnb", cap: 200, base: 0.29 },
];

const popById = new Map(POPS.map((p) => [p.id, p]));
const pt = (p: Pop) => [p.lon, p.lat] as [number, number];

/** Fibre RTT estimate: 1.35× path inflation, ~200 km/ms in glass, both ways, + 0.6 ms switching. */
function rttMs(l: Link) {
  return (2 * 1.35 * distanceKm(pt(popById.get(l.a)!), pt(popById.get(l.b)!))) / 200 + 0.6;
}

function utilAt(l: Link, i: number, t: number) {
  return Math.min(0.99, Math.max(0.05, l.base + 0.13 * noise1(t / 7 + i * 1.7, 3) + 0.05 * noise1(t / 1.6 + i, 11)));
}

const linkTone = (u: number): Tone => (u >= 0.9 ? "alert" : u >= 0.78 ? "warn" : "accent");
const linkWeight = (cap: number): Weight => (cap >= 1600 ? "medium" : cap >= 800 ? "regular" : cap >= 400 ? "light" : "fine");
const fmtGbps = (g: number) => (g >= 1000 ? `${(g / 1000).toFixed(2)} T` : `${Math.round(g)} G`);

/* -------------------------------------------------------------------------- */
/*  Clock                                                                     */
/* -------------------------------------------------------------------------- */

function useClock(stepMs = 1000) {
  const reduced = useObsReducedMotion();
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setT((v) => v + 1), stepMs);
    return () => window.clearInterval(id);
  }, [reduced, stepMs]);
  return t;
}

/* -------------------------------------------------------------------------- */
/*  Map layers                                                                */
/* -------------------------------------------------------------------------- */

const MAP_W = 1000;
const MAP_PROJ = flatProjection("equal-earth", { width: MAP_W, padding: 6 });

/** Transparent hit targets over each PoP (GeographicMarker itself is not interactive). */
function PopHitTargets({ onSelect }: { onSelect: (id: string) => void }) {
  const p = useGeo();
  return (
    <g>
      {POPS.map((pop) => {
        const s = p.project(pop.lon, pop.lat);
        return (
          <circle
            key={pop.id}
            cx={Math.round(s.x * 100) / 100}
            cy={Math.round(s.y * 100) / 100}
            r={9}
            fill="transparent"
            style={{ cursor: "pointer" }}
            onClick={() => onSelect(pop.id)}
          >
            <title>{`${pop.code} · ${pop.city}`}</title>
          </circle>
        );
      })}
    </g>
  );
}

function Kpi({ label, value, unit, tone }: { label: string; value: string; unit?: string; tone?: "warn" | "alert" }) {
  return (
    <div className="min-w-0">
      <div className="text-[9px] tracking-[0.18em] text-[var(--obs-text-dim)]">{label}</div>
      <div className={cn("obs-tabular text-[17px] leading-tight tracking-tight", tone === "alert" ? "text-[var(--obs-crimson)]" : tone === "warn" ? "text-[var(--obs-amber)]" : "text-[var(--obs-text)]")}>
        {value}
        {unit && <span className="ml-1 text-[10px] text-[var(--obs-text-muted)]">{unit}</span>}
      </div>
    </div>
  );
}

function LegendRow({ swatch, label }: { swatch: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <span>{label}</span>
      <svg width={26} height={8} aria-hidden="true">
        {swatch}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Showcase                                                                  */
/* -------------------------------------------------------------------------- */

export function NetworkOperations() {
  const t = useClock();
  const [sel, setSel] = React.useState("fra");
  const selPop = popById.get(sel)!;

  const links = LINKS.map((l, i) => {
    const u = utilAt(l, i, t);
    return { ...l, i, u, gbps: u * l.cap, rtt: rttMs(l), touches: l.a === sel || l.b === sel };
  });
  const totalGbps = links.reduce((s, l) => s + l.gbps, 0);
  const hot = links.filter((l) => l.u >= 0.78).length;
  const selLinks = links.filter((l) => l.touches);
  const popLoad = (id: string) => {
    const ls = links.filter((l) => l.a === id || l.b === id);
    return { gbps: ls.reduce((s, l) => s + l.gbps, 0), worst: Math.max(...ls.map((l) => l.u)) };
  };

  // Selected PoP: throughput history (48 samples) and RTT samples to peers.
  const seed = POPS.findIndex((p) => p.id === sel) + 1;
  const hist = (k: number, base: number, amp: number) => Array.from({ length: 48 }, (_, i) => base + amp * noise1((t - 47 + i) / 5 + k * 9, seed * 7 + k));
  const load = popLoad(sel);
  const rttSamples = React.useMemo(() => {
    const r = rng(seed * 101);
    return selLinks.flatMap((l) => Array.from({ length: 120 }, () => Math.max(0.5, gauss(r, l.rtt * 1.04, l.rtt * 0.06 + 1.2))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  const maxRtt = Math.max(...selLinks.map((l) => l.rtt));
  const rttDomain: [number, number] = [0, Math.max(20, Math.ceil((maxRtt * 1.35) / 20) * 20)];

  const ann = MAP_PROJ.project(selPop.lon, selPop.lat);
  const cursor = 14.2 + ((t * 0.02) % 9);
  const clock = `${String(Math.floor(cursor)).padStart(2, "0")}:${String(Math.floor((cursor % 1) * 60)).padStart(2, "0")}Z`;

  return (
    <div className="relative min-h-[900px] p-5 font-mono sm:p-7">
      {/* Title strip */}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-b border-[var(--obs-ink)]/10 pb-3">
        <div>
          <div className="text-[10px] tracking-[0.22em] text-[var(--obs-text-dim)]">NOC · AS64512 · GLOBAL BACKBONE</div>
          <div className="text-[15px] tracking-[0.08em] text-[var(--obs-text)]">NETWORK OPERATIONS</div>
        </div>
        <div className="flex gap-6 text-[10px] tracking-[0.14em] text-[var(--obs-text-muted)]">
          <span>
            PROJECTION <span className="text-[var(--obs-text)]">EQUAL EARTH</span>
          </span>
          <span>
            DATA <span className="text-[var(--obs-text)]">NATURAL EARTH 110M</span>
          </span>
          <span>
            UTC <span className="obs-tabular text-[var(--obs-text)]">{clock}</span>
          </span>
        </div>
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* ------------------------------------------------------------ map */}
        <div className="relative min-h-[300px] border-b border-[var(--obs-ink)]/10 xl:border-b-0">
          {/* KPIs: north-west corner (outside the projection) */}
          <div className="pointer-events-none flex flex-wrap gap-x-10 gap-y-1.5 py-2 xl:absolute xl:left-1 xl:top-1 xl:grid xl:grid-cols-2 xl:gap-x-5 xl:py-0">
            <Kpi label="AGGREGATE" value={(totalGbps / 1000).toFixed(2)} unit="Tbps" />
            <Kpi label="LINKS" value={`${LINKS.length}`} unit={`/ ${POPS.length} POPS`} />
            <Kpi label="CONGESTED" value={String(hot)} unit=">78%" tone={hot ? "warn" : undefined} />
            <Kpi label="BGP SESSIONS" value={String(1184 + (t % 3))} unit="EST" />
          </div>

          <div className="relative">
          <FlatWorldMap fluid width={MAP_W} projection="equal-earth" title="Backbone map">
            <LatitudeLongitudeGrid step={30} tone="ink-5" emphasis={false} />
            <LandLayer variant="dots" density={1.5} dotSize={0.95} tone="ink-3" />
            <BorderLayer tone="ink-5" opacity={0.6} />
            <GeographicCoverage lat={selPop.lat} lon={selPop.lon} radiusKm={3000} rings={2} variant="outline" tone="accent" opacity={0.75} />
            {links
              .filter((l) => !l.touches)
              .map((l) => (
                <GeographicConnection key={l.i} from={popById.get(l.a)!} to={popById.get(l.b)!} lift={0.12} tone={l.u >= 0.78 ? linkTone(l.u) : "ink-3"} weight={linkWeight(l.cap)} opacity={0.55} />
              ))}
            {selLinks.map((l) => (
              <GeographicConnection key={l.i} from={popById.get(l.a)!} to={popById.get(l.b)!} lift={0.12} tone={linkTone(l.u)} weight={linkWeight(l.cap)} flow />
            ))}
            {POPS.map((p) => {
              const isSel = p.id === sel;
              const w = popLoad(p.id).worst;
              return (
                <GeographicMarker
                  key={p.id}
                  lat={p.lat}
                  lon={p.lon}
                  label={isSel ? undefined : p.code}
                  labelSide={p.side ?? "right"}
                  symbol={isSel ? "ring" : "dot"}
                  size={isSel ? 7 : 5}
                  pulse={isSel}
                  tone={w >= 0.9 ? "alert" : w >= 0.78 ? "warn" : isSel ? "accent" : "ink-2"}
                />
              );
            })}
            <PopHitTargets onSelect={setSel} />
          </FlatWorldMap>

          <Annotation x={(ann.x / MAP_W) * 100} y={(ann.y / MAP_PROJ.height) * 100} dx={selPop.lon > 90 ? -64 : 64} dy={selPop.lat < 0 ? 40 : -46} title={`${selPop.code} · ${selPop.city}`} value={`${fmtGbps(load.gbps)}bps`} accent />
          </div>

          {/* Legend: north-east corner */}
          <div className="pointer-events-none absolute right-1 top-2 hidden space-y-1 text-[9px] tracking-[0.14em] text-[var(--obs-text-muted)] sm:block">
            <LegendRow label="1.6 T" swatch={<path d="M1 4h24" stroke="var(--obs-text-muted)" strokeWidth={2} />} />
            <LegendRow label="800 G" swatch={<path d="M1 4h24" stroke="var(--obs-text-muted)" strokeWidth={1.35} />} />
            <LegendRow label="≤400 G" swatch={<path d="M1 4h24" stroke="var(--obs-text-muted)" strokeWidth={0.8} />} />
            <LegendRow label=">78% UTIL" swatch={<path d="M1 4h24" stroke="var(--obs-amber)" strokeWidth={1.35} />} />
            <LegendRow label="RTT 10/20/30 MS" swatch={<path d="M13 4m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0" fill="none" stroke="var(--obs-accent)" strokeWidth={0.8} />} />
          </div>

          {/* Globe inset: South Pacific (empty ocean in this projection) */}
          <div className="absolute bottom-1 left-1 hidden w-[23%] min-w-[150px] max-w-[230px] md:block">
            <DotMatrixGlobe fluid width={220} center={{ lat: Math.max(-50, Math.min(50, selPop.lat)), lon: selPop.lon }} density={3} dotSize={0.9} padding={8} title="Focus globe">
              <GeographicCoverage lat={selPop.lat} lon={selPop.lon} radiusKm={3000} rings={2} variant="outline" />
              {selLinks.map((l) => (
                <GeographicConnection key={l.i} from={popById.get(l.a)!} to={popById.get(l.b)!} lift={0.18} tone={linkTone(l.u)} />
              ))}
              <GeographicMarker lat={selPop.lat} lon={selPop.lon} symbol="ring" size={6} />
            </DotMatrixGlobe>
            <div className="mt-0.5 text-center text-[9px] tracking-[0.18em] text-[var(--obs-text-dim)]">
              ORTHO · {Math.abs(selPop.lat).toFixed(1)}°{selPop.lat >= 0 ? "N" : "S"} {Math.abs(selPop.lon).toFixed(1)}°{selPop.lon >= 0 ? "E" : "W"}
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------- PoP rail */}
        <aside className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,360px)] xl:flex xl:flex-col xl:border-l xl:border-[var(--obs-ink)]/10">
          <div className="flex items-baseline justify-between px-3 pb-1 pt-3 text-[9px] tracking-[0.18em] text-[var(--obs-text-dim)]">
            <span>POINTS OF PRESENCE</span>
            <span>LOAD · WORST</span>
          </div>
          <ul className="text-[11px]" aria-label="Points of presence">
            {POPS.map((p) => {
              const pl = popLoad(p.id);
              const isSel = p.id === sel;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSel(p.id)}
                    aria-pressed={isSel}
                    className={cn(
                      "grid w-full grid-cols-[10px_44px_1fr_54px_34px] items-center gap-2 px-3 py-[3px] text-left transition-colors",
                      isSel ? "bg-[var(--obs-ink)]/[0.06] text-[var(--obs-ink)]" : "text-[var(--obs-text-muted)] hover:bg-[var(--obs-ink)]/[0.03] hover:text-[var(--obs-text)]"
                    )}
                  >
                    <span className={cn("h-[5px] w-[5px] rounded-full", pl.worst >= 0.9 ? "bg-[var(--obs-crimson)]" : pl.worst >= 0.78 ? "bg-[var(--obs-amber)]" : isSel ? "bg-[var(--obs-accent)]" : "bg-[var(--obs-text-dim)]")} />
                    <span className={isSel ? "text-[var(--obs-accent)]" : "text-[var(--obs-text)]"}>{p.code}</span>
                    <span className="truncate text-[10px] tracking-[0.06em]">{p.city}</span>
                    <span className="obs-tabular text-right">{fmtGbps(pl.gbps)}</span>
                    <span className={cn("obs-tabular text-right", pl.worst >= 0.78 && "text-[var(--obs-amber)]")}>{Math.round(pl.worst * 100)}%</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-[var(--obs-ink)]/10 px-2 pt-2 md:border-l md:border-t-0 xl:mt-auto xl:border-l-0 xl:border-t">
            <PolarChannelMonitor
              fluid
              label={`${selPop.code} · PORTS`}
              window={48}
              channels={[
                { label: "INGRESS", values: hist(0, load.gbps * 0.52, load.gbps * 0.08), unit: "G", min: 0, max: load.gbps * 0.8 },
                { label: "EGRESS", values: hist(1, load.gbps * 0.48, load.gbps * 0.08), unit: "G", min: 0, max: load.gbps * 0.8 },
                { label: "DROPS", values: hist(2, 0.4, 0.3).map((v) => Math.max(0, v)), unit: "‰", min: 0, max: 1.2, limit: 0.9 },
              ]}
            />
          </div>
        </aside>
      </div>

      {/* --------------------------------------------- incidents / latency / links */}
      <div className="grid border-t border-[var(--obs-ink)]/10 xl:grid-cols-[minmax(0,1fr)_250px_330px]">
        <div className="min-w-0 pt-2 xl:pr-3">
          <MultiLayerTimeline
            fluid
            width={640}
            height={190}
            label="INCIDENTS · LAST 24 H"
            domain={[0, 24]}
            cursor={cursor}
            format={(h) => `${String(Math.floor(h)).padStart(2, "0")}Z`}
            tracks={[
              {
                label: "BACKBONE",
                spans: [{ start: 0, end: 24, state: "active" }, { start: 9.2, end: 11.1, state: "fault", label: "MRS–SIN LOS" }],
                events: [{ t: 9.2, kind: "alert", label: "LOS" }],
                series: Array.from({ length: 48 }, (_, i) => 0.55 + 0.25 * Math.sin((i / 48) * Math.PI * 2 - 1.2) + 0.06 * noise1(i / 2, 4)),
              },
              { label: "TRANSIT", spans: [{ start: 0, end: 24, state: "active" }], events: [{ t: 3.4, kind: "marker", label: "AS174 FLAP" }, { t: 16.8, kind: "marker" }] },
              { label: "PEERING", spans: [{ start: 0, end: 6.5, state: "active" }, { start: 6.5, end: 7.4, state: "fault" }, { start: 7.4, end: 24, state: "active" }], events: [{ t: 6.5, kind: "alert", label: "IX-FRA" }] },
              { label: "MAINT", spans: [{ start: 1, end: 4, state: "maintenance", label: "CW-2231" }, { start: 19, end: 22.5, state: "planned", label: "SJC1 RE-CABLE" }] },
              { label: "CHANGES", events: [{ t: 5.1, kind: "milestone", label: "CR-884" }, { t: 12.4, kind: "milestone", label: "CR-891" }, { t: 15.9, kind: "milestone" }] },
            ]}
          />
        </div>
        <div className="flex flex-col items-center border-t border-[var(--obs-ink)]/10 pt-2 xl:border-l xl:border-t-0">
          <div className="w-full max-w-[250px]">
            <RadialDistribution fluid samples={rttSamples} domain={rttDomain} bins={36} unit="ms" label={`${selPop.code} RTT`} percentiles={[50, 99]} />
          </div>
        </div>
        <div className="border-t border-[var(--obs-ink)]/10 pt-2 xl:border-l xl:border-t-0">
          <div className="grid grid-cols-[1fr_52px_74px_50px] gap-2 px-3 pb-1 text-[9px] tracking-[0.18em] text-[var(--obs-text-dim)]">
            <span>{selPop.code} CIRCUITS</span>
            <span className="text-right">RTT</span>
            <span>UTIL</span>
            <span className="text-right">CAP</span>
          </div>
          {selLinks.map((l) => {
            const other = popById.get(l.a === sel ? l.b : l.a)!;
            const tn = linkTone(l.u);
            return (
              <button
                type="button"
                key={l.i}
                onClick={() => setSel(other.id)}
                className="grid w-full grid-cols-[1fr_52px_74px_50px] items-center gap-2 px-3 py-[3px] text-left text-[11px] text-[var(--obs-text)] hover:bg-[var(--obs-ink)]/[0.03]"
                title={`Focus ${other.code}`}
              >
                <span>
                  <span className="text-[var(--obs-text-dim)]">→ </span>
                  {other.code}
                  <span className="ml-2 text-[9px] text-[var(--obs-text-dim)]">{Math.round(distanceKm(pt(selPop), pt(other)))} KM</span>
                </span>
                <span className="obs-tabular text-right">{l.rtt.toFixed(1)}</span>
                <span className="flex items-center gap-1.5">
                  <span className="relative h-[4px] flex-1 bg-[var(--obs-ink)]/[0.07]">
                    <span
                      className="absolute inset-y-0 left-0"
                      style={{ width: `${Math.round(l.u * 100)}%`, background: tn === "alert" ? "var(--obs-crimson)" : tn === "warn" ? "var(--obs-amber)" : "var(--obs-accent)" }}
                    />
                  </span>
                  <span className="obs-tabular w-6 text-right text-[10px]">{Math.round(l.u * 100)}</span>
                </span>
                <span className="obs-tabular text-right text-[var(--obs-text-muted)]">{fmtGbps(l.cap)}</span>
              </button>
            );
          })}
          <div className="px-3 pt-2 text-[9px] leading-relaxed tracking-[0.12em] text-[var(--obs-text-dim)]">
            RTT = 2 × 1.35 × GREAT-CIRCLE ÷ 200 KM/MS + 0.6 MS
          </div>
        </div>
      </div>
    </div>
  );
}
