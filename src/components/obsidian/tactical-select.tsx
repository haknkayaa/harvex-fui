"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TacticalSelectOption {
  value: string;
  label: string;
  code?: string;
}

export interface TacticalSelectProps {
  options: TacticalSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function TacticalSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  placeholder = "SELECT DIRECTIVE",
  className,
}: TacticalSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [internal, setInternal] = React.useState(
    defaultValue ?? options[0]?.value ?? ""
  );
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedValue = value ?? internal;
  const selectedOption = options.find((o) => o.value === selectedValue);

  React.useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const choose = (val: string) => {
    if (value === undefined) setInternal(val);
    onValueChange?.(val);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative w-full space-y-1.5", className)}>
      {label && (
        <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E98A6]">
          {label}
        </div>
      )}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-10 w-full items-center justify-between border bg-[#090B0E] px-3.5 font-mono text-xs uppercase tracking-[0.12em] text-[#E6E9EE] transition-colors cursor-pointer",
          open
            ? "border-[rgb(var(--obs-accent-rgb)/0.80)] bg-[#0E1117]"
            : "border-white/14 hover:border-white/28"
        )}
      >
        <span className="flex items-center gap-2.5 truncate">
          {selectedOption?.code && (
            <span className="obs-tabular text-[10px] text-[var(--obs-accent)]">
              {selectedOption.code}
            </span>
          )}
          <span>{selectedOption?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-[#8E98A6] transition-transform duration-150",
            open && "rotate-180 text-[#E6E9EE]"
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="obs-anim-drop absolute left-0 right-0 top-full z-40 mt-1 border border-white/18 bg-[#0B0D11] py-1 shadow-2xl"
        >
          {options.map((opt) => {
            const active = opt.value === selectedValue;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => choose(opt.value)}
                className={cn(
                  "flex w-full items-center justify-between px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer",
                  active
                    ? "bg-[#151A22] text-[#E6E9EE]"
                    : "text-[#8E98A6] hover:bg-white/[0.04] hover:text-[#E6E9EE]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  {opt.code && (
                    <span className="obs-tabular text-[10px] text-[#545E6C]">
                      {opt.code}
                    </span>
                  )}
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 text-[var(--obs-accent)]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
