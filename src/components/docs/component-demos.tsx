"use client";

import * as React from "react";
import { Crosshair, Radio, Shield, Radar } from "lucide-react";
import {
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
  TacticalDialog,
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
  type PointCloudShape,
  type PointCloudAnimation,
  type TacticalToastItem,
} from "@/components/obsidian";

export function ComponentDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "button":
      return <ButtonDemo />;
    case "action-button":
      return <ActionButtonDemo />;
    case "tabs":
      return <TabsDemo />;
    case "badge":
      return <BadgeDemo />;
    case "slide-to-confirm":
      return <SlideDemo />;
    case "card":
      return <CardDemo />;
    case "button-group":
      return <ButtonGroupDemo />;
    case "input":
      return <InputDemo />;
    case "switch":
      return <SwitchDemo />;
    case "slider":
      return <SliderDemo />;
    case "select":
      return <SelectDemo />;
    case "dialog":
      return <DialogDemo />;
    case "accordion":
      return <AccordionDemo />;
    case "toast":
      return <ToastDemo />;
    case "radial-reticle":
      return <ReticleDemo />;
    case "telemetry-meter":
      return <TelemetryDemo />;
    case "tactical-globe":
      return <GlobeDemo />;
    case "system-log":
      return <SystemLogDemo />;
    case "vector-schematic":
      return <VectorSchematicDemo />;
    case "schematic-divider":
      return <SchematicDividerDemo />;
    case "line-chart":
      return <LineChartDemo />;
    case "bar-chart":
      return <BarChartDemo />;
    case "radar-chart":
      return <RadarChartDemo />;
    case "sparkline":
      return <SparklineDemo />;
    case "heatmap":
      return <HeatmapDemo />;
    case "progress":
      return <ProgressDemo />;
    case "point-cloud":
      return <PointCloudDemo />;
    default:
      return null;
  }
}

export function ComponentVariantsDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "button":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <TacticalCard classification="VARIANTS // SIZES" code="01">
            <div className="flex flex-wrap items-center gap-3">
              <TacticalButton size="sm" code="SM">
                COMPACT
              </TacticalButton>
              <TacticalButton size="md" code="MD">
                STANDARD
              </TacticalButton>
              <TacticalButton size="lg" code="LG">
                DIRECTIVE
              </TacticalButton>
            </div>
          </TacticalCard>
          <TacticalCard classification="VARIANTS // CHAMFER & ICON" code="02">
            <div className="flex flex-wrap items-center gap-3">
              <TacticalButton variant="primary" chamfer>
                CHAMFER PRIMARY
              </TacticalButton>
              <TacticalButton variant="tactical" chamfer>
                CHAMFER TACTICAL
              </TacticalButton>
              <TacticalButton variant="outline" size="icon" aria-label="Target">
                <Crosshair className="h-4 w-4 text-[#8A9DB0]" />
              </TacticalButton>
            </div>
          </TacticalCard>
        </div>
      );

    case "tabs":
      return (
        <TacticalCard classification="VARIANT // HORIZONTAL RAIL" code="02">
          <TacticalTabs
            variant="rail"
            items={[
              {
                id: "diag",
                code: "A1",
                label: "DIAGNOSTICS",
                content:
                  "All perimeter relays reporting 0.4ms latency across Sector 04.",
              },
              {
                id: "enc",
                code: "A2",
                label: "ENCRYPTION",
                content:
                  "Active transport cipher: AES-256-GCM with rotating hardware tokens.",
              },
              {
                id: "pwr",
                code: "A3",
                label: "POWER GRID",
                content:
                  "Auxiliary battery reserve steady at 94.2% under silent load.",
              },
            ]}
          />
        </TacticalCard>
      );

    case "radial-reticle":
      return <ReticleInteractiveVariant />;

    case "telemetry-meter":
      return <TelemetryInteractiveVariant />;

    case "line-chart":
      return <LineChartVariants />;

    case "bar-chart":
      return <BarChartVariants />;

    case "progress":
      return <ProgressVariants />;

    default:
      return null;
  }
}

