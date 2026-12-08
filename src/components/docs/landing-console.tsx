"use client";

import * as React from "react";
import { Crosshair, Radar, Radio, Shield } from "lucide-react";
import {
  TacticalActionButton,
  TacticalBadge,
  TacticalButtonGroup,
  TacticalCard,
  SlideToAuthorize,
  TacticalSwitch,
  TacticalSlider,
  RadialReticle,
  TelemetryMeter,
  TacticalGlobe,
  SystemLog,
  VectorSchematic,
  AccentSwitcher,
} from "@/components/obsidian";

export function LandingConsole() {
  const [gain, setGain] = React.useState(78);
  const [stealth, setStealth] = React.useState(true);
  const [sensorMode, setSensorMode] = React.useState("sonar");

  return (
    <div className="space-y-4">
      {/* Live User-Selectable Matte Accent & Motion Calibration Strip */}
      <AccentSwitcher locale="tr" compact={false} />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Column: Radial Reticle + Calibration */}
        <TacticalCard
          classification="SENSOR // RADIAL RETICLE"
          code="HUD-01"
          grid
          trace
          className="lg:col-span-4"
        >
          <div className="flex flex-col items-center gap-5">
            <RadialReticle
              value={gain}
              label={sensorMode.toUpperCase() + " LOCK"}
              heading={`AZM ${(gain * 3.1).toFixed(1)}°`}
              size={208}
            />
            <TacticalSlider
              label="SIGNAL GAIN"
              value={gain}
              onValueChange={setGain}
              unit="%"
            />
            <TacticalButtonGroup
              value={sensorMode}
              onValueChange={setSensorMode}
              className="w-full grid grid-cols-2 sm:flex sm:w-auto"
              items={[
                { id: "sonar", label: "SONAR", icon: <Radar className="h-3 w-3" /> },
                { id: "vector", label: "VEC", icon: <Crosshair className="h-3 w-3" /> },
                { id: "comms", label: "RF", icon: <Radio className="h-3 w-3" /> },
                { id: "shield", label: "DEF", icon: <Shield className="h-3 w-3" /> },
              ]}
            />
          </div>
        </TacticalCard>

        {/* Center Column: Wireframe Globe + Vector Schematic + Authorize */}
        <div className="space-y-4 lg:col-span-5">
          <TacticalGlobe title="ORBITAL VECTOR // GOTHAM-GRID" />
          <VectorSchematic title="VECTOR SCHEMATIC // MOTION" code="HUD-05" />
        </div>

        {/* Right Column: Telemetry Meter + Switch + Authorize + Log */}
        <div className="space-y-4 lg:col-span-3">
          <TelemetryMeter
            title="ARRAY LOAD"
            code="CH-03"
            segments={14}
            channels={[
              { id: "a", label: "SONAR MESH", value: gain },
              { id: "b", label: "UPLINK", value: stealth ? 42 : 84 },
              { id: "c", label: "THERMAL", value: 68 },
            ]}
          />

          <TacticalCard classification="OVERRIDE // PROTOCOL" code="CMD-05" trace>
            <div className="space-y-4">
              <SlideToAuthorize
                code="AUTH-09"
                label="SLIDE TO AUTHORIZE"
                authorizedLabel="CONFIRMED"
              />
              <TacticalSwitch
                checked={stealth}
                onCheckedChange={setStealth}
                label="SILENT MODE"
                onLabel="ENGAGED"
                offLabel="STANDBY"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--obs-ink)]/10 pt-3">
                <TacticalActionButton
                  code="UPL"
                  label="SYNC RELAY"
                  executingLabel="SYNCING"
                  confirmedLabel="VERIFIED"
                  durationMs={1200}
                />
                <TacticalBadge variant={stealth ? "nominal" : "amber"} pulse>
                  {stealth ? "STEALTH" : "OPEN"}
                </TacticalBadge>
              </div>
            </div>
          </TacticalCard>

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
                timestamp: "23:14:08",
                module: "CRYPTO",
                level: "INFO",
                message: "AES-256 key rotated.",
              },
              {
                id: "3",
                timestamp: "23:14:14",
                module: "SAT-04",
                level: "WARN",
                message: "Relay drift +0.3dB.",
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
