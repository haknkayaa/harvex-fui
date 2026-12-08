"use client";
import * as React from "react";
import Link from "next/link";
import {Search} from "lucide-react";
import {discoveryGroups,discoveryHref,filterDiscovery,type DiscoveryEntry,type DiscoveryGroup} from "@/lib/discovery-groups";
import {ComponentCardPreview} from "./component-card-preview";
import {GraphicCardPreview} from "./graphic-card-preview";
export function UnifiedCatalog({locale,entries}:{locale:"tr"|"en";entries:DiscoveryEntry[]}){
  const tr=locale==="tr";
  const [group,setGroup]=React.useState<DiscoveryGroup|"all">("all");
  const [query,setQuery]=React.useState("");
  const displayed=filterDiscovery(entries,query,group);
  return <div className="space-y-6">
    <div><label htmlFor="component-discovery-query" className="block text-sm font-medium">{tr?"Komponent ara":"Search components"}</label><div className="relative mt-2"><Search size={17} className="absolute left-3 top-3 text-site-faint"/><input id="component-discovery-query" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr?"Buton, radar, grafik, navbar…":"Button, radar, chart, navigation…"} className="w-full rounded-lg border border-site-border bg-site-surface py-2.5 pl-10 pr-3"/></div></div>
    <div role="group" aria-label={tr?"Bileşen kategorileri":"Component categories"} className="flex flex-wrap gap-2">
      <button type="button" onClick={()=>setGroup("all")} aria-pressed={group==="all"} className={`rounded-md border border-site-border px-3 py-1.5 text-xs ${group==="all"?"bg-site-fg text-site-bg":"hover:bg-site-muted"}`}>{tr?"Tümü":"All"} ({entries.length})</button>
      {discoveryGroups.map(g=><button type="button" key={g.id} onClick={()=>setGroup(g.id)} aria-pressed={group===g.id} className={`rounded-md border border-site-border px-3 py-1.5 text-xs ${group===g.id?"bg-site-fg text-site-bg":"hover:bg-site-muted"}`}>{g.title[locale]} ({entries.filter(e=>e.group===g.id).length})</button>)}
    </div>
    <p className="text-xs text-site-subtle" aria-live="polite">{displayed.length} / {entries.length} {tr?"bileşen":"components"}</p>
    {discoveryGroups.map(g=>{const items=displayed.filter(e=>e.group===g.id);return items.length?<section key={g.id} id={g.id} className="scroll-mt-28 space-y-3"><div className="flex items-center gap-2"><h2 className="font-display text-xl">{g.title[locale]}</h2><span className="font-mono text-xs text-site-faint">{items.length}</span></div>
      <div className="grid gap-3 sm:grid-cols-2">{items.map(e=><article key={e.kind+e.slug} className="group overflow-hidden rounded-xl border border-site-border hover:border-site-border-strong">
      <div className="obs-stage relative flex h-48 items-center justify-center overflow-hidden p-3" aria-hidden="true" inert>{e.kind==="interface"?<ComponentCardPreview slug={e.slug}/>:<GraphicCardPreview slug={e.slug}/>}</div>
      <Link href={discoveryHref(locale,e)} className="block space-y-2 p-3 hover:bg-site-muted"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{e.name}</h3><span className="font-mono text-[9px] tracking-wide text-site-faint">{e.kind==="graphic"?"GRAPHIC":"UI"}</span></div><p className="text-xs leading-relaxed text-site-subtle">{e.summary[locale]}</p><span className="text-xs text-site-subtle">{tr?"Detay ve kurulum ↗":"Details & install ↗"}</span></Link></article>)}</div></section>:null;})}
    {!displayed.length&&<p className="rounded-xl border border-dashed border-site-border p-6 text-sm text-site-subtle">{tr?"Sonuç bulunamadı.":"No matching components."}</p>}
  </div>;
}
