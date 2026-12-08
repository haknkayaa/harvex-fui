"use client";

import * as React from "react";
import { SignatureInstrument } from "@/components/examples/showcase-next";
import { useInView, useObsReducedMotion } from "@/components/obsidian/motion";
import type { ProceduralShape } from "@/components/harvex/spatial/builders";

export function GraphicsHero() {
  const [shape,setShape] = React.useState<ProceduralShape>("torus");
  const [playing,setPlaying] = React.useState(true);
  const [ref,inView] = useInView<HTMLDivElement>({rootMargin:"60px"});
  const reduced = useObsReducedMotion();
  return <div ref={ref} className="obs-stage relative min-w-0 overflow-hidden border border-[var(--obs-ink)]/15 p-4 font-mono text-[var(--obs-text)]" data-graphics-hero>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.045]" style={{backgroundImage:"linear-gradient(currentColor 1px,transparent 1px),linear-gradient(90deg,currentColor 1px,transparent 1px)",backgroundSize:"32px 32px"}}/>
    <div className="relative flex items-center justify-between border-b border-[var(--obs-ink)]/10 pb-3 text-[10px] tracking-widest"><span>HX / GRAPHICS ENGINE</span><span className="text-[var(--obs-accent)]">{playing && !reduced ? "● LIVE" : "○ STATIC"}</span></div>
    <SignatureInstrument shape={shape} running={playing && inView && !reduced} height={390}/>
    <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-[var(--obs-ink)]/10 pt-3">
      <div className="flex flex-wrap gap-1" aria-label="Particle geometry" role="group">{(["torus","helix","knot"] as const).map(s=><button key={s} aria-pressed={shape===s} onClick={()=>setShape(s)} className={"border px-2.5 py-2 text-[10px] uppercase tracking-widest "+(shape===s?"border-[var(--obs-accent)] text-[var(--obs-accent)]":"border-[var(--obs-ink)]/15 hover:border-[var(--obs-ink)]/50")}>{s}</button>)}</div>
      <button aria-pressed={playing && !reduced} disabled={reduced} onClick={()=>setPlaying(v=>!v)} className="border border-[var(--obs-ink)]/20 px-3 py-2 text-[10px] uppercase tracking-widest disabled:opacity-50">{reduced?"Reduced motion":playing?"Pause":"Play"}</button>
    </div>
    <div className="relative mt-3 text-[9px] tracking-widest text-[var(--obs-text-muted)]">SVG LAYERS + CANVAS · REAL REACT COMPONENTS</div>
  </div>;
}
