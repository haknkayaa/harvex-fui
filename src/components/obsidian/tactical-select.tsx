"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { FloatingSurface, useFloatingSurface } from "./floating-surface";

export interface TacticalSelectOption { value: string; label: string; code?: string; disabled?: boolean; }
export interface TacticalSelectProps {
  variant?: "outline" | "filled" | "compact";
  options: TacticalSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}
export function TacticalSelect({ options, value, defaultValue, onValueChange, label, placeholder = "SELECT DIRECTIVE", name, disabled = false, variant = "outline", className }: TacticalSelectProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? options.find((option) => !option.disabled)?.value ?? "");
  const selected = value ?? internal;
  const option = options.find((item) => item.value === selected);
  const surface = useFloatingSurface();
  const choose = (next: string) => { if (value === undefined) setInternal(next); onValueChange?.(next); surface.setOpen(false); };
  return <div data-obs-control="select" data-variant={variant} className={cn("relative w-full space-y-1.5", className)}>
    {label && <label htmlFor={`${surface.id}-trigger`} className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--obs-text-muted)]">{label}</label>}
    {name && <input type="hidden" name={name} value={selected} disabled={disabled} />}
    <button ref={surface.anchorRef} id={`${surface.id}-trigger`} type="button" disabled={disabled} aria-label={label ?? placeholder} aria-haspopup="listbox" aria-expanded={surface.open} aria-controls={surface.open ? surface.id : undefined} onClick={() => surface.setOpen(!surface.open)} onKeyDown={(event) => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); surface.setOpen(true); } }} className={cn("flex h-10 w-full items-center justify-between border bg-[var(--obs-bg)] px-3.5 font-mono text-xs uppercase tracking-[0.12em] text-[var(--obs-text)] transition-colors disabled:cursor-not-allowed disabled:opacity-45", surface.open ? "border-[var(--obs-accent)] bg-[var(--obs-surface-elevated)]" : "border-[var(--obs-ink)]/14 hover:border-[var(--obs-ink)]/28")}>
      <span className="flex min-w-0 items-center gap-2.5 truncate">{option?.code && <span className="text-[10px] text-[var(--obs-accent)]">{option.code}</span>}<span>{option?.label ?? placeholder}</span></span><ChevronDown size={14} className={cn("shrink-0 transition-transform", surface.open && "rotate-180")} />
    </button>
    {surface.open && surface.ready && <FloatingSurface ref={surface.panelRef} id={surface.id} role="listbox" aria-label={label ?? placeholder} style={{ ...surface.position, width: surface.anchorRef.current?.getBoundingClientRect().width }} className="border border-[var(--obs-ink)]/18 bg-[var(--obs-surface)] py-1 shadow-xl" onKeyDown={(event) => {
      const items = Array.from(surface.panelRef.current?.querySelectorAll<HTMLButtonElement>("[role='option']:not(:disabled)") ?? []);
      const current = items.indexOf(document.activeElement as HTMLButtonElement);
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; items[next]?.focus(); }
      else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) { items.find((item) => item.dataset.label?.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()))?.focus(); }
    }}>{options.map((item) => <button key={item.value} role="option" type="button" data-label={item.label} data-autofocus={selected === item.value ? "true" : undefined} aria-selected={selected === item.value} disabled={item.disabled} onClick={() => choose(item.value)} className={cn("flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left font-mono text-[11px] uppercase tracking-wider outline-none hover:bg-[var(--obs-accent)]/10 focus-visible:bg-[var(--obs-accent)]/15 disabled:opacity-35", selected === item.value ? "text-[var(--obs-text)]" : "text-[var(--obs-text-muted)]")}><span className="flex items-center gap-2">{item.code && <span className="text-[var(--obs-text-dim)]">{item.code}</span>}{item.label}</span>{selected === item.value && <Check size={13} className="text-[var(--obs-accent)]" />}</button>)}</FloatingSurface>}
  </div>;
}
