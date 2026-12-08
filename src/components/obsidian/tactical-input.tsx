"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TacticalInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  code?: string;
  prefixTag?: string;
  hint?: string;
  error?: string;
}

export const TacticalInput = React.forwardRef<
  HTMLInputElement,
  TacticalInputProps
>(
  (
    { className, label, code, prefixTag, hint, error, id, ...props },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-msg`;
    const describedBy =
      [props["aria-describedby"], error || hint ? messageId : undefined].filter(Boolean).join(" ") || undefined;

    return (
      <div className="w-full space-y-1.5">
        {(label || code) && (
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em]">
            {label && (
              <label htmlFor={inputId} className="text-[#8E98A6]">
                {label}
              </label>
            )}
            {code && (
              <span className="obs-tabular text-[#545E6C]">{code}</span>
            )}
          </div>
        )}

        <div
          className={cn(
            "group relative flex items-center border bg-[#090B0E] transition-colors duration-150",
            error
              ? "border-[#A84A4A]/65 focus-within:border-[#A84A4A]"
              : "border-white/14 focus-within:border-[rgb(var(--obs-accent-rgb)/0.80)] hover:border-white/24"
          )}
        >
          {/* Focus corner lock ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100"
          >
            <span className="absolute -top-px -left-px h-1.5 w-1.5 border-t border-l border-[var(--obs-accent)]" />
            <span className="absolute -top-px -right-px h-1.5 w-1.5 border-t border-r border-[var(--obs-accent)]" />
            <span className="absolute -bottom-px -left-px h-1.5 w-1.5 border-b border-l border-[var(--obs-accent)]" />
            <span className="absolute -bottom-px -right-px h-1.5 w-1.5 border-b border-r border-[var(--obs-accent)]" />
          </span>

          {/* Focus underline draws in from the left edge */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-focus-within:scale-x-100 motion-reduce:transition-none",
              error ? "bg-[#A84A4A]" : "bg-[var(--obs-accent)]"
            )}
          />

          {prefixTag && (
            <span className="flex h-10 items-center border-r border-white/10 bg-[#0E1117] px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--obs-accent)] select-none">
              {prefixTag}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={cn(
              "h-10 w-full bg-transparent px-3.5 font-mono text-xs text-[#E6E9EE] placeholder:text-[#545E6C] focus:outline-none disabled:cursor-not-allowed disabled:opacity-45",
              className
            )}
            {...props}
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={describedBy}
          />
        </div>

        {(error || hint) && (
          <p
            id={messageId}
            className={cn(
              "font-mono text-[10px] tracking-[0.06em]",
              error ? "text-[#DF8B8B]" : "text-[#545E6C]"
            )}
          >
            {error ?? hint}
          </p>
        )}
      </div>
    );
  }
);

TacticalInput.displayName = "TacticalInput";