function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <TacticalButton variant="primary" code="01">
        DEPLOY SECTOR
      </TacticalButton>
      <TacticalButton variant="tactical" code="02">
        SCAN PERIMETER
      </TacticalButton>
      <TacticalButton variant="outline" code="03">
        ARCHIVE LOG
      </TacticalButton>
      <TacticalButton variant="ghost">STANDBY</TacticalButton>
      <TacticalButton variant="danger" code="99">
        PURGE CACHE
      </TacticalButton>
    </div>
  );
}

function ActionButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <TacticalActionButton
        code="UPL"
        label="SYNC SATELLITE"
        executingLabel="TRANSMITTING"
        confirmedLabel="UPLINK VERIFIED"
        durationMs={1400}
      />
      <TacticalActionButton
        code="ENC"
        label="ROTATE KEYS"
        executingLabel="SEALING..."
        confirmedLabel="KEYS SEALED"
        durationMs={1100}
      />
    </div>
  );
}

function TabsDemo() {
  return (
    <div className="w-full max-w-lg">
      <TacticalTabs
        items={[
          {
            id: "sonar",
            code: "01",
            label: "SONAR",
            content:
              "High-frequency acoustic mesh active across 14 metropolitan relays. Zero anomalies detected.",
          },
          {
            id: "optic",
            code: "02",
            label: "OPTICAL",
            content:
              "Low-light thermal reconstruction nominal. Frame synchronization locked at 120Hz.",
          },
          {
            id: "rf",
            code: "03",
            label: "RF SCAN",
            content:
              "Monitoring encrypted VHF/UHF channels. Signal noise floor steady at -108 dBm.",
          },
        ]}
      />
    </div>
  );
}

function VectorSchematicDemo() {
  return (
    <div className="w-full max-w-xl">
      <VectorSchematic />
    </div>
  );
}

function SchematicDividerDemo() {
  return (
    <div className="w-full max-w-xl space-y-6">
      <SchematicDivider label="SECTOR 04 // ACOUSTIC" code="01/03" />
      <SchematicDivider label="ORBITAL RELAY" code="02/03" />
      <SchematicDivider code="STATIC" animated={false} />
    </div>
  );
}

function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <TacticalBadge variant="default">DEFAULT // 01</TacticalBadge>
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
      <TacticalBadge variant="outline">CLASS-04</TacticalBadge>
    </div>
  );
}

function SlideDemo() {
  return (
    <SlideToAuthorize
      code="AUTH-09 // WAYNE-OS"
      label="SLIDE TO AUTHORIZE BLACKOUT"
      authorizedLabel="PROTOCOL AUTHORIZED"
    />
  );
}

function CardDemo() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <TacticalCard classification="SECTOR 04 // TELEMETRY" code="01/02" grid>
        <div className="space-y-2">
          <div className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--obs-text)]">
            ACOUSTIC ARRAY
          </div>
          <p className="text-xs leading-relaxed text-[var(--obs-text-muted)]">
            Continuous spatial mapping active with zero thermal signature leak.
          </p>
          <div className="pt-2">
            <TacticalBadge variant="nominal" pulse>
              NOMINAL
            </TacticalBadge>
          </div>
        </div>
      </TacticalCard>

      <TacticalCard
        classification="CHAMFER // CHASSIS"
        code="02/02"
        chamfer
      >
        <div className="space-y-2">
          <div className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--obs-text)]">
            ARMOR INTEGRITY
          </div>
          <p className="text-xs leading-relaxed text-[var(--obs-text-muted)]">
            45° chamfered chassis variant for high-density instrument clusters.
          </p>
          <div className="pt-2">
            <TacticalBadge variant="steel" brackets>
              98.4%
            </TacticalBadge>
          </div>
        </div>
      </TacticalCard>
    </div>
  );
}

