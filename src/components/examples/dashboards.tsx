"use client";

import * as React from "react";
import {
  RadialReticle,
  SystemLog,
  TacticalBadge,
  TacticalBarChart,
  TacticalGlobe,
  TacticalHeatmap,
  TacticalLineChart,
  TacticalRadarChart,
  TacticalSelect,
  TacticalSparkline,
  TacticalTabs,
  TelemetryMeter,
  type SystemLogEntry,
} from "@/components/obsidian";
import { ScientificAnalysis } from "./showcase-scientific";
import { NetworkOperations } from "./showcase-network";
import { EmbeddedDiagnostics } from "./showcase-embedded";
import { EngineeringConsole } from "./showcase-engineering";
import { SpatialExploration } from "./showcase-spatial";

/* -------------------------------------------------------------------------- */
/*  Deterministic sample data (stable across server + client renders)        */
/* -------------------------------------------------------------------------- */

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Smooth-ish wave with deterministic jitter. */
function wave(n: number, base: number, amp: number, seed: number, phase = 0) {
  const rnd = seeded(seed);
  return Array.from({ length: n }, (_, i) =>
    Math.round((base + amp * Math.sin((i / n) * Math.PI * 2 + phase) + (rnd() - 0.5) * amp * 0.5) * 10) / 10
  );
}

function SectionLabel({ children, code }: { children: React.ReactNode; code?: string }) {
  return (
    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--obs-text-dim)]">
      <span className="flex items-center gap-2">
        <span className="h-px w-4 bg-[var(--obs-text-dim)]" />
        {children}
      </span>
      {code && <span className="obs-tabular">{code}</span>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  DSH-01 — OPERATIONS CENTER                                               */
/* -------------------------------------------------------------------------- */

const RANGES = {
  "24h": { points: 24, label: (i: number) => String(i).padStart(2, "0") },
  "7d": { points: 7, label: (i: number) => ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][i] },
  "30d": { points: 30, label: (i: number) => `D${String(i + 1).padStart(2, "0")}` },
} as const;
type RangeKey = keyof typeof RANGES;

