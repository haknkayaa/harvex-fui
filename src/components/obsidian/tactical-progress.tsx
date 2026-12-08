"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useCountUp } from "./motion";

export type ProgressVariant =
  | "segmented"
  | "chamfer"
  | "scan"
  | "ruler"
  | "boot"
  | "radial";

export type ProgressStatus = "running" | "paused" | "success" | "error";

export interface ProgressBootStep {
  id: string;
  label: string;
  /** Step state; omitted steps are derived from overall progress. */
  state?: "pending" | "active" | "done" | "error";
}

export interface TacticalProgressProps {
  variant?: ProgressVariant;
  /** Current value; ignored when `indeterminate`. */
  value?: number;
  max?: number;
  /** Unknown duration: shows a travelling scan block instead of a fill. */
  indeterminate?: boolean;
  label?: string;
  /** Optional code shown at the right of the label row, e.g. "TX-04". */
  code?: string;
  /** Remaining time estimate, rendered as T-mm:ss. */
  etaSeconds?: number;
  status?: ProgressStatus;
  /** Accessible / visible value text. Defaults to "NN%". */
  getValueText?: (value: number, max: number) => string;
  /** Segment count for `segmented` (default 24) and tick count for `ruler`. */
  segments?: number;
  /** Boot variant: stages listed under the bar. */
  steps?: ProgressBootStep[];
  /** Radial variant diameter in px. */
  size?: number;
  className?: string;
}

const statusColor: Record<ProgressStatus, string> = {
  running: "var(--obs-accent, #8A9DB0)",
  paused: "var(--obs-text-muted)",
  success: "var(--obs-nominal)",
  error: "var(--obs-crimson)",
};

const statusText: Record<ProgressStatus, string> = {
  running: "RUNNING",
  paused: "PAUSED",
  success: "COMPLETE",
  error: "FAULT",
};

