"use client";
import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { TacticalButton } from "./tactical-button";
import { FloatingSurface, surfaceClasses, useFloatingSurface, type SurfaceSide, type SurfaceVariant } from "./floating-surface";

export interface TacticalPopoverProps {
  label: string;
  title: string;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
  variant?: SurfaceVariant;
  side?: SurfaceSide;
  align?: "start" | "center" | "end";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}
export function TacticalPopover({ label, title, children, variant = "panel", side, align, open, defaultOpen, onOpenChange, className }: TacticalPopoverProps) {
  const surface = useFloatingSurface({ open, defaultOpen, onOpenChange, side, align });
  const close = () => surface.setOpen(false);
  return <><TacticalButton ref={surface.anchorRef} aria-haspopup="dialog" aria-expanded={surface.open} aria-controls={surface.open ? surface.id : undefined} variant="soft" onClick={() => surface.setOpen(!surface.open)}>{label}</TacticalButton>
    {surface.open && surface.ready && <FloatingSurface variant={variant} ref={surface.panelRef} id={surface.id} role="dialog" aria-labelledby={`${surface.id}-title`} style={surface.position} className={cn("w-80 p-5", surfaceClasses[variant], className)}><div className="mb-4 flex items-center justify-between gap-4"><h3 id={`${surface.id}-title`} className="text-sm font-medium">{title}</h3><button type="button" aria-label="Close popover" onClick={close} className="rounded p-1 text-[var(--obs-text-muted)] hover:bg-[var(--obs-ink)]/10"><X size={15} /></button></div>{typeof children === "function" ? children(close) : children}</FloatingSurface>}
  </>;
}