export function OpsCenterDashboard() {
  const [range, setRange] = React.useState<RangeKey>("24h");
  const [tick, setTick] = React.useState(0);

  // Live heartbeat: nudges the most recent point every 2.4s.
  React.useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 2400);
    return () => window.clearInterval(id);
  }, []);

  const r = RANGES[range];
  const seedBase = range === "24h" ? 11 : range === "7d" ? 23 : 37;
  const labels = Array.from({ length: r.points }, (_, i) => r.label(i));

  const inbound = wave(r.points, 54, 18, seedBase, -1.4);
  const outbound = wave(r.points, 31, 11, seedBase + 5, -1.1);
  const live = ((tick * 7) % 9) - 4;
  inbound[inbound.length - 1] = Math.max(0, inbound[inbound.length - 1] + live);
  outbound[outbound.length - 1] = Math.max(0, outbound[outbound.length - 1] + live / 2);

  const sectors = ["S-01", "S-02", "S-03", "S-04", "S-05", "S-06", "S-07", "S-08"];
  const sectorLoad = wave(8, 64, 20, seedBase + 9, 0.6).map((v) => Math.min(99, Math.max(8, Math.round(v + live))));

  const logs: SystemLogEntry[] = [
    { id: "1", timestamp: "23:14:02", module: "SONAR", level: "SYNC", message: "Sector 04 acoustic mesh calibrated." },
    { id: "2", timestamp: "23:14:09", module: "CRYPTO", level: "INFO", message: "Enclave session key rotated (AES-256-GCM)." },
    { id: "3", timestamp: "23:14:15", module: "NET-07", level: "WARN", message: "Inbound throughput above 70 Gb saturation rule." },
    { id: "4", timestamp: "23:14:21", module: "NETSEC", level: "ALERT", message: "Unsigned probe dropped at perimeter relay 09." },
    { id: "5", timestamp: "23:14:29", module: "OPTICS", level: "INFO", message: "Low-light thermal calibration verified." },
    { id: "6", timestamp: "23:14:36", module: "POWER", level: "SYNC", message: "Auxiliary cells balanced at 94.2%." },
  ];

  return (
    <div className="space-y-6">
      {/* Filters — one row above the charts */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TacticalBadge variant="nominal" pulse>
            LIVE
          </TacticalBadge>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--obs-text-dim)] obs-tabular">
            HEARTBEAT #{String(tick).padStart(4, "0")}
          </span>
        </div>
        <TacticalTabs
          value={range}
          onValueChange={(id) => setRange(id as RangeKey)}
          items={[
            { id: "24h", label: "24H", code: "A" },
            { id: "7d", label: "7D", code: "B" },
            { id: "30d", label: "30D", code: "C" },
          ]}
          className="w-auto"
        />
      </div>

      {/* KPI row */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <TacticalSparkline label="ACTIVE UPLINKS" code="KPI-01" data={wave(16, 128, 10, seedBase + 1).map(Math.round)} delta={6.9} />
        <TacticalSparkline label="MEAN LATENCY" code="KPI-02" unit="ms" data={wave(16, 0.5, 0.08, seedBase + 2, 2)} delta={-4.1} deltaPositiveIs="bad" />
        <TacticalSparkline label="PACKET LOSS" code="KPI-03" unit="%" data={wave(16, 0.8, 0.3, seedBase + 3, 1)} delta={-0.2} deltaUnit="pp" deltaPositiveIs="bad" />
        <TacticalSparkline label="THREAT EVENTS" code="KPI-04" data={wave(16, 9, 4, seedBase + 4).map((v) => Math.max(0, Math.round(v)))} delta={22.5} deltaPositiveIs="bad" />
      </div>

      {/* Primary charts */}
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <TacticalLineChart
          title={`NETWORK THROUGHPUT // ${range.toUpperCase()}`}
          code="CHT-01"
          labels={labels}
          series={[
            { id: "in", label: "INBOUND", values: inbound },
            { id: "out", label: "OUTBOUND", values: outbound },
          ]}
          threshold={{ value: 70, label: "SATURATION" }}
          unit=" Gb"
          area
          height={260}
        />
        <TacticalBarChart
          title="SECTOR LOAD // NOW"
          code="CHT-02"
          orientation="horizontal"
          labels={sectors}
          series={[{ id: "load", label: "LOAD", values: sectorLoad }]}
          threshold={{ value: 85, label: "LIMIT" }}
          unit="%"
        />
      </div>

      {/* Secondary row */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <TelemetryMeter
          title="SUBSYSTEM POWER DRAW"
          code="PWR-02"
          channels={[
            { id: "p1", label: "SENSOR ARRAY", value: 58 },
            { id: "p2", label: "COMMS RELAY", value: 74 },
            { id: "p3", label: "CRYPTO ENCLAVE", value: 41 },
            { id: "p4", label: "THERMAL CONTROL", value: 88 },
          ]}
        />
        <SystemLog entries={logs} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  DSH-02 — THREAT INTELLIGENCE                                             */
/* -------------------------------------------------------------------------- */

export function ThreatIntelDashboard() {
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const hours = Array.from({ length: 12 }, (_, i) => String(i * 2).padStart(2, "0"));
  const rnd = seeded(91);
  const matrix = days.map((_, d) =>
    hours.map((__, h) => {
      const office = Math.sin(((h + 1) / 12) * Math.PI) ** 2;
      const weekend = d >= 5 ? 0.45 : 1;
      return Math.round((3 + 16 * office * weekend + rnd() * 6) * (d === 3 ? 1.35 : 1));
    })
  );
  const total = matrix.flat().reduce((a, b) => a + b, 0);
  const blocked = Math.round(total * 0.962);

  const weeks = Array.from({ length: 12 }, (_, i) => `W${String(38 + i)}`);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-4 border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] p-4">
          <RadialReticle value={96} label="BLOCK RATE" heading="SHIELD" size={150} animated={false} />
          <div className="space-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
            <div className="text-[var(--obs-text-muted)]">ATTEMPTS / 7D</div>
            <div className="obs-tabular text-2xl text-[var(--obs-text)]">{total.toLocaleString("en-US")}</div>
            <div className="obs-tabular text-[var(--obs-text-dim)]">BLOCKED {blocked.toLocaleString("en-US")}</div>
          </div>
        </div>
        <TacticalSparkline label="MEAN TIME TO CONTAIN" code="MTTC" unit="min" data={[38, 34, 36, 31, 29, 27, 24, 22]} delta={-8.3} deltaPositiveIs="bad" />
        <div className="space-y-3 border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] p-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--obs-text-muted)]">OPEN INCIDENTS</div>
          <div className="flex flex-wrap gap-2">
            <TacticalBadge variant="crimson" pulse>
              2 CRITICAL
            </TacticalBadge>
            <TacticalBadge variant="amber">5 SERIOUS</TacticalBadge>
            <TacticalBadge variant="steel">11 TRIAGE</TacticalBadge>
            <TacticalBadge variant="nominal">38 CLOSED</TacticalBadge>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--obs-text-dim)]">
            LAST ESCALATION 00:14:52 AGO
          </div>
        </div>
      </div>

      <TacticalHeatmap
        title="INTRUSION ATTEMPTS // DAY × HOUR (UTC)"
        code="CHT-05"
        rows={days}
        columns={hours}
        values={matrix}
        cellHeight={26}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.5fr]">
        <TacticalRadarChart
          title="ATTACK VECTOR PROFILE"
          code="CHT-03"
          axes={["PHISHING", "CREDENTIAL", "MALWARE", "DDOS", "INSIDER", "SUPPLY"]}
          series={[
            { id: "prev", label: "PREV 30D", values: [62, 48, 41, 35, 18, 22] },
            { id: "now", label: "LAST 30D", values: [71, 63, 38, 52, 21, 34] },
          ]}
          size={340}
        />
        <div className="space-y-4">
          <TacticalBarChart
            title="SUBSYSTEM EXPOSURE // FINDINGS"
            code="CHT-02"
            orientation="horizontal"
            stacked
            labels={["PERIMETER", "IDENTITY", "ENDPOINT", "DATA VAULT", "SAT LINK"]}
            series={[
              { id: "crit", label: "CRITICAL", values: [2, 1, 0, 1, 0], color: "var(--obs-crimson)" },
              { id: "high", label: "HIGH", values: [6, 4, 3, 2, 1], color: "var(--obs-amber)" },
              { id: "med", label: "MEDIUM", values: [11, 9, 14, 5, 4], color: "#6E7F92" },
            ]}
          />
          <TacticalLineChart
            title="DETECTIONS VS FALSE POSITIVES // 12W"
            code="CHT-01"
            labels={weeks}
            series={[
              { id: "det", label: "DETECTIONS", values: wave(12, 140, 30, 5) },
              { id: "fp", label: "FALSE POSITIVES", values: wave(12, 34, 8, 6, 1).map((v, i) => Math.round(v - i * 1.4)) },
            ]}
            height={200}
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  DSH-03 — FLEET TELEMETRY                                                 */
/* -------------------------------------------------------------------------- */