function ButtonGroupDemo() {
  const [mode, setMode] = React.useState("vector");
  return (
    <div className="flex flex-col items-center gap-3">
      <TacticalButtonGroup
        value={mode}
        onValueChange={setMode}
        items={[
          {
            id: "vector",
            label: "VECTOR",
            code: "F1",
            icon: <Crosshair className="h-3.5 w-3.5" />,
          },
          {
            id: "radar",
            label: "RADAR",
            code: "F2",
            icon: <Radar className="h-3.5 w-3.5" />,
          },
          {
            id: "comms",
            label: "COMMS",
            code: "F3",
            icon: <Radio className="h-3.5 w-3.5" />,
          },
          {
            id: "shield",
            label: "DEFENSE",
            code: "F4",
            icon: <Shield className="h-3.5 w-3.5" />,
          },
        ]}
      />
      <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--obs-text-dim)]">
        ACTIVE CHANNEL // {mode.toUpperCase()}
      </span>
    </div>
  );
}

function InputDemo() {
  return (
    <div className="w-full max-w-md space-y-4">
      <TacticalInput
        label="TARGET CALLSIGN"
        code="REQ-01"
        prefixTag="ID://"
        placeholder="WAYNE-SAT-04"
        hint="Use uppercase alphanumeric sector designation"
      />
      <TacticalInput
        label="FREQUENCY OVERRIDE"
        code="ERR-04"
        prefixTag="MHz"
        defaultValue="994.82"
        error="Channel outside authorized silent band (120–480 MHz)"
      />
    </div>
  );
}

function SwitchDemo() {
  return (
    <div className="w-full max-w-md space-y-4 border border-[var(--obs-ink)]/10 bg-[var(--obs-surface)] p-4">
      <TacticalSwitch
        defaultChecked
        label="STEALTH TRANSPONDER"
        description="Suppress all outbound telemetry beacons"
      />
      <div className="h-px bg-[var(--obs-ink)]/8" />
      <TacticalSwitch
        defaultChecked={false}
        label="OPTICAL CLOAKING"
        description="Engage matte passive radar absorption"
      />
    </div>
  );
}

function SliderDemo() {
  return (
    <div className="w-full max-w-md space-y-6">
      <TacticalSlider label="ACOUSTIC GAIN" defaultValue={68} unit=" dB" />
      <TacticalSlider
        label="SECTOR RADIUS"
        defaultValue={42}
        min={10}
        max={120}
        unit=" KM"
      />
    </div>
  );
}

function SelectDemo() {
  return (
    <div className="w-full max-w-sm">
      <TacticalSelect
        label="ENCRYPTION PROTOCOL"
        options={[
          { value: "aes", code: "01", label: "AES-256-GCM" },
          { value: "chacha", code: "02", label: "CHACHA20-POLY1305" },
          { value: "kyber", code: "03", label: "ML-KEM-1024" },
          { value: "silent", code: "04", label: "ZERO-TRACE RELAY" },
        ]}
      />
    </div>
  );
}

function DialogDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <TacticalButton variant="primary" code="DLG" onClick={() => setOpen(true)}>
        OPEN BRIEFING DIALOG
      </TacticalButton>
      <TacticalDialog
        open={open}
        onOpenChange={setOpen}
        title="Initiate Silent Blackout Protocol"
        classification="DIRECTIVE // LEVEL 05"
        code="BLK-09"
        description="All metropolitan uplinks will drop into passive observation mode. Telemetry archives remain encrypted locally."
        footer={
          <>
            <TacticalButton variant="ghost" onClick={() => setOpen(false)}>
              CANCEL
            </TacticalButton>
            <TacticalButton variant="primary" onClick={() => setOpen(false)}>
              CONFIRM DIRECTIVE
            </TacticalButton>
          </>
        }
      >
        <div className="border border-[var(--obs-ink)]/10 bg-[var(--obs-bg)] p-3 font-mono text-[11px] text-[var(--obs-text-muted)]">
          SECTOR COVERAGE: 14 NODES · LATENCY: 0.42 MS · ENCRYPTION: LOCKED
        </div>
      </TacticalDialog>
    </>
  );
}