function formatEta(s: number) {
  const m = Math.floor(s / 60);
  const r = Math.max(0, Math.round(s % 60));
  return `T-${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function TacticalProgress({
  variant = "chamfer",
  value = 0,
  max = 100,
  indeterminate = false,
  label,
  code,
  etaSeconds,
  status = "running",
  getValueText,
  segments,
  steps,
  size = 120,
  className,
}: TacticalProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, Number.isFinite(value) ? value : 0));
  const animated = useCountUp(clamped, 320);
  const pct = (animated / safeMax) * 100;
  const valueText = getValueText
    ? getValueText(clamped, safeMax)
    : `${Math.round((clamped / safeMax) * 100)}%`;
  const color = statusColor[status];
  const isIndeterminate = indeterminate && status === "running";

  const aria = {
    role: "progressbar" as const,
    "aria-label": label ?? "Progress",
    "aria-valuemin": 0,
    "aria-valuemax": safeMax,
    ...(isIndeterminate
      ? { "aria-busy": true }
      : { "aria-valuenow": Math.round(clamped), "aria-valuetext": valueText }),
  };

  const header =
    label || code || etaSeconds !== undefined ? (
      <div className="flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="flex items-center gap-2 text-[var(--obs-text)]">
          <span
            className={cn("h-1.5 w-1.5", status === "running" && "animate-obs-pulse")}
            style={{ backgroundColor: color }}
          />
          {label}
        </span>
        <span className="flex items-center gap-3 obs-tabular">
          {etaSeconds !== undefined && status === "running" && (
            <span className="text-[var(--obs-text-dim)]">{formatEta(etaSeconds)}</span>
          )}
          {code && <span className="text-[var(--obs-text-dim)]">{code}</span>}
          <span className={status === "error" ? "text-[var(--obs-crimson)]" : "text-[var(--obs-text)]"}>
            {status === "running" ? (isIndeterminate ? "···" : valueText) : statusText[status]}
          </span>
        </span>
      </div>
    ) : null;

  /* ---------------------------------------------------------------- radial */
  if (variant === "radial") {
    const r = 44;
    const c = 2 * Math.PI * r;
    return (
      <div className={cn("inline-flex flex-col items-center gap-2", className)} {...aria}>
        <svg width={size} height={size} viewBox="0 0 110 110" className="overflow-visible">
          {Array.from({ length: 48 }).map((_, i) => {
            const a = (i / 48) * Math.PI * 2 - Math.PI / 2;
            const major = i % 6 === 0;
            return (
              <line
                key={i}
                x1={55 + Math.cos(a) * (major ? 49 : 51)}
                y1={55 + Math.sin(a) * (major ? 49 : 51)}
                x2={55 + Math.cos(a) * 54}
                y2={55 + Math.sin(a) * 54}
                stroke={major ? "rgb(var(--obs-ink-rgb) / 0.32)" : "rgb(var(--obs-ink-rgb) / 0.12)"}
                strokeWidth={1}
              />
            );
          })}
          <circle cx={55} cy={55} r={r} fill="none" stroke="rgb(var(--obs-ink-rgb) / 0.08)" strokeWidth={4} />
          {isIndeterminate ? (
            <circle
              cx={55}
              cy={55}
              r={r}
              fill="none"
              stroke={color}
              strokeWidth={4}
              strokeDasharray={`${c * 0.18} ${c}`}
              className="animate-obs-spin"
              style={{ transformOrigin: "55px 55px", animationDuration: "1.4s" }}
            />
          ) : (
            <circle
              cx={55}
              cy={55}
              r={r}
              fill="none"
              stroke={color}
              strokeWidth={4}
              strokeDasharray={c}
              strokeDashoffset={c * (1 - pct / 100)}
              transform="rotate(-90 55 55)"
            />
          )}
          <text x={55} y={55} dy="0.35em" textAnchor="middle" className="fill-[var(--obs-text)] font-mono text-[18px] obs-tabular">
            {isIndeterminate ? "--" : Math.round(pct)}
            {!isIndeterminate && <tspan className="fill-[var(--obs-text-muted)] text-[9px]">%</tspan>}
          </text>
        </svg>
        {label && (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--obs-text-muted)]">{label}</span>
        )}
      </div>
    );
  }

  /* -------------------------------------------------------------- segmented */
  if (variant === "segmented") {
    const n = segments ?? 24;
    const lit = Math.round((pct / 100) * n);
    return (
      <div className={cn("w-full space-y-2", className)} {...aria}>
        {header}
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {Array.from({ length: n }).map((_, i) => {
            const on = isIndeterminate ? false : i < lit;
            const head = !isIndeterminate && i === lit - 1 && status === "running";
            return (
              <span
                key={i}
                className={cn("h-3 transition-colors duration-150", isIndeterminate && "obs-anim-blink")}
                style={{
                  backgroundColor: on ? color : "rgb(var(--obs-ink-rgb) / 0.05)",
                  opacity: head ? 0.7 : 1,
                  ...(isIndeterminate
                    ? {
                        backgroundColor: color,
                        animationDelay: `${(i % 6) * 120}ms`,
                        animationDuration: "720ms",
                        opacity: 0.4,
                      }
                    : {}),
                }}
              />
            );
          })}
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ ruler */
  if (variant === "ruler") {
    const ticks = segments ?? 40;
    return (
      <div className={cn("w-full space-y-1.5", className)} {...aria}>
        {header}
        <div className="relative h-7">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[var(--obs-ink)]/[0.06]" />
          <div
            className="absolute left-0 top-0 h-[3px] transition-[width] duration-200"
            style={{ width: isIndeterminate ? "0%" : `${pct}%`, backgroundColor: color }}
          />
          {isIndeterminate && (
            <div className="absolute inset-x-0 top-0 h-[3px] overflow-hidden">
              <div className="h-full w-1/5" style={{ backgroundColor: color, animation: "obs-indeterminate 1.3s linear infinite" }} />
            </div>
          )}
          {!isIndeterminate && (
            <div
              className="absolute top-0 h-5 w-px transition-[left] duration-200"
              style={{ left: `${pct}%`, backgroundColor: "var(--obs-text)" }}
            />
          )}
          <div className="absolute inset-x-0 top-[6px] flex justify-between">
            {Array.from({ length: ticks + 1 }).map((_, i) => (
              <span
                key={i}
                className="w-px"
                style={{
                  height: i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4,
                  backgroundColor:
                    !isIndeterminate && (i / ticks) * 100 <= pct ? "rgb(var(--obs-ink-rgb) / 0.5)" : "rgb(var(--obs-ink-rgb) / 0.16)",
                }}
              />
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex justify-between font-mono text-[8px] text-[var(--obs-text-dim)] obs-tabular">
            <span>0</span>
            <span>50</span>
            <span>100</span>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------- boot */
  if (variant === "boot") {
    const list = steps ?? [];
    const derived = list.map((s, i) => {
      if (s.state) return s.state;
      const start = (i / list.length) * 100;
      const end = ((i + 1) / list.length) * 100;
      if (status === "error" && pct >= start && pct < end) return "error";
      return pct >= end ? "done" : pct >= start ? "active" : "pending";
    });
    return (
      <div className={cn("w-full space-y-3 border border-[var(--obs-ink)]/12 bg-[var(--obs-bg)] p-4 font-mono", className)} {...aria}>
        {header}
        <div className="relative h-[3px] overflow-hidden bg-[var(--obs-ink)]/[0.06]">
          {isIndeterminate ? (
            <div className="h-full w-1/5" style={{ backgroundColor: color, animation: "obs-indeterminate 1.3s linear infinite" }} />
          ) : (
            <div className="h-full transition-[width] duration-200" style={{ width: `${pct}%`, backgroundColor: color }} />
          )}
        </div>
        <ol className="space-y-1 text-[10px] uppercase tracking-[0.12em]">
          {list.map((s, i) => {
            const st = derived[i];
            return (
              <li
                key={s.id}
                className={cn(
                  "grid grid-cols-[52px_1fr_auto] items-baseline gap-3",
                  st !== "pending" && "obs-anim-rise"
                )}
              >
                <span className="obs-tabular text-[var(--obs-text-dim)]">[{String(i + 1).padStart(2, "0")}]</span>
                <span className={st === "pending" ? "text-[var(--obs-text-dim)]" : "text-[var(--obs-text)]"}>
                  {s.label}
                  {st === "active" && <span className="obs-anim-blink ml-1 inline-block">_</span>}
                </span>
                <span
                  className={cn(
                    st === "done" && "text-[var(--obs-nominal)]",
                    st === "active" && "text-[var(--obs-accent)]",
                    st === "error" && "text-[var(--obs-crimson)]",
                    st === "pending" && "text-[var(--obs-text-dim)]"
                  )}
                >
                  {st === "done" ? "OK" : st === "active" ? "··" : st === "error" ? "ERR" : "--"}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  /* ----------------------------------------------------- scan + chamfer */
  const isScan = variant === "scan";
  return (
    <div className={cn("w-full space-y-2", className)} {...aria}>
      {header}
      <div
        className={cn("relative h-2.5 overflow-hidden bg-[var(--obs-ink)]/[0.06]", !isScan && "obs-chamfer-sm h-3")}
      >
        {isIndeterminate || isScan ? (
          isIndeterminate ? (
            <div className="absolute inset-y-0 left-0 w-1/4" style={{ animation: "obs-indeterminate 1.3s linear infinite" }}>
              <div
                className="h-full w-full"
                style={{ background: `linear-gradient(90deg, transparent, ${color} 70%, var(--obs-text))` }}
              />
            </div>
          ) : (
            <div className="absolute inset-y-0 left-0 transition-[width] duration-200" style={{ width: `${pct}%` }}>
              <div className="h-full w-full" style={{ background: `linear-gradient(90deg, rgb(var(--obs-accent-rgb, 138 157 176) / 0.15), ${color})` }} />
              <div className="absolute inset-y-0 right-0 w-px bg-[var(--obs-text)]" />
            </div>
          )
        ) : (
          <div
            className="absolute inset-y-0 left-0 transition-[width] duration-200"
            style={{
              width: `${pct}%`,
              backgroundColor: color,
              backgroundImage:
                status === "running"
                  ? "repeating-linear-gradient(135deg, color-mix(in srgb, var(--obs-bg) 28%, transparent) 0 4px, transparent 4px 8px)"
                  : undefined,
              backgroundSize: "16px 100%",
              animation: status === "running" ? "obs-hatch-march 0.8s linear infinite" : undefined,
            }}
          />
        )}
      </div>
    </div>
  );
}
