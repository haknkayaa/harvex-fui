"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface GlobeMarker {
  id: string;
  label: string;
  coords: string;
  /** SVG coordinates inside 260x260 globe viewport */
  x: number;
  y: number;
  status?: "nominal" | "steel" | "amber";
}

const defaultMarkers: GlobeMarker[] = [
  {
    id: "gotham",
    label: "SECTOR-01 // METRO",
    coords: "40.71°N 74.00°W",
    x: 92,
    y: 102,
    status: "steel",
  },
  {
    id: "relay-eu",
    label: "RELAY-04 // NORTH",
    coords: "51.50°N 00.12°W",
    x: 138,
    y: 88,
    status: "nominal",
  },
  {
    id: "sat-east",
    label: "UPLINK-09 // EAST",
    coords: "35.67°N 139.65°E",
    x: 184,
    y: 118,
    status: "amber",
  },
];

export interface TacticalGlobeProps {
  markers?: GlobeMarker[];
  title?: string;
  className?: string;
}

export function TacticalGlobe({
  markers = defaultMarkers,
  title = "ORBITAL VECTOR // GRID-03",
  className,
}: TacticalGlobeProps) {
  const [selectedId, setSelectedId] = React.useState(markers[0]?.id ?? "");
  const active = markers.find((m) => m.id === selectedId) ?? markers[0];

  return (
    <div
      className={cn(
        "obs-anim-frame relative w-full border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] p-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--obs-ink)]/10 pb-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="text-[var(--obs-text-muted)]">{title}</span>
        <span className="obs-tabular text-[var(--obs-accent)]">
          {active?.coords ?? "00.00°N 00.00°E"}
        </span>
      </div>

      <div className="mt-4 grid items-center gap-5 sm:grid-cols-[220px_1fr]">
        {/* Crisp Vector Wireframe Sphere */}
        <div className="relative mx-auto h-[210px] w-[210px]">
          <svg viewBox="0 0 260 260" className="h-full w-full">
            {/* Outer orbital ring with subtle slow rotation */}
            <g
              className="animate-obs-spin-slower"
              style={{ transformOrigin: "130px 130px" }}
            >
              <circle
                cx="130"
                cy="130"
                r="116"
                fill="none"
                stroke="rgb(var(--obs-ink-rgb) / 0.12)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
            </g>
            {/* Main globe sphere */}
            <circle
              cx="130"
              cy="130"
              r="96"
              fill="var(--obs-bg)"
              stroke="rgb(var(--obs-ink-rgb) / 0.28)"
              strokeWidth="1"
            />

            {/* Longitude meridians (ellipses) */}
            {[26, 54, 78].map((rx) => (
              <ellipse
                key={rx}
                cx="130"
                cy="130"
                rx={rx}
                ry="96"
                fill="none"
                stroke="rgb(var(--obs-ink-rgb) / 0.12)"
                strokeWidth="0.8"
              />
            ))}
            <line
              x1="130"
              y1="34"
              x2="130"
              y2="226"
              stroke="rgb(var(--obs-ink-rgb) / 0.16)"
              strokeWidth="0.8"
            />

            {/* Latitude parallels */}
            {[
              { cy: 72, rx: 76 },
              { cy: 101, rx: 91 },
              { cy: 130, rx: 96 },
              { cy: 159, rx: 91 },
              { cy: 188, rx: 76 },
            ].map((lat) => (
              <line
                key={lat.cy}
                x1={130 - lat.rx}
                y1={lat.cy}
                x2={130 + lat.rx}
                y2={lat.cy}
                stroke={
                  lat.cy === 130
                    ? "var(--obs-accent)"
                    : "rgb(var(--obs-ink-rgb) / 0.11)"
                }
                strokeOpacity={lat.cy === 130 ? "0.42" : "1"}
                strokeWidth="0.8"
              />
            ))}

            {/* Inclined satellite orbital arc with live dashed sweep */}
            <ellipse
              cx="130"
              cy="130"
              rx="114"
              ry="34"
              transform="rotate(-22 130 130)"
              fill="none"
              stroke="var(--obs-accent)"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="10 6"
              className="animate-obs-dash-flow"
            />

            {/* Vector connection line between first two markers */}
            {markers.length >= 2 && (
              <path
                d={`M ${markers[0].x} ${markers[0].y} Q 130 68 ${markers[1].x} ${markers[1].y}`}
                fill="none"
                stroke="var(--obs-accent)"
                strokeOpacity="0.6"
                strokeWidth="1"
                strokeDasharray="4 4"
                className="animate-obs-dash-flow"
              />
            )}

            {/* Interactive target markers */}
            {markers.map((marker) => {
              const isSelected = marker.id === active?.id;
              const color =
                marker.status === "amber"
                  ? "var(--obs-amber)"
                  : marker.status === "nominal"
                    ? "var(--obs-nominal)"
                    : "var(--obs-accent)";

              return (
                <g
                  key={marker.id}
                  onClick={() => setSelectedId(marker.id)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <>
                      <circle
                        cx={marker.x}
                        cy={marker.y}
                        r="11"
                        fill="none"
                        stroke={color}
                        strokeOpacity="0.45"
                        strokeWidth="1"
                      />
                      <line
                        x1={marker.x - 16}
                        y1={marker.y}
                        x2={marker.x - 7}
                        y2={marker.y}
                        stroke={color}
                        strokeWidth="1"
                      />
                      <line
                        x1={marker.x + 7}
                        y1={marker.y}
                        x2={marker.x + 16}
                        y2={marker.y}
                        stroke={color}
                        strokeWidth="1"
                      />
                    </>
                  )}
                  <rect
                    x={marker.x - 3}
                    y={marker.y - 3}
                    width="6"
                    height="6"
                    fill={color}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Node Coordinate List */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--obs-text-dim)]">
            ACTIVE NODES ({markers.length})
          </div>
          <div className="divide-y divide-[var(--obs-ink)]/8 border border-[var(--obs-ink)]/10 bg-[var(--obs-bg)]">
            {markers.map((marker) => {
              const isSelected = marker.id === active?.id;
              return (
                <button
                  key={marker.id}
                  type="button"
                  onClick={() => setSelectedId(marker.id)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2.5 text-left font-mono transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[var(--obs-surface-hover)] text-[var(--obs-text)]"
                      : "text-[var(--obs-text-muted)] hover:bg-[var(--obs-ink)]/[0.025] hover:text-[var(--obs-text)]"
                  )}
                >
                  <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.13em]">
                    <span
                      className={cn(
                        "h-1.5 w-1.5",
                        marker.status === "amber"
                          ? "bg-[var(--obs-amber)]"
                          : marker.status === "nominal"
                            ? "bg-[var(--obs-nominal)]"
                            : "bg-[var(--obs-accent)]"
                      )}
                    />
                    {marker.label}
                  </span>
                  <span className="obs-tabular text-[10px] text-[var(--obs-text-dim)]">
                    {marker.coords}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