function AccordionDemo() {
  return (
    <div className="w-full max-w-lg">
      <TacticalAccordion
        items={[
          {
            id: "01",
            code: "SEC-01",
            title: "ACOUSTIC MAPPING ARRAY",
            content:
              "Constructs real-time structural geometry using ambient urban RF reflections without active sonar pings.",
          },
          {
            id: "02",
            code: "SEC-02",
            title: "THERMAL SIGNATURE ISOLATION",
            content:
              "Matte carbon baffling reduces exterior heat dissipation below 2.4K ambient delta during sustained operation.",
          },
          {
            id: "03",
            code: "SEC-03",
            title: "ORBITAL RELAY FAILOVER",
            content:
              "Automatic switchover to low-orbit encrypted burst relay within 180ms of terrestrial signal loss.",
          },
        ]}
      />
    </div>
  );
}

function ToastDemo() {
  const [items, setItems] = React.useState<TacticalToastItem[]>([
    {
      id: "1",
      code: "UPLINK // NOMINAL",
      title: "KEY ROTATION COMPLETE",
      message: "Relay cluster synchronized across 14 nodes with zero packet loss.",
      severity: "nominal",
    },
    {
      id: "2",
      code: "SAT-04 // WARNING",
      title: "SIGNAL ATTENUATION",
      message: "Atmospheric interference detected along Sector 07 corridor.",
      severity: "amber",
    },
  ]);

  const spawn = (severity: TacticalToastItem["severity"]) => {
    const id = String(Date.now());
    const map = {
      steel: {
        code: "SYS // TELEMETRY",
        title: "PERIMETER SCAN COMPLETE",
        message: "No unauthorized transponders detected in grid range.",
      },
      nominal: {
        code: "CRYPTO // VERIFIED",
        title: "HANDSHAKE CONFIRMED",
        message: "Hardware enclave attestation succeeded.",
      },
      amber: {
        code: "SENSOR // STANDBY",
        title: "CALIBRATION DRIFT",
        message: "Acoustic gain shifted by +1.4 dB; auto-trim queued.",
      },
      crimson: {
        code: "SEC // ALERT",
        title: "INTRUSION VECTOR BLOCKED",
        message: "Unauthorized probe isolated at gateway node 09.",
      },
    };
    const payload = map[severity ?? "steel"];
    setItems((prev) => [{ id, severity, ...payload }, ...prev].slice(0, 3));
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        <TacticalButton size="sm" onClick={() => spawn("steel")}>
          STEEL
        </TacticalButton>
        <TacticalButton size="sm" onClick={() => spawn("nominal")}>
          NOMINAL
        </TacticalButton>
        <TacticalButton size="sm" onClick={() => spawn("amber")}>
          AMBER
        </TacticalButton>
        <TacticalButton size="sm" variant="danger" onClick={() => spawn("crimson")}>
          ALERT
        </TacticalButton>
      </div>
      <div className="w-full space-y-2.5">
        {items.map((item) => (
          <TacticalToast
            key={item.id}
            item={item}
            onDismiss={(id) =>
              setItems((prev) => prev.filter((x) => x.id !== id))
            }
          />
        ))}
      </div>
    </div>
  );
}

function ReticleDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <RadialReticle value={84} label="SONAR LOCK" heading="AZM 241.8°" />
      <RadialReticle
        value={62}
        label="UPLINK GAIN"
        heading="ELV 038.4°"
        size={184}
      />
    </div>
  );
}

