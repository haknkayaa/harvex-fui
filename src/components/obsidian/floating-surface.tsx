"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export type SurfaceVariant = "panel" | "compact" | "command";
export type SurfaceSide = "top" | "bottom" | "left" | "right";
export const surfaceClasses: Record<SurfaceVariant, string> = {
  panel: "border border-[var(--obs-ink)]/20 bg-[var(--obs-surface)] shadow-xl",
  compact: "rounded-md border border-[var(--obs-ink)]/15 bg-[var(--obs-surface)] shadow-lg",
  command: "border border-[var(--obs-accent)]/50 bg-[var(--obs-surface-elevated)] shadow-xl",
};

export function useFloatingSurface({ open: controlled, defaultOpen = false, onOpenChange, side = "bottom", align = "start" }: { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; side?: SurfaceSide; align?: "start" | "end" | "center" } = {}) {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => setReady(true), []);
  const [internal, setInternal] = React.useState(defaultOpen);
  const open = controlled ?? internal;
  const anchorRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState<React.CSSProperties>({ visibility: "hidden" });
  const id = React.useId();
  const setOpen = React.useCallback((next: boolean, restore = true) => {
    if (controlled === undefined) setInternal(next);
    onOpenChange?.(next);
    if (!next && restore) anchorRef.current?.focus();
  }, [controlled, onOpenChange]);

  React.useLayoutEffect(() => {
    if (!open || !ready) return;
    const place = () => {
      const a = anchorRef.current?.getBoundingClientRect();
      const p = panelRef.current?.getBoundingClientRect();
      if (!a || !p) return;
      const gap = 8, edge = 12;
      let x = align === "end" ? a.right - p.width : align === "center" ? a.left + (a.width - p.width) / 2 : a.left;
      let y = a.bottom + gap;
      if (side === "top" || (side === "bottom" && y + p.height > innerHeight - edge && a.top > p.height + gap)) y = a.top - p.height - gap;
      if (side === "left" || side === "right") {
        x = side === "right" ? a.right + gap : a.left - p.width - gap;
        if (x + p.width > innerWidth - edge) x = a.left - p.width - gap;
        if (x < edge) x = a.right + gap;
        y = a.top;
      }
      setPosition({ left: Math.max(edge, Math.min(x, innerWidth - p.width - edge)), top: Math.max(edge, Math.min(y, innerHeight - p.height - edge)), visibility: "visible" });
    };
    place();
    const ro = new ResizeObserver(place);
    if (panelRef.current) ro.observe(panelRef.current);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    const raf = requestAnimationFrame(() => (panelRef.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panelRef.current?.querySelector<HTMLElement>("button:not(:disabled),input:not(:disabled),[tabindex='0']"))?.focus());
    return () => { ro.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open, ready, side, align]);

  React.useEffect(() => {
    if (!open || !ready) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !anchorRef.current?.contains(target)) setOpen(false, false);
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); setOpen(false); } };
    const focus = (event: FocusEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !anchorRef.current?.contains(target)) setOpen(false, false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    document.addEventListener("focusin", focus);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", key); document.removeEventListener("focusin", focus); };
  }, [open, ready, setOpen]);
  return { open, ready, setOpen, anchorRef, panelRef, position, id };
}

export function FloatingSurface({ children, className, variant = "panel", ...props }: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement>; variant?: SurfaceVariant }) {
  if (typeof document === "undefined") return null;
  return createPortal(<div {...props} data-surface-variant={variant} className={cn("obs-fui-panel obs-floating obs-stage obs-anim-drop fixed z-[80] max-h-[min(460px,calc(100dvh-24px))] max-w-[calc(100vw-24px)] overflow-auto text-sm", className)}>{children}</div>, document.body);
}
