"use client";

import * as React from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TacticalCheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "onChange"> {
  label?: string;
  description?: string;
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  variant?: "square" | "circle" | "card";
  size?: "sm" | "md" | "lg";
}

export const TacticalCheckbox = React.forwardRef<HTMLInputElement, TacticalCheckboxProps>(function TacticalCheckbox({ label, description, checked, defaultChecked = false, onCheckedChange, indeterminate = false, variant = "square", size = "md", className, id, disabled, ...props }, ref) {
  const generated = React.useId();
  const inputId = id ?? generated;
  const localRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => localRef.current!);
  React.useEffect(() => { if (localRef.current) localRef.current.indeterminate = indeterminate; }, [indeterminate]);
  const [internal, setInternal] = React.useState(defaultChecked);
  const active = checked ?? internal;
  return <label htmlFor={inputId} className={cn("group inline-flex cursor-pointer items-start gap-3 text-[var(--obs-text)]", variant === "card" && "w-full border border-[var(--obs-ink)]/15 bg-[var(--obs-surface)] p-4 transition-colors has-[:checked]:border-[var(--obs-accent)] has-[:checked]:bg-[var(--obs-accent)]/8", disabled && "cursor-not-allowed opacity-45", className)}>
    <span className="relative mt-0.5 inline-flex shrink-0">
      <input {...props} ref={localRef} type="checkbox" id={inputId} checked={active} disabled={disabled} aria-checked={indeterminate ? "mixed" : active} aria-describedby={description ? `${inputId}-description` : props["aria-describedby"]} onChange={(event) => { if (checked === undefined) setInternal(event.target.checked); onCheckedChange?.(event.target.checked); }} className="peer sr-only" />
      <span aria-hidden="true" className={cn("obs-press flex items-center justify-center border border-[var(--obs-ink)]/25 bg-[var(--obs-bg)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-[var(--obs-accent)]", size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5", variant === "circle" && "rounded-full", (active || indeterminate) && "border-[var(--obs-accent)] bg-[var(--obs-accent)] text-[var(--obs-bg)]")}>
        {(active || indeterminate) && (indeterminate ? <Minus className="obs-anim-pop h-3.5 w-3.5" /> : <Check className="obs-anim-pop h-3.5 w-3.5" />)}
      </span>
    </span>
    {(label || description) && <span><span className="text-sm">{label}</span>{description && <span id={`${inputId}-description`} className="mt-1 block text-xs leading-relaxed text-[var(--obs-text-muted)]">{description}</span>}</span>}
  </label>;
});
