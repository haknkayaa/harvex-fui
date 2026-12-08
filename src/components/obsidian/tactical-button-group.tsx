"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalButtonGroupItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  code?: string;
}

export interface TacticalButtonGroupProps {
  variant?: "segmented" | "toolbar" | "pills";
  items: TacticalButtonGroupItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}

export function TacticalButtonGroup({
  variant = "segmented",
  items,
  value,
  defaultValue,
  onValueChange,
  className,
}: TacticalButtonGroupProps) {
  const [internal, setInternal] = React.useState(
    defaultValue ?? items[0]?.id ?? ""
  );
  const active = value ?? internal;

  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  };

  return (
    <div
      data-obs-control="button-group" data-variant={variant}
      role="group"
      className={cn(
        "inline-flex items-stretch border border-[var(--obs-ink)]/14 bg-[var(--obs-surface)] divide-x divide-[var(--obs-ink)]/12",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => select(item.id)}
            className={cn(
              "obs-press relative inline-flex h-9 items-center gap-2 px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] cursor-pointer select-none",
              "focus-visible:outline-none focus-visible:z-10 focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]",
              isActive
                ? "bg-[var(--obs-surface-elevated)] text-[var(--obs-text)]"
                : "text-[var(--obs-text-muted)] hover:bg-[var(--obs-ink)]/[0.03] hover:text-[var(--obs-text)]"
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="obs-anim-grow-c absolute inset-x-0 bottom-0 h-[2px] bg-[var(--obs-accent)]"
              />
            )}
            {item.icon && (
              <span className="text-[var(--obs-accent)]">{item.icon}</span>
            )}
            <span>{item.label}</span>
            {item.code && (
              <span className="obs-tabular text-[9px] text-[var(--obs-text-dim)]">
                {item.code}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