const UNITS = {
  "kestrel-1": { name: "KESTREL-1", profile: [82, 64, 77, 71, 88, 69], fuel: 74, hull: 91, temp: 58, seed: 3 },
  "kestrel-2": { name: "KESTREL-2", profile: [74, 81, 62, 79, 70, 77], fuel: 52, hull: 84, temp: 66, seed: 7 },
  "warden-7": { name: "WARDEN-7", profile: [93, 42, 55, 86, 64, 91], fuel: 88, hull: 97, temp: 49, seed: 13 },
} as const;
type UnitKey = keyof typeof UNITS;

export function FleetTelemetryDashboard() {
  const [unit, setUnit] = React.useState<UnitKey>("kestrel-1");
  const u = UNITS[unit];
  const fleetMean = [83, 62, 65, 79, 74, 79];
  const orbits = Array.from({ length: 16 }, (_, i) => `O-${String(i + 1).padStart(2, "0")}`);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-xs">
          <TacticalSelect
            label="ACTIVE UNIT"
            value={unit}
            onValueChange={(v) => setUnit(v as UnitKey)}
            options={[
              { value: "kestrel-1", code: "01", label: "KESTREL-1 // RECON" },
              { value: "kestrel-2", code: "02", label: "KESTREL-2 // RECON" },
              { value: "warden-7", code: "03", label: "WARDEN-7 // ESCORT" },
            ]}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <TacticalBadge variant="nominal">12 IN ORBIT</TacticalBadge>
          <TacticalBadge variant="amber">2 MAINTENANCE</TacticalBadge>
          <TacticalBadge variant="outline">1 DOCKED</TacticalBadge>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr_1fr]">
        <TacticalRadarChart
          title={`${u.name} // CAPABILITY`}
          code="CHT-03"
          axes={["ARMOR", "STEALTH", "SPEED", "SENSORS", "COMMS", "POWER"]}
          series={[
            { id: "unit", label: u.name, values: [...u.profile] },
            { id: "fleet", label: "FLEET MEAN", values: fleetMean },
          ]}
          size={280}
        />
        <TacticalGlobe title={`ORBITAL POSITION // ${u.name}`} />
        <div className="space-y-4">
          <TelemetryMeter
            title={`${u.name} // VITALS`}
            code="VIT"
            segments={16}
            channels={[
              { id: "fuel", label: "FUEL RESERVE", value: u.fuel },
              { id: "hull", label: "HULL INTEGRITY", value: u.hull },
              { id: "temp", label: "CORE TEMP LOAD", value: u.temp },
            ]}
          />
          <TacticalSparkline
            label="ORBIT ALTITUDE"
            code="ALT"
            unit="km"
            data={wave(14, 412, 6, u.seed)}
            delta={0.4}
            deltaPositiveIs="good"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TacticalLineChart
          title={`${u.name} // POWER BUS (W) PER ORBIT`}
          code="CHT-01"
          labels={orbits}
          series={[
            { id: "gen", label: "GENERATED", values: wave(16, 820, 140, u.seed + 1).map(Math.round) },
            { id: "use", label: "CONSUMED", values: wave(16, 690, 90, u.seed + 2, 0.4).map(Math.round) },
          ]}
          height={220}
        />
        <TacticalBarChart
          title="FLEET POWER DISTRIBUTION // W"
          code="CHT-02"
          stacked
          labels={["KST-1", "KST-2", "WRD-7", "WRD-8", "SPR-3", "SPR-4"]}
          series={[
            { id: "prop", label: "PROPULSION", values: [320, 290, 410, 395, 210, 230] },
            { id: "sens", label: "SENSORS", values: [180, 210, 120, 130, 260, 240] },
            { id: "comm", label: "COMMS", values: [90, 85, 70, 75, 140, 150] },
            { id: "life", label: "LIFE SUPPORT", values: [140, 150, 180, 175, 0, 0] },
          ]}
          height={240}
        />
      </div>
    </div>
  );
}

export function DashboardBySlug({ slug }: { slug: string }) {
  switch (slug) {
    case "ops-center":
      return <OpsCenterDashboard />;
    case "threat-intel":
      return <ThreatIntelDashboard />;
    case "fleet-telemetry":
      return <FleetTelemetryDashboard />;
    case "scientific-analysis":
      return <ScientificAnalysis />;
    case "network-operations":
      return <NetworkOperations />;
    case "embedded-diagnostics":
      return <EmbeddedDiagnostics />;
    case "engineering-console":
      return <EngineeringConsole />;
    case "spatial-exploration":
      return <SpatialExploration />;
    default:
      return null;
  }
}

export { SectionLabel };
