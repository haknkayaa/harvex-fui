"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

type Part = "year" | "month" | "day" | "hour" | "minute";
type Parts = Record<Part, number>;
const pad = (value: number) => String(value).padStart(2, "0");
const days = (year: number, month: number) => new Date(year, month, 0).getDate();
function parse(value: string, mode: string): Parts {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(value);
  const time = /^(\d{2}):(\d{2})$/.exec(value);
  return { year: Number(match?.[1] ?? 2026), month: Number(match?.[2] ?? 1), day: Number(match?.[3] ?? 1), hour: Number(mode === "time" ? time?.[1] ?? 9 : match?.[4] ?? 9), minute: Number(mode === "time" ? time?.[2] ?? 0 : match?.[5] ?? 0) };
}
function serialize(parts: Parts, mode: string) {
  const date = `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`, time = `${pad(parts.hour)}:${pad(parts.minute)}`;
  return mode === "time" ? time : mode === "date" ? date : `${date}T${time}`;
}
function ReelInput({ part, value, lo, hi, increment, label, disabled, compact, update }: { part: Part; value: number; lo: number; hi: number; increment: number; label: string; disabled: boolean; compact: boolean; update: (part: Part, value: number) => void }) {
  const format = (n: number) => part === "year" ? String(n) : pad(n);
  const [draft, setDraft] = React.useState(format(value));
  React.useEffect(() => setDraft(part === "year" ? String(value) : pad(value)), [value, part]);
  const commit = () => { if (draft.trim()) update(part, Number(draft)); setDraft(format(value)); };
  return <input type="text" inputMode="numeric" role="spinbutton" aria-label={label} aria-valuenow={value} aria-valuemin={lo} aria-valuemax={hi} disabled={disabled} value={draft} onFocus={(event) => event.currentTarget.select()} onChange={(event) => { if (/^\d{0,4}$/.test(event.target.value)) setDraft(event.target.value); }} onBlur={commit} onKeyDown={(event) => {
    if (event.key === "Enter") { event.preventDefault(); commit(); }
    if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) { event.preventDefault(); update(part, event.key === "Home" ? lo : event.key === "End" ? hi : value + (event.key === "ArrowUp" ? increment : -increment)); }
  }} className={cn("w-full border-y border-[var(--obs-accent)]/30 bg-[var(--obs-accent)]/8 py-2 text-center font-mono text-sm tabular-nums text-[var(--obs-text)] outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]", compact && "mt-2 border-0 bg-transparent")} />;
}

export interface TacticalDateReelProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  mode?: "date" | "time" | "datetime";
  variant?: "reel" | "compact" | "instrument";
  label?: string;
  name?: string;
  min?: string;
  max?: string;
  minuteStep?: number;
  locale?: string;
  disabled?: boolean;
  className?: string;
}
export function TacticalDateReel({ value, defaultValue = "2026-01-01T09:00", onValueChange, mode = "datetime", variant = "reel", label = "Schedule", name, min, max, minuteStep = 5, locale = "en", disabled = false, className }: TacticalDateReelProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value ?? internal;
  const parts = parse(current, mode);
  const root = React.useRef<HTMLDivElement>(null);
  const step = Math.max(1, Math.min(60, Math.trunc(minuteStep) || 1));
  const limits = (part: Part): [number, number] => part === "year" ? [1900, 2100] : part === "month" ? [1, 12] : part === "day" ? [1, days(parts.year, parts.month)] : part === "hour" ? [0, 23] : [0, Math.floor(59 / step) * step];
  const update = (part: Part, next: number) => {
    if (disabled || !Number.isFinite(next)) return;
    const [lo, hi] = limits(part);
    const nextParts = { ...parts, [part]: Math.max(lo, Math.min(hi, Math.trunc(next))) };
    nextParts.day = Math.min(nextParts.day, days(nextParts.year, nextParts.month));
    let result = serialize(nextParts, mode);
    if (min && result < min) result = min;
    if (max && result > max) result = max;
    if (result === current) return;
    if (value === undefined) setInternal(result);
    onValueChange?.(result);
  };
  const updateRef = React.useRef(update); updateRef.current = update;
  const partsRef = React.useRef(parts); partsRef.current = parts;
  React.useEffect(() => {
    const element = root.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      if (!element.contains(document.activeElement)) return;
      const target = (event.target as HTMLElement).closest<HTMLElement>("[data-reel-part]");
      const part = target?.dataset.reelPart as Part | undefined;
      if (!part || !event.deltaY) return;
      event.preventDefault();
      updateRef.current(part, partsRef.current[part] + Math.sign(event.deltaY) * (part === "minute" ? step : 1));
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [step]);
  const order: Part[] = mode === "time" ? ["hour", "minute"] : mode === "date" ? ["day", "month", "year"] : ["day", "month", "year", "hour", "minute"];
  const labels = locale.startsWith("tr") ? { day: "Gün", month: "Ay", year: "Yıl", hour: "Saat", minute: "Dakika" } : { day: "Day", month: "Month", year: "Year", hour: "Hour", minute: "Minute" };
  return <div ref={root} role="group" aria-label={label} className={cn("w-full space-y-3", disabled && "opacity-45", className)}><div className="font-mono text-[10px] uppercase tracking-wider text-[var(--obs-text-muted)]">{label}</div><input type="hidden" name={name} value={serialize(parts, mode)} disabled={disabled} />
    <div className={cn("flex items-center gap-1.5 border border-[var(--obs-ink)]/15 bg-[var(--obs-surface)] p-2", variant === "instrument" && "border-[var(--obs-accent)]/40 bg-[var(--obs-surface-elevated)]", variant === "compact" && "rounded-md")}>
      {order.map((part) => { const [lo, hi] = limits(part), increment = part === "minute" ? step : 1; return <div key={part} data-reel-part={part} className={cn("min-w-0 flex-1 text-center", part === "year" && "grow-[1.5]")}>
        <span className="block text-[9px] text-[var(--obs-text-dim)]">{labels[part]}</span>
        {variant !== "compact" && <button type="button" disabled={disabled || parts[part] <= lo} aria-label={`Previous ${part}`} className="mx-auto mt-1 flex h-7 w-full items-center justify-center text-[var(--obs-text-dim)] hover:text-[var(--obs-accent)] disabled:opacity-25" onClick={() => update(part, parts[part] - increment)}><ChevronUp size={13} /></button>}
        <ReelInput part={part} value={parts[part]} lo={lo} hi={hi} increment={increment} label={labels[part]} disabled={disabled} compact={variant === "compact"} update={update} />
        {variant !== "compact" && <button type="button" disabled={disabled || parts[part] >= hi} aria-label={`Next ${part}`} className="mx-auto flex h-7 w-full items-center justify-center text-[var(--obs-text-dim)] hover:text-[var(--obs-accent)] disabled:opacity-25" onClick={() => update(part, parts[part] + increment)}><ChevronDown size={13} /></button>}
      </div>; })}
    </div>
  </div>;
}
