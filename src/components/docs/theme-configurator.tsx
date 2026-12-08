"use client";

import * as React from "react";
import { Copy, Check, Download } from "lucide-react";
import { THEME_PRESETS, parseThemeConfig, serializeThemeConfig, themeCSS, contrastRatio, type ThemeConfig, type ThemeFormat } from "@/lib/theme-config";
import { HarvexThemeScope, TacticalHero, TacticalNavigation, TacticalButton, TacticalCard, TacticalBadge, TacticalInput } from "@/components/obsidian";
import { RadarIcon, DataBusIcon, SatelliteIcon } from "@/components/harvex/icons/motion-icons";

const labels = {accent:["Vurgu","Accent"],background:["Arka plan","Background"],surface:["Yüzey","Surface"],text:["Metin","Text"],muted:["İkincil metin","Muted text"],border:["Kenar","Border"]} as const;
type ColorKey=keyof typeof labels;
export function ThemeConfigurator({locale}:{locale:"tr"|"en"}) {
  const tr=locale==="tr";
  const [config,setConfig]=React.useState<ThemeConfig>(THEME_PRESETS.steel);
  const [format,setFormat]=React.useState<ThemeFormat>("json");
  const [source,setSource]=React.useState(()=>serializeThemeConfig(THEME_PRESETS.steel,"json"));
  const [error,setError]=React.useState("");
  const [notice,setNotice]=React.useState("");
  const [initialized,setInitialized]=React.useState(false);
  const [details,setDetails]=React.useState(false);
  const [selected,setSelected]=React.useState("overview");
  const [bg,setBg]=React.useState<"grid"|"orbital"|"signal">("orbital");
  const update=(next:ThemeConfig)=>{setConfig(next);setSource(serializeThemeConfig(next,format));setError("");setNotice("");};
  const apply=()=>{try{const next=parseThemeConfig(source,format);setConfig(next);setError("");setNotice(tr?"Yapılandırma uygulandı.":"Configuration applied.");}catch(e){setError(e instanceof Error?e.message:String(e));setNotice("");}};
  const changeFormat=(f:ThemeFormat)=>{try{const next=parseThemeConfig(source,format);setConfig(next);setFormat(f);setSource(serializeThemeConfig(next,f));setError("");setNotice("");}catch(e){setError(e instanceof Error?e.message:String(e));}};
  const copy=async(value:string)=>{try{await navigator.clipboard.writeText(value);setNotice(tr?"Kopyalandı.":"Copied.");}catch{setNotice(tr?"Kopyalama başarısız.":"Copy failed.");}};
  const download=()=>{const blob=new Blob([serializeThemeConfig(config,format)],{type:"text/plain"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=`harvex-theme.${format==="yaml"?"yaml":"json"}`;link.click();URL.revokeObjectURL(url);};
  const ratio=contrastRatio(config.text,config.background);
  const items=[{id:"overview",label:"Overview",icon:<RadarIcon size={16} variant="duotone" animated={false}/>},{id:"signals",label:"Signals",icon:<DataBusIcon size={16} variant="duotone" animated={false}/>},{id:"stations",label:"Stations",icon:<SatelliteIcon size={16} variant="duotone" animated={false}/>,badge:"04"}];
  return <div className="grid min-w-0 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
    <section className="min-w-0 space-y-5 rounded-xl border border-site-border bg-site-surface p-4">
      <div><h2 className="font-medium">{tr?"Hazır temalar":"Presets"}</h2><div className="mt-3 grid grid-cols-2 gap-2">{Object.entries(THEME_PRESETS).map(([name,preset])=><button key={name} onClick={()=>update(preset)} className="flex items-center gap-2 rounded-md border border-site-border p-2 text-left text-sm capitalize hover:bg-site-muted"><span className="size-5 shrink-0 rounded border" style={{background:preset.accent,borderColor:preset.border}}/>{name}</button>)}</div></div>
      <div className="space-y-3 border-t border-site-border pt-4"><h2 className="font-medium">{tr?"Renk ve tasarım":"Color and design"}</h2>{(Object.keys(labels) as ColorKey[]).map(key=><label key={key} className="flex items-center justify-between gap-3 text-sm"><span>{labels[key][tr?0:1]}</span><span className="flex items-center gap-2"><input type="color" aria-label={labels[key][tr?0:1]} value={config[key]} onChange={e=>update({...config,[key]:e.target.value})} className="size-8 cursor-pointer rounded"/><code className="text-xs text-site-subtle">{config[key]}</code></span></label>)}
        <label className="flex items-center justify-between gap-2 text-sm">{tr?"Görünüm":"Mode"}<select value={config.mode} onChange={e=>update({...config,mode:e.target.value as ThemeConfig["mode"]})} className="rounded border border-site-border bg-site-bg p-1"><option value="dark">Dark</option><option value="light">Light</option></select></label>
        <label className="block text-sm">{tr?"Köşe yarıçapı":"Corner radius"} · {config.radius}px<input className="mt-2 block w-full accent-[var(--site-ring)]" type="range" min="0" max="24" value={config.radius} onChange={e=>update({...config,radius:Number(e.target.value)})}/></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={config.motion} onChange={e=>update({...config,motion:e.target.checked})}/>{tr?"Animasyon":"Motion"}</label>
      </div>
      <div className="space-y-2 border-t border-site-border pt-4"><div className="flex items-center justify-between"><h2 className="font-medium">{tr?"Yapılandırma":"Configuration"}</h2><select aria-label={tr?"Dosya biçimi":"Format"} className="rounded border border-site-border bg-site-bg p-1 text-sm" value={format} onChange={e=>changeFormat(e.target.value as ThemeFormat)}><option value="json">JSON</option><option value="yaml">YAML</option></select></div>
        <textarea aria-label={tr?"Tema yapılandırması":"Theme configuration"} spellCheck={false} value={source} onChange={e=>{setSource(e.target.value);setError("");setNotice("");}} rows={13} className="w-full rounded border border-site-border bg-site-code p-3 font-mono text-xs leading-5 outline-site-ring"/>
        {error&&<p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button onClick={apply} className="w-full rounded-md bg-site-fg px-3 py-2 text-sm font-medium text-site-bg">{tr?"Uygula":"Apply configuration"}</button>
        <div className="flex flex-wrap gap-2"><button onClick={()=>copy(serializeThemeConfig(config,format))} className="flex items-center gap-1 rounded border border-site-border px-2 py-2 text-xs"><Copy size={13}/>{tr?"Kopyala":"Copy"}</button><button onClick={()=>copy(themeCSS(config))} className="flex items-center gap-1 rounded border border-site-border px-2 py-2 text-xs"><Copy size={13}/>CSS</button><button onClick={download} className="flex items-center gap-1 rounded border border-site-border px-2 py-2 text-xs"><Download size={13}/>{tr?"İndir":"Download"}</button></div>
        {notice&&<p role="status" className="flex items-center gap-1 text-xs text-site-subtle"><Check size={12}/>{notice}</p>}
      </div>
    </section>
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-medium">{tr?"Canlı önizleme":"Live preview"}</h2><p className="text-xs text-site-subtle">{tr?"Metin kontrastı":"Text contrast"}: {ratio.toFixed(2)}:1 {ratio<4.5&& (tr?"· Düşük kontrast":"· Low contrast")}</p></div><label className="text-xs">{tr?"Arka plan":"Background"} <select value={bg} onChange={e=>setBg(e.target.value as typeof bg)} className="rounded border border-site-border bg-site-surface px-2 py-1"><option value="orbital">Orbital</option><option value="grid">Grid</option><option value="signal">Signal</option></select></label></div>
      <HarvexThemeScope config={config} className="obs-stage overflow-hidden rounded-xl border p-3 sm:p-5">
        <div className="space-y-4">
          <TacticalNavigation items={items} value={selected} onValueChange={setSelected}/>
          <TacticalHero eyebrow="HARVEX / CONTROL SURFACE" title={selected==="signals"?"Signal intelligence":selected==="stations"?"Orbital stations":"System observatory"} description="Live design tokens applied to real Harvex components." background={bg} animate={config.motion} actions={<><TacticalButton variant="primary" size="sm" onClick={()=>setInitialized(x=>!x)}>{initialized?"STAND DOWN":"INITIALIZE"}</TacticalButton><TacticalButton variant="outline" size="sm" onClick={()=>setDetails(x=>!x)}>{details?"HIDE DETAILS":"DETAILS"}</TacticalButton></>} visual={<div className="flex items-center justify-center"><RadarIcon size={136} variant="duotone" state={initialized?"active":"idle"} animated={config.motion&&initialized}/></div>}/>
          {details&&<p className="border border-[var(--obs-border)] p-3 font-mono text-xs" role="status">SYSTEM / {initialized?"ONLINE":"STANDBY"} · {selected.toUpperCase()} · {bg.toUpperCase()}</p>}
          <div className="grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)]"><TacticalNavigation items={items} value={selected} onValueChange={setSelected} orientation="vertical" variant="rail"/><div className="min-w-0 space-y-3"><TacticalCard classification="TELEMETRY / LIVE" code="01" className="space-y-3"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs">LINK QUALITY</span><TacticalBadge variant="nominal">NOMINAL</TacticalBadge></div><div className="font-mono text-3xl">82.4<span className="text-sm">%</span></div><div className="h-2 overflow-hidden bg-[var(--obs-border)]"><div className="h-full w-[82%] bg-[var(--obs-accent)]"/></div><TacticalInput label="STATION NAME" defaultValue="ORBITAL-04"/></TacticalCard></div></div>
          <div className="grid grid-cols-3 gap-2">{[RadarIcon,DataBusIcon,SatelliteIcon].map((Icon,i)=><div key={i} className="flex flex-col items-center gap-2 border border-[var(--obs-border)] bg-[var(--obs-surface)] p-4" style={{borderRadius:config.radius}}><Icon size={38} variant="filled" state="active" animated={config.motion}/><span className="text-[10px] text-[var(--obs-text-muted)]">NODE 0{i+1}</span></div>)}</div>
        </div>
      </HarvexThemeScope>
      <p className="text-xs text-site-subtle">{tr?"Önizleme yerel olarak değişir. YAML düz anahtar-değer eşleştirmesi destekler; önce Uygula ile doğrulayın. JSON, YAML ve CSS çıktıları kullanıma hazırdır.":"The preview is locally scoped. YAML supports a flat key-value mapping; apply to validate edits. Export JSON, YAML or CSS."}</p>
    </section>
  </div>;
}
