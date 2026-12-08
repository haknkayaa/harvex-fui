"use client";

import * as React from "react";
import { Check, ChevronsRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlideToAuthorizeProps {
  label?: string;
  authorizedLabel?: string;
  code?: string;
  onAuthorize?: () => void;
  showReset?: boolean;
  className?: string;
}

export function SlideToAuthorize({
  label = "SLIDE TO AUTHORIZE OVERRIDE",
  authorizedLabel = "AUTHORIZATION CONFIRMED",
  code = "AUTH-09",
  onAuthorize,
  showReset = true,
  className,
}: SlideToAuthorizeProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [authorized, setAuthorized] = React.useState(false);

  const thumbWidth = 48;

  const updateFromClientX = React.useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      const maxTravel = Math.max(1, rect.width - thumbWidth - 8);
      const raw = (clientX - rect.left - thumbWidth / 2 - 4) / maxTravel;
      const clamped = Math.max(0, Math.min(1, raw));
      setRatio(clamped);
      return clamped;
    },
    []
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (authorized) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || authorized) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || authorized) return;
    const finalRatio = updateFromClientX(e.clientX);
    setDragging(false);
    if (finalRatio >= 0.88) {
      setRatio(1);
      setAuthorized(true);
      onAuthorize?.();
    } else {
      setRatio(0);
    }
  };

  const handleReset = () => {
    setAuthorized(false);
    setRatio(0);
  };

  const percent = Math.round(ratio * 100);

  return (
    <div className={cn("w-full max-w-md space-y-2", className)}>
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E98A6]">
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
        onPointerCancel={handlePointerUp}
        className={cn(
          "relative flex h-12 w-full items-center overflow-hidden border select-none touch-none transition-colors duration-200",
          authorized
            ? "border-[#6D8C7D]/60 bg-[#6D8C7D]/10"
            : "border-white/16 bg-[#090B0E] hover:border-white/26"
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
                "w-px bg-white/60",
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
            authorized ? "bg-[#6D8C7D]/20" : "bg-[rgb(var(--obs-accent-rgb)/0.16)]"
          )}
          style={{ width: `calc(${ratio * 100}% + ${ratio > 0 ? 0 : 0}px)` }}
        />

        {/* Center directive text */}
        <div className="pointer-events-none relative z-10 flex w-full items-center justify-center px-14 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span
            className={cn(
              "truncate transition-colors duration-200",
              authorized ? "text-[#C9DDD3]" : "text-[#8E98A6]"
            )}
          >
            {authorized ? authorizedLabel : label}
          </span>
        </div>

        {/* Mechanical drag thumb */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute top-1 bottom-1 left-1 z-20 flex w-12 items-center justify-center border",
            !dragging && "transition-all duration-300 ease-out",
            authorized
              ? "border-[#6D8C7D] bg-[#6D8C7D]/25 text-[#DCECE4] cursor-default"
              : "border-[rgb(var(--obs-accent-rgb)/0.75)] bg-[#151A22] text-[#E6E9EE] cursor-grab active:cursor-grabbing"
          )}
          style={{
            left: `calc(4px + ${ratio} * (100% - ${thumbWidth + 8}px))`,
          }}
        >
          {authorized ? (
            <Check className="h-4 w-4" />
          ) : (
            <ChevronsRight className="h-4 w-4 text-[var(--obs-accent)]" />
          )}
        </div>
      </div>

      {authorized && showReset && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E98A6] hover:text-[#E6E9EE] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Lock</span>
          </button>
        </div>
      )}
    </div>
  );
}
