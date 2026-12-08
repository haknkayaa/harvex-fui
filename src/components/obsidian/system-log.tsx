"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type LogLevel = "INFO" | "SYNC" | "WARN" | "ALERT";

export interface SystemLogEntry {
  id: string;
  timestamp: string;
  module: string;
  level: LogLevel;
  message: string;
}

export interface SystemLogProps {
  entries: SystemLogEntry[];
  title?: string;
  filterable?: boolean;
  className?: string;
}

const levelStyle: Record<LogLevel, string> = {
  INFO: "text-[var(--obs-text-muted)]",
  SYNC: "text-[var(--obs-accent)]",
  WARN: "text-[var(--obs-amber)]",
  ALERT: "text-[var(--obs-crimson)]",
};

export function SystemLog({
  entries,
  title = "DIAGNOSTIC STREAM // SYS.LOG",
  filterable = true,
  className,
}: SystemLogProps) {
  const [filter, setFilter] = React.useState<LogLevel | "ALL">("ALL");

  const visible =
    filter === "ALL" ? entries : entries.filter((e) => e.level === filter);

  return (
    <div
      className={cn(
        // The panel opens once; streamed rows never animate in.
        "obs-anim-frame w-full border border-[var(--obs-ink)]/12 bg-[var(--obs-bg)] font-mono",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--obs-ink)]/10 bg-[var(--obs-surface-elevated)] px-4 py-2">
        <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[var(--obs-text-muted)]">
          <span className="h-1.5 w-1.5 bg-[var(--obs-nominal)] animate-obs-pulse" />
          {title}
        </span>

        {filterable && (
          <div className="flex items-center gap-1">
            {(["ALL", "INFO", "SYNC", "WARN", "ALERT"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setFilter(lvl)}
                className={cn(
                  "obs-press px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] border cursor-pointer",
                  filter === lvl
                    ? "border-[rgb(var(--obs-accent-rgb)/0.65)] bg-[var(--obs-surface-hover)] text-[var(--obs-text)]"
                    : "border-transparent text-[var(--obs-text-dim)] hover:text-[var(--obs-text-muted)]"
                )}
              >
                {lvl}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="max-h-64 overflow-y-auto divide-y divide-[var(--obs-ink)]/[0.05] text-[11px]">
        {visible.map((entry) => (
          <div
            key={entry.id}
            className="grid grid-cols-[78px_68px_52px_1fr] items-baseline gap-3 px-4 py-2 hover:bg-[var(--obs-ink)]/[0.02]"
          >
            <span className="obs-tabular text-[10px] text-[var(--obs-text-dim)]">
              {entry.timestamp}
            </span>
            <span className="truncate text-[10px] uppercase tracking-[0.1em] text-[var(--obs-accent)]">
              {entry.module}
            </span>
            <span className={cn("text-[10px] tracking-[0.12em]", levelStyle[entry.level])}>
              {entry.level}
            </span>
            <span className="text-[var(--obs-text)]">{entry.message}</span>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="px-4 py-6 text-center text-[10px] uppercase tracking-[0.16em] text-[var(--obs-text-dim)]">
            NO TELEMETRY EVENTS MATCH FILTER
          </div>
        )}
      </div>
    </div>
  );
}
