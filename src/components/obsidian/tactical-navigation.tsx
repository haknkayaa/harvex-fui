"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface NavigationItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  badge?: string;
  disabled?: boolean;
}

export interface TacticalNavigationProps {
  items: NavigationItem[];
  orientation?: "horizontal" | "vertical";
  variant?: "line" | "filled" | "rail";
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  className?: string;
}

/** A navigation landmark. Links navigate; button items select a controlled or local view. */
export function TacticalNavigation({ items, orientation = "horizontal", variant = "filled", value, defaultValue, onValueChange, label = "Navigation", className }: TacticalNavigationProps) {
  const [local, setLocal] = React.useState(defaultValue ?? items.find(item => !item.disabled)?.id);
  const selected = value ?? local;
  const select = (id: string) => { if (value === undefined) setLocal(id); onValueChange?.(id); };
  return <nav aria-label={label} data-harvex-navigation={orientation} data-variant={variant} className={cn("flex gap-1 border border-[var(--obs-border)] bg-[var(--obs-surface)] p-1.5", orientation === "vertical" ? "flex-col" : "flex-row flex-wrap items-center", className)} style={{borderRadius:"var(--hx-radius, 4px)"}}>
    {items.map((item, i) => {
      const active = selected === item.id;
      const shared = cn("relative flex min-w-0 items-center gap-2 overflow-hidden px-3 py-2.5 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--obs-accent)]",
        active ? "text-[var(--obs-text)]" : "text-[var(--obs-text-muted)] hover:bg-[var(--obs-surface-hover)] hover:text-[var(--obs-text)]",
        active && variant === "filled" && "bg-[var(--obs-steel-soft)]",
        orientation === "vertical" && "w-full", item.disabled && "cursor-not-allowed opacity-45");
      const content = <>{active && <span aria-hidden className={cn("absolute bg-[var(--obs-accent)] transition-all", orientation === "vertical" ? "inset-y-1 left-0 w-0.5" : "inset-x-2 bottom-0 h-0.5")}/>}
        {variant === "rail" && <span aria-hidden className="font-mono text-[9px] text-[var(--obs-accent)]">{String(i+1).padStart(2,"0")}</span>}
        {item.icon && <span aria-hidden className="shrink-0 text-[var(--obs-accent)]">{item.icon}</span>}<span className="min-w-0 break-words">{item.label}</span>
        {item.badge && <span className="ml-auto shrink-0 font-mono text-[9px] text-[var(--obs-text-muted)]">{item.badge}</span>}</>;
      return item.href && !item.disabled ? <a key={item.id} href={item.href} aria-current={active?"page":undefined} className={shared} onClick={()=>select(item.id)}>{content}</a> : <button key={item.id} type="button" disabled={item.disabled} aria-pressed={active} onClick={()=>select(item.id)} className={shared}>{content}</button>;
    })}
  </nav>;
}
