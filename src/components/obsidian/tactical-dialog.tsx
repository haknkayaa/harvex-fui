"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CornerBrackets } from "./corner-brackets";

export interface TacticalDialogProps {
  variant?: "center" | "sheet" | "fullscreen";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  classification?: string;
  code?: string;
  description?: string;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function TacticalDialog({
  variant = "center",
  open,
  onOpenChange,
  title,
  classification = "BRIEFING // INTERCEPT",
  code = "DLG-01",
  description,
  footer,
  children,
  className,
}: TacticalDialogProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(panelRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]') ?? []);
    const raf = requestAnimationFrame(() => (focusable()[0] ?? panelRef.current)?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onOpenChange(false); }
      if (event.key === "Tab") {
        const elements = focusable(), first = elements[0], last = elements[elements.length - 1];
        if (!first) { event.preventDefault(); panelRef.current?.focus(); }
        else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; if (previous?.isConnected) previous.focus(); };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      data-obs-control="dialog" data-variant={variant}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Matte dark tactical veil */}
      <div
        onClick={() => onOpenChange(false)}
        className="obs-anim-fade fixed inset-0 bg-[#040507]/80 backdrop-blur-[2px]"
      />

      <div
        ref={panelRef} tabIndex={-1}
        className={cn(
          "obs-fui-panel obs-anim-pop relative z-10 w-full max-w-lg border border-[var(--obs-ink)]/18 bg-[var(--obs-surface)] shadow-2xl",
          className
        )}
      >
        <CornerBrackets size="md" color="steel" />

        {/* Classification strip */}
        <div className="obs-fui-header flex items-center justify-between border-b border-[var(--obs-ink)]/10 bg-[var(--obs-surface-elevated)] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="flex items-center gap-2 text-[var(--obs-accent)]">
            <span className="h-1.5 w-1.5 bg-[var(--obs-accent)] animate-obs-pulse" />
            {classification}
          </span>
          <div className="flex items-center gap-3">
            <span className="obs-tabular text-[var(--obs-text-dim)]">{code}</span>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close dialog"
              className="flex h-6 w-6 items-center justify-center border border-[var(--obs-ink)]/12 text-[var(--obs-text-muted)] hover:border-[var(--obs-ink)]/30 hover:text-[var(--obs-text)] transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          <div className="space-y-1.5">
            <h3 className="font-sans text-lg font-medium tracking-tight text-[var(--obs-text)]">
              {title}
            </h3>
            {description && (
              <p className="text-sm leading-relaxed text-[var(--obs-text-muted)]">
                {description}
              </p>
            )}
          </div>

          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-[var(--obs-ink)]/10 bg-[var(--obs-bg)] px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
