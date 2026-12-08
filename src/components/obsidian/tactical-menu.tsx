"use client";

import * as React from "react";
import { Check, ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { TacticalButton } from "./tactical-button";
import { FloatingSurface, surfaceClasses, useFloatingSurface, type SurfaceSide, type SurfaceVariant } from "./floating-surface";

export interface TacticalMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  separator?: boolean;
  type?: "action" | "checkbox" | "radio";
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onSelect?: () => void;
  children?: TacticalMenuItem[];
}
export interface TacticalMenuProps {
  items: TacticalMenuItem[];
  label?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  variant?: SurfaceVariant;
  side?: SurfaceSide;
  align?: "start" | "center" | "end";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function TacticalMenu({ items, label, ariaLabel = "Menu", icon, variant = "panel", side = "bottom", align = "start", open, defaultOpen, onOpenChange, className }: TacticalMenuProps) {
  const surface = useFloatingSurface({ open, defaultOpen, onOpenChange, side, align });
  const [path, setPath] = React.useState<TacticalMenuItem[]>([]);
  const list = path.length ? path[path.length - 1].children ?? [] : items;
  React.useEffect(() => { if (!surface.open) setPath([]); }, [surface.open]);
  const buttons = () => Array.from(surface.panelRef.current?.querySelectorAll<HTMLButtonElement>("[role^='menuitem']:not(:disabled)") ?? []);
  const focusFirst = () => requestAnimationFrame(() => buttons()[0]?.focus());
  const choose = (item: TacticalMenuItem) => {
    if (item.children) { setPath((previous) => [...previous, item]); focusFirst(); return; }
    item.onSelect?.();
    if (item.type === "checkbox" || item.type === "radio") item.onCheckedChange?.(item.type === "radio" ? true : !item.checked);
    else surface.setOpen(false);
  };
  return <>
    <TacticalButton ref={surface.anchorRef} aria-label={label ? undefined : ariaLabel} aria-haspopup="menu" aria-controls={surface.open ? surface.id : undefined} aria-expanded={surface.open} variant={variant === "command" ? "soft" : "outline"} className={className} onClick={() => surface.setOpen(!surface.open)} onKeyDown={(event) => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); surface.setOpen(true); } }}>{icon ?? (!label && <MoreHorizontal size={16} />)}{label}</TacticalButton>
    {surface.open && surface.ready && <FloatingSurface variant={variant} ref={surface.panelRef} id={surface.id} role="menu" aria-label={label ?? ariaLabel} style={surface.position} className={cn("w-64 p-1.5", variant === "compact" && "w-52", surfaceClasses[variant])} onKeyDown={(event) => {
      const options = buttons(), index = options.indexOf(document.activeElement as HTMLButtonElement);
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
        options[next]?.focus();
      } else if (event.key === "ArrowLeft" && path.length) { event.preventDefault(); setPath((p) => p.slice(0, -1)); focusFirst(); }
      else if (event.key === "ArrowRight") { const item = list.find((entry) => entry.id === document.activeElement?.getAttribute("data-item")); if (item?.children) { event.preventDefault(); choose(item); } }
      else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) { const next = [...options.slice(index + 1), ...options.slice(0, index + 1)].find((button) => button.textContent?.trim().toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase())); next?.focus(); }
      else if (event.key === "Tab") surface.setOpen(false, false);
    }}>
      {path.length > 0 && <button role="menuitem" type="button" className="flex w-full items-center gap-2 border-b border-[var(--obs-ink)]/10 px-3 py-2 text-xs text-[var(--obs-text-muted)]" onClick={() => { setPath((p) => p.slice(0, -1)); focusFirst(); }}><ChevronLeft size={14} />{path[path.length - 1].label}</button>}
      {list.map((item) => <React.Fragment key={item.id}>{item.separator && <div role="separator" className="my-1 border-t border-[var(--obs-ink)]/12" />}<button data-item={item.id} role={item.type === "checkbox" ? "menuitemcheckbox" : item.type === "radio" ? "menuitemradio" : "menuitem"} aria-checked={item.type === "checkbox" || item.type === "radio" ? Boolean(item.checked) : undefined} aria-haspopup={item.children ? "menu" : undefined} type="button" disabled={item.disabled} onClick={() => choose(item)} className={cn("flex w-full items-center gap-2.5 px-3 text-left text-xs outline-none transition-colors hover:bg-[var(--obs-accent)]/10 focus-visible:bg-[var(--obs-accent)]/15 disabled:pointer-events-none disabled:opacity-40", variant === "compact" ? "py-2" : "py-3", item.destructive ? "text-[var(--obs-crimson)]" : "text-[var(--obs-text)]")}>
        {item.icon}{(item.type === "checkbox" || item.type === "radio") && <span className="flex w-3.5 items-center">{item.checked && <Check size={13} />}</span>}<span className="flex-1">{item.label}</span>{item.shortcut && <kbd className="text-[10px] text-[var(--obs-text-dim)]">{item.shortcut}</kbd>}{item.children && <ChevronRight size={13} />}
      </button></React.Fragment>)}
    </FloatingSurface>}
  </>;
}
