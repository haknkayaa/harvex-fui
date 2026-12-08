"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalTabItem {
  id: string;
  label: string;
  code?: string;
  content?: React.ReactNode;
}

export interface TacticalTabsProps {
  items: TacticalTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  variant?: "segmented" | "rail";
  className?: string;
  contentClassName?: string;
}

export function TacticalTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = "segmented",
  className,
  contentClassName,
}: TacticalTabsProps) {
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? items[0]?.id ?? ""
  );
  const activeId = value ?? internalValue;

  const setActive = (id: string) => {
    if (value === undefined) {
      setInternalValue(id);
    }
    onValueChange?.(id);
  };

  const activeItem = items.find((item) => item.id === activeId);

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        className={cn(
          "inline-flex items-center",
          variant === "segmented" &&
            "border border-white/12 bg-[#090B0E] p-1 gap-1",
          variant === "rail" &&
            "w-full border-b border-white/10 gap-0"
        )}
      >
        {items.map((item, idx) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => setActive(item.id)}
              className={cn(
                "obs-press relative inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] cursor-pointer select-none",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]",
                variant === "segmented" && "h-8 px-3.5",
                variant === "segmented" &&
                  (isActive
                    ? "bg-[#151A22] text-[#E6E9EE] border border-white/18"
                    : "border border-transparent text-[#8E98A6] hover:text-[#E6E9EE] hover:bg-white/[0.03]"),
                variant === "rail" && "h-10 px-4 border-b-2 border-transparent -mb-px",
                variant === "rail" &&
                  (isActive
                    ? "text-[#E6E9EE] bg-white/[0.02]"
                    : "border-transparent text-[#8E98A6] hover:text-[#E6E9EE]")
              )}
            >
              {/* Top precision steel bar for active segmented tab */}
              {variant === "segmented" && isActive && (
                <span
                  aria-hidden="true"
                  className="obs-anim-grow-c absolute top-0 left-2 right-2 h-[1.5px] bg-[var(--obs-accent)]"
                />
              )}
              {/* Rail indicator draws out from the centre when a tab is selected */}
              {variant === "rail" && isActive && (
                <span
                  aria-hidden="true"
                  className="obs-anim-grow-c absolute inset-x-0 -bottom-0.5 h-0.5 bg-[var(--obs-accent)]"
                />
              )}
              <span className="obs-tabular text-[9px] text-[#545E6C]">
                {item.code ?? String(idx + 1).padStart(2, "0")}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {activeItem?.content !== undefined && (
        <div
          role="tabpanel"
          className={cn(
            "mt-3 border border-white/10 bg-[#0B0D11] p-4 text-sm text-[#CFD5DE]",
            contentClassName
          )}
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}
