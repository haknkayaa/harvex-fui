"use client";

import * as React from "react";
import { motionIconCatalog, type IconState } from "@/components/harvex/icons/motion-icons";
import { SYMBOLS } from "@/components/harvex/symbols/glyphs";
import { SymbolGlyph } from "@/components/harvex/symbols/symbols";

export function IconExplorer({ locale }: { locale: "tr" | "en" }) {
  const tr=locale==="tr";
  const [search,setSearch]=React.useState("");
  const [state,setState]=React.useState<IconState>("active");
  const [size,setSize]=React.useState(40);
  const [speed,setSpeed]=React.useState(1);
  const [copied,setCopied]=React.useState("");
  const filter=(value:string)=>value.toLowerCase().includes(search.toLowerCase().trim());
  const icons=motionIconCatalog.filter(i=>filter(i.name+" "+i.category));
  const glyphs=Object.entries(SYMBOLS).filter(([name,d])=>filter(name+" "+d.label));
  const copy=async (key:string,code:string)=>{try{await navigator.clipboard.writeText(code);setCopied(key)}catch{setCopied(tr?"Kopyalama başarısız":"Copy failed")}};
  return <div className="space-y-10">
    <div className="flex flex-wrap items-end gap-5 border-y border-site-border py-5">
      <label className="min-w-[180px] flex-1 text-sm">{tr?"Ara":"Search"}<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Radar, sensor, RF…" className="mt-2 block w-full rounded-md border border-site-border bg-site-surface px-3 py-2"/></label>
      <label className="text-sm">{tr?"Durum":"State"}<select value={state} onChange={e=>setState(e.target.value as IconState)} className="mt-2 block rounded-md border border-site-border bg-site-surface p-2">{["idle","active","warning","offline"].map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="text-sm">{tr?"Boyut":"Size"} · {size}px<input type="range" min="16" max="64" value={size} onChange={e=>setSize(Number(e.target.value))} className="mt-3 block"/></label>
      <label className="text-sm">{tr?"Hız":"Speed"} · {speed}×<input type="range" min=".5" max="2" step=".25" value={speed} onChange={e=>setSpeed(Number(e.target.value))} className="mt-3 block"/></label>
    </div>
    <section><h2 className="mb-4 text-xl font-medium">Motion icons · {icons.length}</h2><div className="grid grid-cols-2 gap-px border border-site-border bg-site-border sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{icons.map(({name,category,Component})=><button key={name} onClick={()=>copy(name,'import { '+name+' } from "@/components/harvex/icons/motion-icons";\n<'+name+' size={'+size+'} state="'+state+'" speed={'+speed+'} />')} title={tr?"React kodunu kopyala":"Copy React code"} className="flex min-h-36 min-w-0 flex-col items-center justify-center gap-2 bg-site-bg p-3 hover:bg-site-muted"><Component size={size} state={state} speed={speed}/><span className="break-all text-xs">{name}</span><span className="text-[10px] text-site-faint">{copied===name?(tr?"Kopyalandı":"Copied"):category}</span></button>)}</div></section>
    <section><h2 className="mb-4 text-xl font-medium">{tr?"Teknik semboller":"Technical symbols"} · {glyphs.length}</h2><div className="obs-stage grid grid-cols-2 gap-px border border-site-border sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">{glyphs.map(([name,d])=><button key={name} onClick={()=>copy(name,'import { SymbolGlyph } from "@/components/harvex/symbols/symbols";\n<SymbolGlyph name="'+name+'" size={'+size+'} />')} className="flex min-h-28 min-w-0 flex-col items-center justify-center gap-2 border border-[var(--obs-ink)]/10 p-2 text-[var(--obs-text)] hover:bg-[var(--obs-ink)]/5"><SymbolGlyph name={name} size={size}/><span className="text-xs text-center">{d.label}</span><span className="text-[9px] opacity-60">{copied===name?(tr?"Kopyalandı":"Copied"):d.category}</span></button>)}</div></section>
    {!icons.length&&!glyphs.length&&<p>{tr?"Sonuç bulunamadı.":"No matching icons."}</p>}
    <span role="status" className="sr-only">{copied}</span>
  </div>;
}
