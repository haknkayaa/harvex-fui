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
  items: TacticalButtonGroupItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}

export function TacticalButtonGroup({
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
      role="group"
      className={cn(
        "inline-flex items-stretch border border-white/14 bg-[#0B0D11] divide-x divide-white/12",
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
              "relative inline-flex h-9 items-center gap-2 px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-150 cursor-pointer select-none",
              "focus-visible:outline-none focus-visible:z-10 focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]",
              isActive
                ? "bg-[#161B23] text-[#E6E9EE]"
                : "text-[#8E98A6] hover:bg-white/[0.03] hover:text-[#E6E9EE]"
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--obs-accent)]"
              />
            )}
            {item.icon && (
              <span className="text-[var(--obs-accent)]">{item.icon}</span>
            )}
            <span>{item.label}</span>
            {item.code && (
              <span className="obs-tabular text-[9px] text-[#545E6C]">
                {item.code}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
