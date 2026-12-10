"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TacticalSearchItem { id: string; label: string; description?: string; keywords?: string[]; }
export interface TacticalSearchLayer { id: string; label: string; items?: TacticalSearchItem[]; search?: (query: string, signal: AbortSignal) => Promise<TacticalSearchItem[]>; }
export interface TacticalSearchProps {
  layers: TacticalSearchLayer[];
  label?: string;
  placeholder?: string;
  variant?: "inline" | "command" | "compact";
  onAction?: (item: TacticalSearchItem, layer: TacticalSearchLayer) => void;
  className?: string;
  debounceMs?: number;
}
const normalize = (text: string) => text.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function TacticalSearch({ layers, label = "Search", placeholder = "Search files, people, actions…", variant = "inline", onAction, className, debounceMs = 180 }: TacticalSearchProps) {
  const [query, setQuery] = React.useState("");
  const [layerId, setLayerId] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [remote, setRemote] = React.useState<Record<string, TacticalSearchItem[]>>({});
  const [loading, setLoading] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    const controller = new AbortController();
    const sources = layers.filter((layer) => layer.search && (!layerId || layer.id === layerId));
    setRemote({}); setFailed(false); setLoading(Boolean(sources.length && query.trim()));
    if (!query.trim() || !sources.length) return () => controller.abort();
    const timer = setTimeout(() => {
      Promise.all(sources.map(async (layer) => {
        try { const results = await layer.search!(query, controller.signal); if (!controller.signal.aborted) setRemote((previous) => ({ ...previous, [layer.id]: results })); }
        catch { if (!controller.signal.aborted) setFailed(true); }
      })).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, debounceMs);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, layerId, layers, debounceMs]);
  const results = layers.filter((layer) => !layerId || layer.id === layerId).flatMap((layer) => (layer.search ? remote[layer.id] ?? [] : (layer.items ?? []).filter((item) => normalize([item.label, item.description, ...(item.keywords ?? [])].join(" ")).includes(normalize(query)))).map((item) => ({ item, layer }))).slice(0, 24);
  const expanded = open && (Boolean(query.trim()) || variant === "command");
  const activeIndex = Math.min(active, Math.max(0, results.length - 1));
  const choose = (index: number) => { const result = results[index]; if (result) { onAction?.(result.item, result.layer); setQuery(result.item.label); setOpen(false); input.current?.focus(); } };
  return <div ref={root} className={cn("relative w-full text-[var(--obs-text)]", className)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
    <label htmlFor={id} className="mb-2 block font-mono text-[10px] uppercase tracking-wider text-[var(--obs-text-muted)]">{label}</label>
    <div className={cn("obs-fui-field flex items-center gap-2 border border-[var(--obs-ink)]/20 bg-[var(--obs-bg)] px-3 focus-within:border-[var(--obs-accent)]", variant === "command" && "bg-[var(--obs-surface-elevated)]", variant === "compact" ? "h-9 rounded-md" : "h-11")}><Search size={15} className="shrink-0 text-[var(--obs-text-dim)]" /><input ref={input} id={id} role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={expanded ? `${id}-results` : undefined} aria-activedescendant={expanded && results.length ? `${id}-result-${activeIndex}` : undefined} autoComplete="off" value={query} placeholder={placeholder} onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setActive(0); setOpen(true); }} onKeyDown={(event) => {
      if (event.key === "Escape") { setOpen(false); event.stopPropagation(); }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true); setActive((n) => results.length ? (n + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length : 0); }
      if (event.key === "Enter" && expanded && results.length) { event.preventDefault(); choose(activeIndex); }
      if (event.key === "Backspace" && !query) setLayerId("");
    }} className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[var(--obs-text-dim)]" />{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); setActive(0); setOpen(true); input.current?.focus(); }}><X size={14} /></button>}</div>
    {variant !== "compact" && <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Search categories">{[{ id: "", label: "All" }, ...layers].map((layer) => <button key={layer.id} type="button" aria-pressed={layer.id === layerId} onClick={() => { setLayerId(layer.id); setActive(0); input.current?.focus(); }} className={cn("border px-2 py-1 font-mono text-[9px] tracking-wider", layer.id === layerId ? "border-[var(--obs-accent)]/40 bg-[var(--obs-accent)]/10" : "border-[var(--obs-ink)]/10 text-[var(--obs-text-muted)]")}>{layer.label}</button>)}</div>}
    {expanded && <div className={cn("obs-anim-drop z-40 mt-2 max-h-72 overflow-auto border border-[var(--obs-ink)]/20 bg-[var(--obs-surface)] p-1 shadow-lg", variant === "command" ? "relative" : "absolute inset-x-0")}><div role="listbox" aria-label={`${label} results`} id={`${id}-results`}>{results.map(({ item, layer }, index) => <div key={`${layer.id}-${item.id}`} id={`${id}-result-${index}`} role="option" aria-selected={index === activeIndex} onPointerMove={() => setActive(index)} onPointerDown={(event) => event.preventDefault()} onClick={() => choose(index)} className={cn("cursor-pointer px-3 py-2.5 text-xs", index === activeIndex && "bg-[var(--obs-accent)]/12")}><span className="flex items-center justify-between gap-3"><span>{item.label}</span><span className="font-mono text-[9px] text-[var(--obs-text-dim)]">{layer.label}</span></span>{item.description && <span className="mt-1 block text-[10px] text-[var(--obs-text-muted)]">{item.description}</span>}</div>)}</div><div role="status" aria-live="polite" className="px-3 py-2 text-[10px] text-[var(--obs-text-muted)]">{loading ? "Searching…" : failed ? "Some sources could not be loaded." : results.length ? `${results.length} results` : "No results found."}</div></div>}
  </div>;
}