function ReticleInteractiveVariant() {
  const [val, setVal] = React.useState(76);
  const [animated, setAnimated] = React.useState(true);
  return (
    <TacticalCard classification="INTERACTIVE // CALIBRATION" code="HUD-01B">
      <div className="grid items-center gap-6 sm:grid-cols-[220px_1fr]">
        <div className="flex justify-center">
          <RadialReticle
            value={val}
            animated={animated}
            label="LOCK VECTOR"
            heading={`AZM ${(val * 3.6).toFixed(1)}°`}
          />
        </div>
        <div className="space-y-5">
          <TacticalSlider
            label="TARGET LOCK VALUE"
            value={val}
            onValueChange={setVal}
            unit="%"
          />
          <TacticalSwitch
            checked={animated}
            onCheckedChange={setAnimated}
            label="ROTATING AZIMUTH RINGS"
            onLabel="ACTIVE"
            offLabel="LOCKED"
          />
        </div>
      </div>
    </TacticalCard>
  );
}

function TelemetryDemo() {
  return (
    <div className="w-full max-w-md">
      <TelemetryMeter
        title="SENSOR ARRAY // TELEMETRY"
        code="CH-04"
        channels={[
          { id: "c1", label: "ACOUSTIC MESH", value: 62 },
          { id: "c2", label: "ORBITAL RELAY", value: 78 },
          { id: "c3", label: "THERMAL LOAD", value: 92 },
          { id: "c4", label: "CRYPTO ENCLAVE", value: 44 },
        ]}
      />
    </div>
  );
}

function TelemetryInteractiveVariant() {
  const [load, setLoad] = React.useState(74);
  return (
    <TacticalCard classification="INTERACTIVE // THRESHOLD STEPPING" code="HUD-02B">
      <div className="space-y-5">
        <TacticalSlider
          label="SIMULATE CHANNEL LOAD"
          value={load}
          onValueChange={setLoad}
        />
        <TelemetryMeter
          title="DYNAMIC THRESHOLD MONITOR"
          code="LIVE"
          channels={[
            { id: "dyn", label: "PRIMARY FEED", value: load },
            { id: "sec", label: "REDUNDANT FEED", value: Math.max(12, load - 18) },
          ]}
        />
      </div>
    </TacticalCard>
  );
}

function GlobeDemo() {
  return (
    <div className="w-full max-w-xl">
      <TacticalGlobe />
    </div>
  );
}

