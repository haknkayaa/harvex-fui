"use client";

import * as React from "react";
import { Check, ChevronsRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlideToAuthorizeProps {
  variant?: "rail" | "rounded" | "boxed";
  label?: string;
  authorizedLabel?: string;
  code?: string;
  onAuthorize?: () => void;
  showReset?: boolean;
  className?: string;
}

export function SlideToAuthorize({
  variant = "rail",
  label = "SLIDE TO AUTHORIZE OVERRIDE",
  authorizedLabel = "AUTHORIZATION CONFIRMED",
  code = "AUTH-09",
  onAuthorize,
  showReset = true,
  className,
}: SlideToAuthorizeProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const thumbRef = React.useRef<HTMLDivElement>(null);
  /** Pointer offset from the thumb's left edge when the grab started. */
  const grabOffset = React.useRef(0);
  const [ratio, setRatio] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [authorized, setAuthorized] = React.useState(false);

  const thumbWidth = 48;

  const updateFromClientX = React.useCallback((clientX: number) => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const maxTravel = Math.max(1, rect.width - thumbWidth - 8);
    const raw = (clientX - rect.left - grabOffset.current - 4) / maxTravel;
    const clamped = Math.max(0, Math.min(1, raw));
    setRatio(clamped);
    return clamped;
  }, []);

  const authorize = () => {
    setRatio(1);
    setAuthorized(true);
    onAuthorize?.();
  };

  // A drag only starts on the thumb itself: tapping the far end of the
  // track must never authorize.
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (authorized || e.button > 0) return;
    const thumb = thumbRef.current?.getBoundingClientRect();
    if (!thumb || e.clientX < thumb.left - 6 || e.clientX > thumb.right + 6) return;
    grabOffset.current = Math.max(0, Math.min(thumbWidth, e.clientX - thumb.left));
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || authorized) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || authorized) return;
    const finalRatio = updateFromClientX(e.clientX);
    setDragging(false);
    if (finalRatio >= 0.88) authorize();
    else setRatio(0);
  };

  // An interrupted gesture (scroll takeover, lost capture) always springs back.
  const handlePointerCancel = () => {
    if (!dragging) return;
    setDragging(false);
    setRatio(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (authorized) return;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = ratio + 0.1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = ratio - 0.1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 1;
    if (next === null) return;
    e.preventDefault();
    const clamped = Math.max(0, Math.min(1, Math.round(next * 10) / 10));
    if (clamped >= 1) authorize();
    else setRatio(clamped);
  };

  const handleReset = () => {
    setAuthorized(false);
    setRatio(0);
  };

  const percent = Math.round(ratio * 100);

  return (
    <div data-obs-control="slide" data-variant={variant} className={cn("w-full max-w-md space-y-2", className)}>
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--obs-text-muted)]">
        <span>{code}</span>
        <span className="obs-tabular text-[var(--obs-accent)]">
          {authorized ? "LOCKED // 100%" : `VECTOR // ${String(percent).padStart(3, "0")}%`}
        </span>
      </div>

      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={handlePointerCancel}
        className={cn(
          "relative flex h-12 w-full items-center overflow-hidden border select-none touch-none transition-colors duration-200",
          authorized
            ? "border-[var(--obs-nominal)]/60 bg-[var(--obs-nominal)]/10"
            : "border-[var(--obs-ink)]/16 bg-[var(--obs-bg)] hover:border-[var(--obs-ink)]/26"
        )}
      >
        {/* Calibrated ruler ticks along the bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 bottom-0 flex h-2 items-end justify-between opacity-30"
        >
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "w-px bg-[var(--obs-ink)]/60",
                i % 4 === 0 ? "h-2" : "h-1"
              )}
            />
          ))}
        </div>

        {/* Active steel progress fill */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0",
            !dragging && "transition-all duration-300 ease-out",
            authorized ? "bg-[var(--obs-nominal)]/20" : "bg-[rgb(var(--obs-accent-rgb)/0.16)]"
          )}
          style={{ width: `calc(${ratio * 100}% + ${ratio > 0 ? 0 : 0}px)` }}
        />

        {/* Center directive text */}
        <div className="pointer-events-none relative z-10 flex w-full items-center justify-center px-14 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span
            className={cn(
              "truncate transition-colors duration-200",
              authorized ? "text-[var(--obs-nominal)]" : "text-[var(--obs-text-muted)]"
            )}
          >
            {authorized ? authorizedLabel : label}
          </span>
        </div>

        {/* Mechanical drag thumb: also a keyboard slider (arrows, Home, End) */}
        <div
          ref={thumbRef}
          role="slider"
          tabIndex={authorized ? -1 : 0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={authorized ? 100 : percent}
          aria-valuetext={authorized ? authorizedLabel : `${percent}%`}
          aria-disabled={authorized || undefined}
          onKeyDown={handleKeyDown}
          className={cn(
            "absolute top-1 bottom-1 left-1 z-20 flex w-12 items-center justify-center border",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--obs-bg)]",
            !dragging && "transition-all duration-300 ease-out",
            authorized
              ? "border-[var(--obs-nominal)] bg-[var(--obs-nominal)]/25 text-[var(--obs-nominal)] cursor-default"
              : "border-[rgb(var(--obs-accent-rgb)/0.75)] bg-[var(--obs-surface-hover)] text-[var(--obs-text)] cursor-grab active:cursor-grabbing"
          )}
          style={{
            left: `calc(4px + ${ratio} * (100% - ${thumbWidth + 8}px))`,
          }}
        >
          {authorized ? (
            <Check className="obs-anim-pop h-4 w-4" />
          ) : (
            // Idle hint: the chevrons nudge toward the goal until grabbed.
            <ChevronsRight
              className={cn(
                "h-4 w-4 text-[var(--obs-accent)]",
                !dragging && ratio === 0 && "obs-anim-nudge"
              )}
            />
          )}
        </div>
      </div>

      {authorized && showReset && (
        <div className="obs-anim-fade flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--obs-text-muted)] hover:text-[var(--obs-text)] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Lock</span>
          </button>
        </div>
      )}
    </div>
  );
}
