"use client";

import * as React from "react";
import { CinematicBackground, type BackgroundVariant } from "./cinematic-background";

export interface TacticalHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  visual?: React.ReactNode;
  background?: BackgroundVariant;
  animate?: boolean;
  className?: string;
}

/** Responsive, content-first cinematic hero. The background never intercepts input. */
export function TacticalHero({ eyebrow = "HARVEX / SYSTEM", title, description, actions, visual, background = "orbital", animate = true, className }: TacticalHeroProps) {
  return <section data-harvex-hero={background} className={`relative isolate overflow-hidden border border-[var(--obs-border)] bg-[var(--obs-bg)] text-[var(--obs-text)] ${className ?? ""}`} style={{borderRadius:"var(--hx-radius, 8px)"}}>
    <CinematicBackground variant={background} animate={animate} intensity={.72}/>
    <div className={`relative z-10 grid items-center gap-6 px-5 py-8 sm:px-8 sm:py-12 ${visual ? "md:grid-cols-[1.1fr_1fr]" : ""}`}>
      <div className="min-w-0 max-w-xl space-y-4">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.17em] text-[var(--obs-accent)]"><span className="h-2 w-2 bg-[var(--obs-accent)]"/>{eyebrow}</div>
        <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h2>
        {description && <p className="max-w-md text-sm leading-relaxed text-[var(--obs-text-muted)]">{description}</p>}
        {actions && <div className="flex flex-wrap gap-2 pt-2">{actions}</div>}
      </div>
      {visual && <div className="min-w-0">{visual}</div>}
    </div>
    <div aria-hidden="true" className="relative flex items-center gap-2 border-t border-[var(--obs-border)] px-5 py-2 font-mono text-[9px] tracking-widest text-[var(--obs-text-muted)]"><span className="h-1.5 w-4 bg-[var(--obs-accent)]"/><span>01 / {background.toUpperCase()}</span><span className="ml-auto">HARVEX FUI</span></div>
  </section>;
}