function SystemLogDemo() {
  return (
    <div className="w-full max-w-2xl">
      <SystemLog
        entries={[
          {
            id: "1",
            timestamp: "23:14:02",
            module: "SONAR",
            level: "SYNC",
            message: "Sector 04 acoustic mesh calibrated (0.4ms drift).",
          },
          {
            id: "2",
            timestamp: "23:14:09",
            module: "CRYPTO",
            level: "INFO",
            message: "Hardware enclave session key rotated (AES-256-GCM).",
          },
          {
            id: "3",
            timestamp: "23:14:15",
            module: "SAT-04",
            level: "WARN",
            message: "Atmospheric attenuation detected along 14.2°E corridor.",
          },
          {
            id: "4",
            timestamp: "23:14:21",
            module: "NETSEC",
            level: "ALERT",
            message: "Unsigned probe dropped at perimeter relay 09.",
          },
          {
            id: "5",
            timestamp: "23:14:29",
            module: "OPTICS",
            level: "INFO",
            message: "Low-light thermal calibration verified.",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  CHARTS                                                                    */
/* -------------------------------------------------------------------------- */

const HOURS = ["00", "02", "04", "06", "08", "10", "12", "14", "16", "18", "20", "22"];

function LineChartDemo() {
  return (
    <div className="w-full max-w-2xl">
      <TacticalLineChart
        title="UPLINK THROUGHPUT // 24H"
        code="CHT-01"
        labels={HOURS}
        series={[
          { id: "pri", label: "PRIMARY", values: [42, 39, 36, 44, 58, 66, 74, 71, 69, 63, 55, 48] },
          { id: "bak", label: "BACKUP", values: [18, 16, 15, 19, 24, 31, 35, 38, 41, 36, 29, 22] },
        ]}
        threshold={{ value: 70, label: "SATURATION" }}
        unit=" Gb"
      />
    </div>
  );
}

function LineChartVariants() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TacticalLineChart
        title="VARIANT // AREA SINGLE SERIES"
        code="02"
        labels={HOURS}
        series={[{ id: "core", label: "CORE TEMP", values: [31, 30, 29, 33, 38, 44, 51, 55, 53, 47, 40, 35] }]}
        unit="°"
        area
        height={180}
      />
      <TacticalLineChart
        title="VARIANT // MULTI-SERIES AREA"
        code="03"
        labels={HOURS}
        series={[
          { id: "n", label: "NORTH", values: [12, 14, 18, 22, 30, 36, 41, 38, 33, 28, 20, 15] },
          { id: "e", label: "EAST", values: [8, 9, 11, 15, 19, 25, 29, 33, 35, 30, 22, 12] },
          { id: "s", label: "SOUTH", values: [20, 18, 16, 17, 21, 24, 27, 26, 24, 23, 22, 21] },
        ]}
        area
        height={180}
      />
    </div>
  );
}

function BarChartDemo() {
  return (
    <div className="w-full max-w-2xl">
      <TacticalBarChart
        title="SECTOR LOAD // CYCLE 42"
        labels={["S-01", "S-02", "S-03", "S-04", "S-05", "S-06", "S-07", "S-08"]}
        series={[{ id: "load", label: "LOAD", values: [62, 81, 47, 93, 58, 71, 39, 66] }]}
        threshold={{ value: 85, label: "LIMIT" }}
        unit="%"
      />
    </div>
  );
}

function BarChartVariants() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TacticalBarChart
        title="VARIANT // GROUPED"
        code="02"
        labels={["Q1", "Q2", "Q3", "Q4"]}
        series={[
          { id: "a", label: "ALPHA", values: [34, 41, 38, 52] },
          { id: "b", label: "BRAVO", values: [28, 36, 44, 47] },
          { id: "c", label: "CHARLIE", values: [19, 24, 29, 33] },
        ]}
        height={200}
      />
      <TacticalBarChart
        title="VARIANT // HORIZONTAL STACKED"
        code="03"
        orientation="horizontal"
        stacked
        labels={["OPTICS", "SONAR", "CRYPTO", "NETSEC", "POWER"]}
        series={[
          { id: "ok", label: "NOMINAL", values: [42, 35, 51, 28, 47] },
          { id: "deg", label: "DEGRADED", values: [8, 14, 4, 19, 6] },
        ]}
        unit="h"
      />
    </div>
  );
}

function RadarChartDemo() {
  return (
    <div className="w-full max-w-md">
      <TacticalRadarChart
        axes={["ARMOR", "STEALTH", "SPEED", "SENSORS", "COMMS", "POWER"]}
        series={[
          { id: "mk1", label: "MK-I", values: [72, 54, 81, 60, 70, 66] },
          { id: "mk2", label: "MK-II", values: [84, 78, 64, 88, 74, 59] },
        ]}
      />
    </div>
  );
}

function SparklineDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
      <TacticalSparkline label="ACTIVE UPLINKS" code="KPI-01" data={[112, 118, 121, 117, 126, 131, 129, 138]} delta={6.9} />
      <TacticalSparkline label="MEAN LATENCY" code="KPI-02" unit="ms" data={[0.62, 0.58, 0.55, 0.57, 0.49, 0.46, 0.44, 0.41]} delta={-6.8} deltaPositiveIs="bad" />
      <TacticalSparkline label="THREAT EVENTS" code="KPI-03" data={[4, 6, 5, 9, 7, 11, 10, 13]} delta={30} deltaPositiveIs="bad" />
    </div>
  );
}

