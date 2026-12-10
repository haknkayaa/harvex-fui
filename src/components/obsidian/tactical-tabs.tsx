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
  variant?: "segmented" | "rail" | "pill";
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
  const uid = React.useId();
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
          "obs-fui-tabs inline-flex items-center",
          variant === "segmented" &&
            "border border-[var(--obs-ink)]/12 bg-[var(--obs-bg)] p-1 gap-1",
          variant === "pill" && "gap-1 rounded-full border border-[var(--obs-ink)]/12 bg-[var(--obs-surface-elevated)] p-1",
          variant === "rail" &&
            "w-full border-b border-[var(--obs-ink)]/10 gap-0"
        )}
      >
        {items.map((item, idx) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              id={`${uid}-${item.id}`}
              aria-controls={item.content !== undefined ? `${uid}-panel` : undefined}
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              onKeyDown={(event) => {
                const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                if (!step && event.key !== "Home" && event.key !== "End") return;
                event.preventDefault();
                const index = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (idx + step + items.length) % items.length;
                setActive(items[index].id);
                document.getElementById(`${uid}-${items[index].id}`)?.focus();
              }}
              onClick={() => setActive(item.id)}
              className={cn(
                "obs-fui-tab obs-press relative inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] cursor-pointer select-none",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]",
                variant === "pill" && "h-8 rounded-full px-4 transition-colors",
                variant === "pill" && (isActive ? "bg-[var(--obs-text)] text-[var(--obs-bg)]" : "text-[var(--obs-text-muted)] hover:text-[var(--obs-text)]"),
                variant === "segmented" && "h-8 px-3.5",
                variant === "segmented" &&
                  (isActive
                    ? "bg-[var(--obs-surface-hover)] text-[var(--obs-text)] border border-[var(--obs-ink)]/18"
                    : "border border-transparent text-[var(--obs-text-muted)] hover:text-[var(--obs-text)] hover:bg-[var(--obs-ink)]/[0.03]"),
                variant === "rail" && "h-10 px-4 border-b-2 border-transparent -mb-px",
                variant === "rail" &&
                  (isActive
                    ? "text-[var(--obs-text)] bg-[var(--obs-ink)]/[0.02]"
                    : "border-transparent text-[var(--obs-text-muted)] hover:text-[var(--obs-text)]")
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
              <span className="obs-tabular text-[9px] text-[var(--obs-text-dim)]">
                {item.code ?? String(idx + 1).padStart(2, "0")}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {activeItem?.content !== undefined && (
        <div
          key={activeId}
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-${activeId}`}
          role="tabpanel"
          className={cn(
            "obs-fui-panel relative obs-anim-rise mt-3 border border-[var(--obs-ink)]/10 bg-[var(--obs-surface)] p-4 text-sm text-[var(--obs-text)]",
            contentClassName
          )}
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}
