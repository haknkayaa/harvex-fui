"use client";
import * as React from "react";
import { TacticalNavigation, CinematicBackground, TacticalHero, TacticalButton } from "@/components/obsidian";
import { RadarIcon, SatelliteIcon, DataBusIcon } from "@/components/harvex/icons/motion-icons";

const items=[{id:"overview",label:"Overview",icon:<RadarIcon size={15} variant="duotone" animated={false}/>},{id:"signal",label:"Signal",icon:<DataBusIcon size={15} variant="duotone" animated={false}/>},{id:"station",label:"Station",icon:<SatelliteIcon size={15} variant="duotone" animated={false}/>,badge:"04"}];
export function CinematicDemo({slug,compact=false}:{slug:string;compact?:boolean}){
  const [orientation,setOrientation]=React.useState<"horizontal"|"vertical">("horizontal");
  const [variant,setVariant]=React.useState<"line"|"filled"|"rail">("filled");
  const [background,setBackground]=React.useState<"grid"|"orbital"|"signal">("orbital");
  const [running,setRunning]=React.useState(true);
  const [selected,setSelected]=React.useState("overview");
  const [count,setCount]=React.useState(0);
  const selectStyle="rounded border border-[var(--obs-border)] bg-[var(--obs-surface)] px-2 py-1.5 text-xs";
  if(slug==="navigation")return <div className="w-full max-w-xl space-y-3">
    {!compact&&<div className="flex flex-wrap gap-2"><label className="text-xs">Orientation <select className={selectStyle} value={orientation} onChange={e=>setOrientation(e.target.value as typeof orientation)}><option>horizontal</option><option>vertical</option></select></label><label className="text-xs">Variant <select className={selectStyle} value={variant} onChange={e=>setVariant(e.target.value as typeof variant)}><option>filled</option><option>line</option><option>rail</option></select></label></div>}
    <TacticalNavigation items={items} value={selected} onValueChange={setSelected} orientation={compact?"horizontal":orientation} variant={variant}/>
    {compact?<div className="max-w-44"><TacticalNavigation items={items.slice(0,2)} orientation="vertical" variant="rail" value={selected} onValueChange={setSelected}/></div>:<p className="text-xs text-[var(--obs-text-muted)]">Current view: {selected}</p>}
  </div>;
  return <div className="w-full min-w-0 space-y-3">
    {!compact&&<div className="flex flex-wrap gap-2"><label className="text-xs">Background <select className={selectStyle} value={background} onChange={e=>setBackground(e.target.value as typeof background)}><option>orbital</option><option>grid</option><option>signal</option></select></label><button type="button" className={selectStyle} onClick={()=>setRunning(x=>!x)}>{running?"Pause":"Play"}</button></div>}
    {slug==="hero"?<TacticalHero title="Signal intelligence" description={compact?undefined:"Monitor your network with a modular control surface."} background={background} animate={running} className={compact?"[&_h2]:!text-xl [&>div:nth-child(2)]:!py-4":""} actions={!compact&&<TacticalButton size="sm" variant="primary" onClick={()=>setCount(x=>x+1)}>{count?"INITIALIZED":"INITIALIZE"}</TacticalButton>} visual={!compact&&<RadarIcon size={104} variant="duotone" state="active" animated={running}/>}/>:
    <div className="relative h-40 overflow-hidden border border-[var(--obs-border)] bg-[var(--obs-bg)]"><CinematicBackground variant={background} animate={running}/><div className="relative flex h-full items-center p-5 font-mono text-xs tracking-widest">SYSTEM / {background.toUpperCase()}</div></div>}
  </div>;
}