function HeatmapDemo() {
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const values = days.map((_, d) =>
    HOURS.map((__, h) => Math.round(4 + 10 * Math.sin(((h + 2) / 12) * Math.PI) ** 2 + ((d * 7 + h * 3) % 5)))
  );
  return (
    <div className="w-full max-w-2xl">
      <TacticalHeatmap
        title="INTRUSION ATTEMPTS // WEEK 49"
        rows={days}
        columns={HOURS}
        values={values}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  LOADING & 3D                                                              */
/* -------------------------------------------------------------------------- */

/** Simulated task: advances, holds at the end, then restarts. */
function useSimulatedProgress(speed = 0.9) {
  const [v, setV] = React.useState(12);
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setV((p) => (p >= 100 ? 0 : Math.min(100, p + speed * (1 + Math.random() * 3))));
    }, 260);
    return () => window.clearInterval(id);
  }, [speed]);
  return v;
}

const BOOT_STEPS = [
  { id: "1", label: "POWER BUS" },
  { id: "2", label: "SENSOR ARRAY" },
  { id: "3", label: "CRYPTO ENCLAVE" },
  { id: "4", label: "UPLINK HANDSHAKE" },
  { id: "5", label: "TACTICAL OVERLAY" },
];

function ProgressDemo() {
  const v = useSimulatedProgress();
  return (
    <div className="w-full max-w-xl space-y-6">
      <TacticalProgress variant="segmented" label="UPLINK TRANSFER" code="TX-04" value={v} etaSeconds={Math.round((100 - v) * 0.6)} />
      <TacticalProgress variant="chamfer" label="FIRMWARE FLASH" value={v} />
      <TacticalProgress variant="scan" label="DEEP SECTOR SCAN" indeterminate />
    </div>
  );
}

function ProgressVariants() {
  const v = useSimulatedProgress(1.4);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TacticalCard classification="VARIANT // RULER" code="02">
        <TacticalProgress variant="ruler" label="CALIBRATION" value={v} />
      </TacticalCard>
      <TacticalCard classification="VARIANT // RADIAL" code="03">
        <div className="flex items-center justify-around gap-4">
          <TacticalProgress variant="radial" label="SYNC" value={v} size={110} />
          <TacticalProgress variant="radial" label="SEARCH" indeterminate size={110} />
        </div>
      </TacticalCard>
      <TacticalCard classification="VARIANT // BOOT SEQUENCE" code="04">
        <TacticalProgress variant="boot" label="SYSTEM BOOT" value={v} steps={BOOT_STEPS} />
      </TacticalCard>
      <TacticalCard classification="VARIANT // STATUS" code="05">
        <div className="space-y-5">
          <TacticalProgress variant="chamfer" label="BACKUP" value={100} status="success" />
          <TacticalProgress variant="segmented" label="RELAY SYNC" value={46} status="paused" />
          <TacticalProgress variant="chamfer" label="KEY ROTATION" value={72} status="error" />
        </div>
      </TacticalCard>
    </div>
  );
}

function PointCloudDemo() {
  const shapes: PointCloudShape[] = ["sphere", "torus", "terrain", "helix", "galaxy"];
  const [shape, setShape] = React.useState<PointCloudShape>("terrain");
  const [animation, setAnimation] = React.useState<PointCloudAnimation>("scan");
  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TacticalTabs
          value={shape}
          onValueChange={(id) => setShape(id as PointCloudShape)}
          items={shapes.map((s, i) => ({ id: s, label: s.toUpperCase(), code: String(i + 1).padStart(2, "0") }))}
        />
        <TacticalTabs
          value={animation}
          onValueChange={(id) => setAnimation(id as PointCloudAnimation)}
          items={[
            { id: "scan", label: "SCAN" },
            { id: "rotate", label: "ROTATE" },
            { id: "none", label: "STATIC" },
          ]}
        />
      </div>
      <TacticalPointCloud shape={shape} animation={animation} description={`${shape} point cloud`} />
    </div>
  );
}
