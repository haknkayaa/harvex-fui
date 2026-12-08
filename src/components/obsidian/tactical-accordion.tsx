"use client";

import * as React from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TacticalAccordionItem {
  id: string;
  code?: string;
  title: string;
  content: React.ReactNode;
}

export interface TacticalAccordionProps {
  variant?: "panel" | "separated" | "minimal";
  items: TacticalAccordionItem[];
  defaultOpenId?: string;
  allowMultiple?: boolean;
  className?: string;
}

export function TacticalAccordion({
  variant = "panel",
  items,
  defaultOpenId,
  allowMultiple = false,
  className,
}: TacticalAccordionProps) {
  const uid = React.useId();
  const [openIds, setOpenIds] = React.useState<string[]>(
    defaultOpenId ? [defaultOpenId] : items[0] ? [items[0].id] : []
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (allowMultiple) {
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      }
      return exists ? [] : [id];
    });
  };

  return (
    <div
      data-obs-control="accordion" data-variant={variant}
      className={cn(
        "w-full border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] divide-y divide-[var(--obs-ink)]/10",
        className
      )}
    >
      {items.map((item, index) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `${uid}-obs-acc-${item.id}`;
        return (
          <div key={item.id} className="group">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className={cn(
                "flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--obs-accent)]",
                isOpen
                  ? "bg-[var(--obs-surface-elevated)] text-[var(--obs-text)]"
                  : "text-[var(--obs-text-muted)] hover:bg-[var(--obs-ink)]/[0.025] hover:text-[var(--obs-text)]"
              )}
            >
              <span className="flex items-center gap-3">
                <span className="obs-tabular font-mono text-[10px] tracking-[0.14em] text-[var(--obs-accent)]">
                  {item.code ?? String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.12em]">
                  {item.title}
                </span>
              </span>
              <span className="flex h-5 w-5 items-center justify-center border border-[var(--obs-ink)]/12 text-[var(--obs-text-muted)]">
                {isOpen ? (
                  <Minus key="m" className="obs-anim-fade h-3 w-3 text-[var(--obs-accent)]" />
                ) : (
                  <Plus key="p" className="obs-anim-fade h-3 w-3" />
                )}
              </span>
            </button>

            {/* Always mounted so height can animate; inert while closed. */}
            <div id={panelId} role="region" className="obs-collapse" data-open={isOpen} inert={!isOpen}>
              <div>
                <div className="border-t border-[var(--obs-ink)]/6 bg-[var(--obs-bg)] px-4 py-4 pl-11 text-sm leading-relaxed text-[var(--obs-text-muted)]">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
