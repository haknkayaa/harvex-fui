"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  onLabel?: string;
  offLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function TacticalSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  description,
  onLabel = "ENGAGED",
  offLabel = "STANDBY",
  disabled = false,
  className,
}: TacticalSwitchProps) {
  const [internal, setInternal] = React.useState(defaultChecked);
  const isChecked = checked ?? internal;

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (checked === undefined) setInternal(next);
    onCheckedChange?.(next);
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4",
        disabled && "opacity-45",
        className
      )}
    >
      {(label || description) && (
        <div className="space-y-0.5">
          {label && (
            <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#E6E9EE]">
              {label}
            </div>
          )}
          {description && (
            <div className="text-xs text-[#8E98A6]">{description}</div>
          )}
        </div>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        disabled={disabled}
        onClick={toggle}
        className="group inline-flex items-center gap-2.5 cursor-pointer select-none focus-visible:outline-none"
      >
        <span
          key={isChecked ? "on" : "off"}
          className={cn(
            "obs-anim-fade font-mono text-[10px] uppercase tracking-[0.14em] w-16 text-right",
            isChecked ? "text-[var(--obs-accent)]" : "text-[#545E6C]"
          )}
        >
          {isChecked ? onLabel : offLabel}
        </span>

        <span
          className={cn(
            "relative flex h-6 w-12 items-center border p-0.5 transition-colors duration-150",
            "group-focus-visible:ring-1 group-focus-visible:ring-[var(--obs-accent)]",
            isChecked
              ? "border-[rgb(var(--obs-accent-rgb)/0.75)] bg-[rgb(var(--obs-accent-rgb)/0.16)]"
              : "border-white/16 bg-[#090B0E]"
          )}
        >
          {/* Center detent line */}
          <span
            aria-hidden="true"
            className="absolute top-1.5 bottom-1.5 left-1/2 w-px -translate-x-1/2 bg-white/10"
          />
          <span
            className={cn(
              "relative z-10 h-4 w-5 border transition-[translate,background-color,border-color] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
              isChecked
                ? "translate-x-[22px] border-[#E6E9EE] bg-[#E6E9EE]"
                : "translate-x-0 border-white/25 bg-[#1B2029]"
            )}
          />
        </span>
      </button>
    </div>
  );
}
