"use client";

import * as React from "react";
import { CinematicDemo } from "./cinematic-demos";
import { ReferenceDemo } from "./reference-demos";
import { Crosshair, Radar, Radio } from "lucide-react";
import {
  CornerBrackets,
  TacticalButton,
  TacticalActionButton,
  TacticalTabs,
  TacticalBadge,
  SlideToAuthorize,
  TacticalCard,
  TacticalButtonGroup,
  TacticalInput,
  TacticalSwitch,
  TacticalSlider,
  TacticalSelect,
  TacticalAccordion,
  TacticalToast,
  RadialReticle,
  TelemetryMeter,
  TacticalGlobe,
  SystemLog,
  VectorSchematic,
  SchematicDivider,
  TacticalLineChart,
  TacticalBarChart,
  TacticalRadarChart,
  TacticalSparkline,
  TacticalHeatmap,
  TacticalProgress,
  TacticalPointCloud,
} from "@/components/obsidian";

const MINI_HOURS = ["00", "04", "08", "12", "16", "20"];

export function ComponentCardPreview({ slug }: { slug: string }) {
  if (["navigation","hero","cinematic-background"].includes(slug)) return <CinematicDemo slug={slug} compact/>;
  if (["checkbox", "dropdown-menu", "popover", "menu", "search", "date-reel", "sweep"].includes(slug)) return <ReferenceDemo slug={slug} compact />;
  switch (slug) {
    case "button":
      return (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <TacticalButton variant="primary" size="sm" code="01" chamfer>
            DEPLOY
          </TacticalButton>
          <TacticalButton variant="tactical" size="sm" code="02">
            SCAN
          </TacticalButton>
          <TacticalButton variant="danger" size="sm">
            PURGE
          </TacticalButton>
        </div>
      );

    case "action-button":
      return (
        <TacticalActionButton
          code="UPL"
          label="SYNC RELAY"
          executingLabel="SYNCING..."
          confirmedLabel="VERIFIED"
          durationMs={1100}
        />
      );

    case "tabs":
      return (
        <div className="w-full max-w-[300px]">
          <TacticalTabs
            items={[
              {
                id: "sonar",
                code: "01",
                label: "SONAR",
                content: (
                  <span className="font-mono text-[11px] text-[var(--obs-text-muted)]">
                    Acoustic mesh active · 0.4ms drift
                  </span>
                ),
              },
              {
                id: "optic",
                code: "02",
                label: "OPTIC",
                content: (
                  <span className="font-mono text-[11px] text-[var(--obs-text-muted)]">
                    Thermal overlay nominal · 120Hz
                  </span>
                ),
              },
            ]}
          />
        </div>
      );

    case "badge":
      return (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <TacticalBadge variant="steel" pulse>
            SYS.ONLINE
          </TacticalBadge>
          <TacticalBadge variant="nominal" brackets>
            VERIFIED
          </TacticalBadge>
          <TacticalBadge variant="amber" pulse>
            STANDBY
          </TacticalBadge>
          <TacticalBadge variant="crimson" brackets>
            OVERRIDE
          </TacticalBadge>
        </div>
      );

    case "slide-to-confirm":
      return (
        <div className="w-full max-w-[300px]">
          <SlideToAuthorize
            code="AUTH-09"
            label="SLIDE TO AUTHORIZE"
            authorizedLabel="CONFIRMED"
            showReset={false}
          />
        </div>
      );

    case "card":
      return (
        <TacticalCard
          classification="SECTOR 04 // DOSSIER"
          code="01/04"
          grid
          trace
          className="w-full max-w-[290px]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--obs-text)]">
                PERIMETER ARRAY
              </div>
              <div className="mt-1 text-[11px] text-[var(--obs-text-muted)]">
                14 nodes reporting nominal.
              </div>
            </div>
            <TacticalBadge variant="nominal" pulse>
              OK
            </TacticalBadge>
          </div>
        </TacticalCard>
      );

    case "button-group":
      return (
        <TacticalButtonGroup
          items={[
            { id: "vec", label: "VEC", icon: <Crosshair className="h-3 w-3" /> },
            { id: "rad", label: "RADAR", icon: <Radar className="h-3 w-3" /> },
            { id: "rf", label: "RF", icon: <Radio className="h-3 w-3" /> },
          ]}
        />
      );

    case "input":
      return (
        <div className="w-full max-w-[290px]">
          <TacticalInput
            label="TARGET CALLSIGN"
            code="REQ-01"
            prefixTag="ID://"
            defaultValue="HARVEX-04"
          />
        </div>
      );

    case "switch":
      return (
        <div className="w-full max-w-[290px] border border-[var(--obs-ink)]/10 bg-[var(--obs-surface)] p-3.5 space-y-3">
          <TacticalSwitch
            defaultChecked
            label="STEALTH MODE"
            onLabel="ENGAGED"
            offLabel="STANDBY"
          />
          <div className="h-px bg-[var(--obs-ink)]/8" />
          <TacticalSwitch
            defaultChecked={false}
            label="BEACON SYNC"
            onLabel="ACTIVE"
            offLabel="MUTED"
          />
        </div>
      );

    case "slider":
      return (
        <div className="w-full max-w-[290px]">
          <TacticalSlider
            label="ACOUSTIC GAIN"
            defaultValue={72}
            ticks={15}
            unit=" dB"
          />
        </div>
      );

    case "select":
      return (
        <div className="w-full max-w-[280px]">
          <TacticalSelect
            label="ENCRYPTION CIPHER"
            options={[
              { value: "aes", code: "01", label: "AES-256-GCM" },
              { value: "kyber", code: "02", label: "ML-KEM-1024" },
              { value: "silent", code: "03", label: "ZERO-TRACE" },
            ]}
          />
        </div>
      );

    case "dialog":
      return (
        <div className="relative w-full max-w-[290px] border border-[var(--obs-ink)]/18 bg-[var(--obs-surface)] shadow-xl">
          <CornerBrackets size="xs" color="accent" />
          <div className="flex items-center justify-between border-b border-[var(--obs-ink)]/10 bg-[var(--obs-surface-elevated)] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.15em]">
            <span className="flex items-center gap-1.5 text-[var(--obs-accent)]">
              <span className="h-1.5 w-1.5 bg-[var(--obs-accent)]" />
              DIRECTIVE // LVL 05
            </span>
            <span className="text-[var(--obs-text-dim)]">BLK-09</span>
          </div>
          <div className="p-3 space-y-1.5">
            <div className="font-sans text-xs font-medium text-[var(--obs-text)]">
              Initiate Silent Blackout
            </div>
            <p className="text-[11px] leading-snug text-[var(--obs-text-muted)]">
              External telemetry uplinks enter passive standby.
            </p>
          </div>
          <div className="flex justify-end gap-1.5 border-t border-[var(--obs-ink)]/10 bg-[var(--obs-bg)] px-3 py-2">
            <TacticalButton size="sm" variant="ghost" className="h-6 px-2 text-[9px]">
              CANCEL
            </TacticalButton>
            <TacticalButton size="sm" variant="primary" className="h-6 px-2.5 text-[9px]">
              CONFIRM
            </TacticalButton>
          </div>
        </div>
      );

    case "accordion":
      return (
        <div className="w-full max-w-[300px] scale-[0.92]">
          <TacticalAccordion
            items={[
              {
                id: "01",
                code: "01",
                title: "ACOUSTIC MESH",
                content: "Spatial RF mapping active.",
              },
              {
                id: "02",
                code: "02",
                title: "THERMAL MASK",
                content: "Delta kept below 2.4K.",
              },
            ]}
          />
        </div>
      );

    case "toast":
      return (
        <div className="w-full max-w-[300px]">
          <TacticalToast
            item={{
              id: "preview",
              code: "UPLINK // NOMINAL",
              title: "KEY ROTATION COMPLETE",
              message: "14 relay nodes synchronized with zero packet loss.",
              severity: "nominal",
            }}
          />
        </div>
      );

    case "radial-reticle":
      return (
        <RadialReticle
          value={84}
          label="SONAR LOCK"
          heading="AZM 241.8°"
          size={158}
        />
      );

    case "telemetry-meter":
      return (
        <div className="w-full max-w-[300px]">
          <TelemetryMeter
            title="SENSOR ARRAY"
            code="CH-03"
            segments={14}
            channels={[
              { id: "c1", label: "ACOUSTIC", value: 64 },
              { id: "c2", label: "ORBITAL", value: 82 },
              { id: "c3", label: "THERMAL", value: 92 },
            ]}
          />
        </div>
      );

    case "tactical-globe":
      return (
        <div className="w-[460px] shrink-0 origin-center scale-[0.68]">
          <TacticalGlobe title="ORBITAL VECTOR // GRID-03" />
        </div>
      );

    case "system-log":
      return (
        <div className="w-full max-w-[340px] origin-center scale-[0.92]">
          <SystemLog
            title="SYS.LOG"
            filterable={false}
            entries={[
              {
                id: "1",
                timestamp: "23:14:02",
                module: "SONAR",
                level: "SYNC",
                message: "Sector 04 calibrated.",
              },
              {
                id: "2",
                timestamp: "23:14:09",
                module: "CRYPTO",
                level: "INFO",
                message: "AES-256 key rotated.",
              },
              {
                id: "3",
                timestamp: "23:14:15",
                module: "SAT-04",
                level: "WARN",
                message: "Signal drift +0.3dB.",
              },
            ]}
          />
        </div>
      );

    case "vector-schematic":
      return (
        <div className="w-[400px] shrink-0 origin-center scale-[0.76]">
          <VectorSchematic title="VECTOR // GEOMETRY" code="HUD-05" />
        </div>
      );

    case "schematic-divider":
      return (
        <div className="w-full max-w-[310px] space-y-5">
          <SchematicDivider label="SECTOR 04 // ACOUSTIC" code="01/03" />
          <SchematicDivider label="ORBITAL RELAY" code="02/03" />
          <SchematicDivider code="STATIC" animated={false} />
        </div>
      );

    case "line-chart":
      return (
        <div className="w-[420px] shrink-0 origin-center scale-[0.76]">
          <TacticalLineChart
            title="UPLINK // 24H"
            code="CHT-01"
            labels={MINI_HOURS}
            series={[
              { id: "pri", label: "PRIMARY", values: [38, 44, 62, 74, 65, 52] },
              { id: "bak", label: "BACKUP", values: [18, 22, 31, 38, 34, 24] },
            ]}
            threshold={{ value: 70, label: "MAX" }}
            area
            height={132}
          />
        </div>
      );

    case "bar-chart":
      return (
        <div className="w-[420px] shrink-0 origin-center scale-[0.76]">
          <TacticalBarChart
            title="SECTOR LOAD"
            code="CHT-02"
            labels={["S1", "S2", "S3", "S4", "S5", "S6"]}
            series={[{ id: "load", label: "LOAD", values: [62, 81, 47, 92, 58, 71] }]}
            threshold={{ value: 85, label: "LIM" }}
            unit="%"
            height={132}
          />
        </div>
      );

    case "radar-chart":
      return (
        <div className="w-[300px] shrink-0 origin-center scale-[0.68]">
          <TacticalRadarChart
            title="CAPABILITY"
            code="CHT-03"
            size={220}
            axes={["ARMOR", "STEALTH", "SPEED", "SENSORS", "COMMS", "POWER"]}
            series={[
              { id: "mk1", label: "MK-I", values: [72, 54, 81, 60, 70, 66] },
              { id: "mk2", label: "MK-II", values: [84, 78, 64, 88, 74, 59] },
            ]}
          />
        </div>
      );

    case "sparkline":
      return (
        <div className="w-full max-w-[290px]">
          <TacticalSparkline
            label="ACTIVE UPLINKS"
            code="KPI-01"
            data={[112, 118, 121, 117, 126, 131, 129, 138]}
            delta={6.9}
          />
        </div>
      );

    case "heatmap":
      return (
        <div className="w-[430px] shrink-0 origin-center scale-[0.74]">
          <TacticalHeatmap
            title="ACTIVITY MATRIX"
            code="CHT-05"
            rows={["MON", "TUE", "WED", "THU"]}
            columns={MINI_HOURS}
            cellHeight={18}
            values={[
              [2, 5, 9, 12, 7, 4],
              [4, 8, 14, 10, 6, 3],
              [1, 6, 11, 15, 9, 5],
              [3, 7, 10, 8, 12, 6],
            ]}
          />
        </div>
      );

    case "progress":
      return (
        <div className="w-full max-w-[300px] space-y-4">
          <TacticalProgress
            variant="segmented"
            value={74}
            segments={18}
            label="PAYLOAD SYNC"
            code="TX-04"
          />
          <TacticalProgress
            variant="scan"
            indeterminate
            label="SONAR SWEEP"
            code="LIVE"
          />
        </div>
      );

    case "point-cloud":
      return (
        <div className="w-full">
          <TacticalPointCloud
            shape="sphere"
            animation="rotate"
            count={900}
            height={146}
            interactive={false}
            title="LIDAR // SPHERE"
            code="PC-01"
          />
        </div>
      );

    default:
      return null;
  }
}
