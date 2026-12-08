"use client";

import * as React from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useObsReducedMotion } from "./motion";
import { cn } from "@/lib/utils";

export type ActionState = "idle" | "executing" | "confirmed";

export interface TacticalActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  variant?: "module" | "joined" | "compact";
  label: string;
  executingLabel?: string;
  confirmedLabel?: string;
  code?: string;
  durationMs?: number;
  onExecute?: () => Promise<void> | void;
}

export function TacticalActionButton({
  variant = "module",
  label,
  executingLabel = "EXECUTING...",
  confirmedLabel = "CONFIRMED",
  code = "EXE",
  durationMs = 1400,
  onExecute,
  className,
  disabled,
  ...props
}: TacticalActionButtonProps) {
  const reduced = useObsReducedMotion();
  const [state, setState] = React.useState<ActionState>("idle");
  const [progress, setProgress] = React.useState(0);
  const mounted = React.useRef(true);
  const raf = React.useRef(0);
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancelAnimationFrame(raf.current);
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, []);

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      timers.current.push(window.setTimeout(resolve, ms));
    });

  const handleTrigger = async () => {
    if (state !== "idle" || disabled) return;
    setState("executing");
    setProgress(0);

    // Time-based progress holds at 90% until the real work settles, so the
    // bar never claims completion for a task that is still running.
    const start = performance.now();
    let settled = false;
    const tick = (now: number) => {
      if (!mounted.current || settled) return;
      setProgress(Math.min(90, ((now - start) / durationMs) * 90));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    try {
      await Promise.all([onExecute?.(), wait(durationMs)]);
      settled = true;
      cancelAnimationFrame(raf.current);
      if (!mounted.current) return;
      setProgress(100);
      setState("confirmed");
      await wait(1800);
      if (!mounted.current) return;
      setState("idle");
      setProgress(0);
    } catch {
      settled = true;
      cancelAnimationFrame(raf.current);
      if (!mounted.current) return;
      setState("idle");
      setProgress(0);
    }
  };

  const currentLabel =
    state === "executing"
      ? executingLabel
      : state === "confirmed"
        ? confirmedLabel
        : label;

  return (
    <button
      data-obs-control="action" data-variant={variant}
      type="button"
      onClick={handleTrigger}
      disabled={disabled || state === "executing"}
      className={cn(
        "obs-press group relative inline-flex items-stretch font-mono text-[11px] uppercase tracking-[0.14em] cursor-pointer select-none",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]",
        "disabled:cursor-wait",
        className
      )}
      {...props}
    >
      {/* Primary Command Chassis */}
      <span
        className={cn(
          "relative flex h-10 items-center gap-3 overflow-hidden border px-4 transition-colors duration-200",
          state === "idle" &&
            "border-[var(--obs-ink)]/18 bg-[var(--obs-surface-elevated)] text-[var(--obs-text)] group-hover:border-[rgb(var(--obs-accent-rgb)/0.72)] group-hover:bg-[var(--obs-surface-hover)]",
          state === "executing" &&
            "border-[rgb(var(--obs-accent-rgb)/0.65)] bg-[var(--obs-surface-elevated)] text-[var(--obs-text)]",
          state === "confirmed" &&
            "border-[var(--obs-nominal)]/70 bg-[var(--obs-nominal)]/14 text-[var(--obs-nominal)]"
        )}
      >
        {/* Mechanical bottom hairline progress sweep */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 left-0 h-[2px] transition-opacity duration-150",
            state === "executing"
              ? "bg-[var(--obs-accent)] opacity-100"
              : state === "confirmed"
                ? "bg-[var(--obs-nominal)] opacity-100"
                : "opacity-0"
          )}
          style={{ width: `${progress}%` }}
        />

        <span className="obs-tabular text-[9px] text-[var(--obs-text-dim)] border-r border-[var(--obs-ink)]/10 pr-2.5">
          {code}
        </span>

        <span className="min-w-[116px] text-left">{currentLabel}</span>

        {state === "executing" && (
          <span className="obs-tabular text-[10px] text-[var(--obs-accent)]">
            {String(Math.round(progress)).padStart(3, "0")}%
          </span>
        )}
      </span>

      {/* Detached Action Module that mechanically couples into chassis during execution */}
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center border transition-all duration-200",
          state === "idle" &&
            "ml-1.5 border-[var(--obs-ink)]/18 bg-[var(--obs-surface-elevated)] text-[var(--obs-accent)] group-hover:ml-0 group-hover:border-[rgb(var(--obs-accent-rgb)/0.72)] group-hover:bg-[rgb(var(--obs-accent-rgb)/0.14)] group-hover:text-[var(--obs-text)]",
          state === "executing" &&
            "ml-0 border-l-0 border-[rgb(var(--obs-accent-rgb)/0.65)] bg-[rgb(var(--obs-accent-rgb)/0.14)] text-[var(--obs-text)]",
          state === "confirmed" &&
            "ml-0 border-l-0 border-[var(--obs-nominal)]/70 bg-[var(--obs-nominal)]/20 text-[var(--obs-nominal)]"
        )}
      >
        {state === "idle" && (
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        )}
        {state === "executing" && (
          <Loader2 className={cn("h-3.5 w-3.5 text-[var(--obs-accent)]", !reduced && "animate-spin")} />
        )}
        {state === "confirmed" && <Check className="obs-anim-pop h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
