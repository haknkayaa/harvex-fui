"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useObsReducedMotion } from "./motion";

export interface TacticalSweepProps {
  value: string;
  children: React.ReactNode;
  variant?: "scan" | "shutter" | "fade";
  direction?: "horizontal" | "vertical";
  className?: string;
}
/** Local view transition; the actual next view stays interactive under reduced motion. */
export function TacticalSweep({ value, children, variant = "scan", direction = "horizontal", className }: TacticalSweepProps) {
  const reduced = useObsReducedMotion();
  return <div className={cn("relative overflow-hidden", className)} data-sweep-variant={variant}>
    <div key={value} className={cn(!reduced && (variant === "fade" ? "obs-anim-fade" : variant === "shutter" ? "obs-sweep-shutter" : "obs-anim-rise"))}>{children}</div>
    {!reduced && variant === "scan" && <div key={`scan-${value}`} aria-hidden="true" className={cn("obs-sweep-beam pointer-events-none absolute inset-0", direction === "vertical" && "obs-sweep-vertical")} />}
  </div>;
}

let sweeping = false;
export interface TacticalPageSweepOptions {
  change: () => void | Promise<void>;
  work?: Promise<unknown>;
  variant?: "scan" | "shutter" | "fade";
  direction?: "left" | "right" | "top" | "bottom";
}
/** Changes a page once, after optional work. Reduced motion changes it without a cover. */
export async function tacticalSweepPage({ change, work, variant = "scan", direction = "left" }: TacticalPageSweepOptions): Promise<boolean> {
  if (sweeping) return false;
  sweeping = true;
  let cover: HTMLDivElement | undefined;
  try {
    await work;
    if (typeof document === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.obsMotion === "off") { await change(); return false; }
    cover = document.createElement("div");
    cover.setAttribute("aria-hidden", "true");
    Object.assign(cover.style, { position: "fixed", inset: "0", zIndex: "10000", pointerEvents: "none", background: variant === "fade" ? "var(--obs-bg)" : "linear-gradient(135deg, var(--obs-surface-elevated), var(--obs-accent))" });
    document.body.append(cover);
    const origin = direction === "right" ? "translateX(100%)" : direction === "top" ? "translateY(-100%)" : direction === "bottom" ? "translateY(100%)" : "translateX(-100%)";
    const destination = direction === "right" ? "translateX(-100%)" : direction === "top" ? "translateY(100%)" : direction === "bottom" ? "translateY(-100%)" : "translateX(100%)";
    if (!cover.animate) { await change(); return false; }
    await cover.animate(variant === "fade" ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: origin }, { transform: "translate(0)" }], { duration: 240, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }).finished;
    await change();
    await cover.animate(variant === "fade" ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "translate(0)" }, { transform: variant === "shutter" ? origin : destination }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }).finished;
    return true;
  } finally { cover?.remove(); sweeping = false; }
}
