"use client";

import * as React from "react";
import { TacticalBackdrop } from "@/components/obsidian/tactical-backdrop";
import { GeographicGlobe, type GlobeMarkerSpec } from "@/components/harvex/geo/globes";
import { Graphic } from "@/components/harvex/core/graphic";
import { ScanSweep, Spin } from "@/components/harvex/core/motion";
import { Arc, DataArc, RadialTicks, SegmentedArc } from "@/components/harvex/radial/radial";
import { ParticleMorph } from "@/components/harvex/spatial/particle-morph";
import { SpectrumAnalyzer, Oscilloscope } from "@/components/harvex/scientific/signal";
import { CircularSpectrum } from "@/components/harvex/instruments/circular-spectrum";
import { DiagnosticRings } from "@/components/harvex/instruments/diagnostic-rings";
import { AntennaIcon, RadarIcon, SatelliteIcon, DataBusIcon, ProcessorIcon } from "@/components/harvex/icons/motion-icons";
import { useObsReducedMotion } from "@/components/obsidian/motion";
import type { ProceduralShape } from "@/components/harvex/spatial/builders";

const sites = [
  { id: "ist", label: "ISTANBUL", lat: 41.01, lon: 28.98, channel: "Ka-03", snr: 26.4, rate: 82 },
  { id: "lon", label: "LONDON", lat: 51.51, lon: -.13, channel: "Ku-07", snr: 21.8, rate: 67 },
  { id: "dub", label: "DUBAI", lat: 25.2, lon: 55.27, channel: "Ka-12", snr: 23.2, rate: 74 },
  { id: "hel", label: "HELSINKI", lat: 60.17, lon: 24.94, channel: "X-02", snr: 17.6, rate: 49 },
];
const frequencies = Array.from({ length: 96 }, (_, i) => 1000 * Math.pow(24, i / 95));
const spectralData = (gain: number, tick: number, channel: number) => frequencies.map((_, i) => {
  const center = 23 + channel * 10;
  return -77 + gain * .22 + 5 * Math.sin(i * 2.13 + tick * .17) + 36 * Math.exp(-Math.pow((i-center)/5,2)) + 17 * Math.exp(-Math.pow((i-center-22)/9,2));
});
function useFrameClock(run: boolean) {
  const reduced = useObsReducedMotion();
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    if (!run || reduced) return;
    const id = window.setInterval(() => { if (!document.hidden) setTick(t => (t + 1) % 3600); }, 380);
    return () => window.clearInterval(id);
  }, [run, reduced]);
  return tick;
}
const control = "obs-fui-field border border-current/20 px-3 py-2 text-xs uppercase tracking-widest transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2";
const faint = "text-[var(--obs-text-muted)]";
function Metric({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return <div className="obs-fui-metric min-w-0"><div className="text-[9px] tracking-[.17em] text-[var(--obs-text-muted)]">{label}</div><div className="mt-1 text-2xl font-light tabular-nums tracking-tight">{value}<span className="ml-1 text-[10px] text-[var(--obs-text-muted)]">{unit}</span></div></div>;
}
function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="obs-fui-section mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[.18em] text-[var(--obs-text-muted)]"><span className="h-px w-5 bg-current"/>{children}</div>;
}

/** An original composition: particle geometry and independently layered vector elements. */
export function SignatureInstrument({ shape = "torus", gain = 76, running = true, height = 390, progress }: { shape?: ProceduralShape; gain?: number; running?: boolean; height?: number; progress?: number }) {
  return <div className="obs-fui-instrument relative mx-auto w-full max-w-[570px] overflow-hidden" style={{ height }}>
    <TacticalBackdrop animate={running} density="schematic" className="opacity-60"/>
    <div className="absolute inset-0 flex items-center justify-center">
      <ParticleMorph from="sphere" to={shape} count={3800} progress={progress} height={Math.round(height * .78)} autoRotate={.22} animate={running} interactive={false} description="Particle geometry morphing between a sphere and the selected shape"/>
    </div>
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="w-[min(95%,440px)]">
        <Graphic width={400} height={400} fluid animate={running} title="Layered acquisition graphic">
          <RadialTicks r={185} start={0} end={360} count={96} length={3} tone="ink-3"/>
          <Arc r={174} start={18} end={135} tone="ink-2" weight="fine"/>
          <Arc r={174} start={198} end={315} tone="ink-2" weight="fine"/>
          <SegmentedArc r={165} start={-112} end={-21} segments={15} thickness={10} value={gain} tone="accent" partial/>
          <SegmentedArc r={165} start={28} end={77} segments={7} thickness={7} value={100 - gain} tone="warn" partial/>
          <Arc r={181} start={-110} end={-24} tone="accent" opacity={0.5} weight="fine"/>
          <DataArc r={165} start={110} end={200} value={gain} thickness={7} tone="accent"/>
          <Spin period={24}><Arc r={153} start={34} end={102} tone="accent-2"/><Arc r={153} start={214} end={282} tone="ink-3"/></Spin>
          <ScanSweep r0={140} r1={182} period={9} trail={30}/>
          <path d="M34 200h20m292 0h20M200 34v15m0 302v15" stroke="currentColor" opacity=".45"/>
        </Graphic>
      </div>
    </div>
    <div className="pointer-events-none absolute left-2 top-4 text-[9px] tracking-widest"><span className="text-[var(--obs-accent)]">01</span> / SPATIAL FIELD<br/><span className={faint}>XYZ · 3,800 PTS</span></div>
    <div className="pointer-events-none absolute bottom-4 right-2 text-right text-[9px] tracking-widest">{shape.toUpperCase()} / MORPH<br/><span className={faint}>PROCEDURAL SAMPLE</span></div>
  </div>;
}

export function OrbitalObservatory() {
  const [selected, setSelected] = React.useState(0);
  const [running, setRunning] = React.useState(true);
  const [gain, setGain] = React.useState(76);
  const tick = useFrameClock(running);
  const site = sites[selected];
  const quality = Math.max(0, Math.min(100, gain + (site.rate - 70) * .7 + 2 * Math.sin(tick / 5)));
  const markers: GlobeMarkerSpec[] = sites.map((s, i) => ({ ...s, label: s.label, pulse: running && i === selected, tone: i === selected ? "accent" : "ink-2" }));
  const db = spectralData(gain, tick, selected);
  return <div data-showcase="orbital-observatory" className="obs-fui-panel relative overflow-hidden p-3 font-mono text-[var(--obs-text)] md:p-6">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--obs-ink)]/15 pb-4">
      <div><div className="flex items-center gap-2 text-[10px] tracking-[.2em] text-[var(--obs-accent)]"><SatelliteIcon state={running ? "active" : "idle"} size={20}/> HARVEX / TELEMETRY LAB · SIMULATED</div><h2 className="mt-2 text-2xl font-light tracking-tight sm:text-4xl">Orbital link observatory</h2></div>
      <button className={control} onClick={() => setRunning(v=>!v)} aria-pressed={running}>{running ? "Pause playback" : "Resume playback"}</button>
    </header>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.85fr)_minmax(240px,1fr)]">
      <div className="relative min-w-0 border-b border-[var(--obs-ink)]/10 pt-4 lg:border-b-0 lg:border-r lg:pr-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><SectionLabel>01 / Geographic link geometry</SectionLabel><span className="text-[10px] tracking-wider">{site.lat.toFixed(2)}° N · {site.lon.toFixed(2)}°</span></div>
        <div className="relative mx-auto w-full max-w-[650px]">
          <GeographicGlobe fluid width={450} center={{ lat: 40, lon: 24 }} land="dots" markers={markers} routes={sites.filter(s=>s.id!==site.id).map(s=>({from:site.id,to:s.id,flow:running}))} animate={running} title="Geographic communication nodes"/>
        </div>
        <div className="grid grid-cols-2 gap-4 border-t border-[var(--obs-ink)]/10 py-4 sm:grid-cols-4">
          <Metric label="LINK QUALITY" value={quality.toFixed(1)} unit="%"/><Metric label="SNR" value={(site.snr+(gain-76)*.13).toFixed(1)} unit="dB"/><Metric label="CHANNEL" value={site.channel}/><Metric label="THROUGHPUT" value={(site.rate*gain/76).toFixed(0)} unit="Mb/s"/>
        </div>
      </div>
      <aside className="min-w-0 space-y-5 pt-4">
        <SectionLabel>02 / Ground station selection</SectionLabel>
        <div role="group" aria-label="Ground stations" className="divide-y divide-[var(--obs-ink)]/10 border-y border-[var(--obs-ink)]/15">
          {sites.map((s,i)=><button key={s.id} aria-pressed={i===selected} onClick={()=>setSelected(i)} className={"flex w-full items-center justify-between gap-2 px-2 py-3 text-left text-[11px] hover:bg-[var(--obs-ink)]/5 "+(i===selected?"text-[var(--obs-accent)]":"")}><AntennaIcon size={20} state={i===selected&&running?"active":"idle"}/><span className="flex-1">{s.label}</span><span>{s.channel}</span><span>{s.snr} dB</span></button>)}
        </div>
        <label className="block space-y-2 text-[10px] tracking-wider">RECEIVER GAIN <span className="float-right">{gain}%</span><input aria-label="Receiver gain" className="block w-full accent-[var(--obs-accent)]" type="range" min="20" max="100" value={gain} onChange={e=>setGain(Number(e.target.value))}/></label>
        <div className="mx-auto w-full max-w-[270px]"><DiagnosticRings fluid animate={running} channels={[{label:"LINK",value:quality,unit:"%"},{label:"GAIN",value:gain,unit:"%"},{label:"TEMP",value:42+gain*.21,unit:"°C",max:100,warn:65,alarm:85}]} label="RECEIVER"/></div>
      </aside>
    </div>
    <div className="grid gap-5 border-t border-[var(--obs-ink)]/15 pt-4 md:grid-cols-[minmax(0,1.8fr)_minmax(200px,1fr)]">
      <div className="min-w-0"><SectionLabel>03 / Live channel profile</SectionLabel><SpectrumAnalyzer fluid freq={frequencies} db={db} refLevel={0} range={90} markers={[{freq:frequencies[23+selected*10],label:site.channel}]} label="RECEIVER SPECTRUM" animate={running}/></div>
      <div className="mx-auto w-full max-w-[290px]"><CircularSpectrum fluid bins={db} floor={-90} ceiling={0} range={[1000,24000]} label="POLAR SPECTRUM" animate={running}/></div>
    </div>
  </div>;
}

export function SensorFusionStation() {
  const [shape,setShape] = React.useState<ProceduralShape>("torus");
  const [gain,setGain] = React.useState(76);
  const [running,setRunning] = React.useState(true);
  const [manual,setManual] = React.useState(false);
  const [progress,setProgress] = React.useState(60);
  const tick=useFrameClock(running);
  const traces = React.useMemo(()=>[{label:"A / RAW",values:Array.from({length:160},(_,i)=> Math.sin(i*.16+tick*.08)*gain/45),voltsPerDiv:1},{label:"B / REF",values:Array.from({length:160},(_,i)=>Math.cos(i*.13+tick*.06)*.55),voltsPerDiv:1,offset:-2,tone:"ink-2" as const}], [gain,tick]);
  return <div data-showcase="sensor-fusion" className="obs-fui-panel relative overflow-hidden p-3 font-mono text-[var(--obs-text)] md:p-6">
    <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--obs-ink)]/15 pb-4">
      <div><div className="flex items-center gap-2 text-[10px] tracking-[.18em] text-[var(--obs-accent)]"><RadarIcon size={20} state={running?"active":"idle"}/> HARVEX / SENSOR LAB · SIMULATED</div><h2 className="mt-2 text-2xl font-light sm:text-4xl">Spatial signal synthesis</h2></div>
      <button className={control} aria-pressed={running} onClick={()=>setRunning(v=>!v)}>{running?"Pause playback":"Resume playback"}</button>
    </header>
    <div className="grid lg:grid-cols-[minmax(210px,1fr)_minmax(0,2.2fr)]">
      <aside className="space-y-5 border-b border-[var(--obs-ink)]/15 py-5 lg:border-b-0 lg:border-r lg:pr-5">
        <SectionLabel>01 / Acquisition</SectionLabel>
        <div className="grid grid-cols-2 gap-4"><Metric label="POINT COUNT" value="3,800"/><Metric label="GAIN" value={String(gain)} unit="%"/><Metric label="CHANNELS" value="02"/><Metric label="MODE" value={manual?"MAN":"AUTO"}/></div>
        <SectionLabel>02 / Geometry target</SectionLabel>
        <div role="group" aria-label="Geometry target" className="grid grid-cols-2 gap-2">
          {(["torus","helix","knot","terrain"] as const).map(s=><button key={s} className={control+(shape===s?" bg-[var(--obs-accent)]/15 text-[var(--obs-accent)]":"")} aria-pressed={shape===s} onClick={()=>setShape(s)}>{s}</button>)}
        </div>
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={manual} onChange={e=>setManual(e.target.checked)}/> Manual blend</label>
        <label className="block text-[10px] tracking-wider">BLEND {progress}%<input aria-label="Morph blend" disabled={!manual} type="range" min="0" max="100" value={progress} className="mt-2 w-full accent-[var(--obs-accent)] disabled:opacity-40" onChange={e=>setProgress(Number(e.target.value))}/></label>
        <label className="block text-[10px] tracking-wider">SIGNAL GAIN {gain}%<input aria-label="Signal gain" type="range" min="20" max="100" value={gain} className="mt-2 w-full accent-[var(--obs-accent)]" onChange={e=>setGain(Number(e.target.value))}/></label>
        <div className="flex flex-wrap gap-4 text-[10px]"><span className="flex items-center gap-2"><DataBusIcon state={running?"active":"idle"} size={21}/> STREAM</span><span className="flex items-center gap-2"><ProcessorIcon state={running?"active":"idle"} size={21}/> COMPUTE</span></div>
      </aside>
      <div className="relative min-w-0 lg:pl-5">
        <div className="absolute inset-0 opacity-[.035]" style={{backgroundImage:"linear-gradient(currentColor 1px,transparent 1px),linear-gradient(90deg,currentColor 1px,transparent 1px)",backgroundSize:"28px 28px"}} aria-hidden="true"/>
        <div className="relative pt-5"><SectionLabel>03 / Reconstruction volume</SectionLabel><SignatureInstrument shape={shape} gain={gain} running={running} progress={manual?progress/100:undefined} height={440}/></div>
      </div>
    </div>
    <div className="grid gap-5 border-t border-[var(--obs-ink)]/15 pt-4 md:grid-cols-2">
      <div className="min-w-0"><SectionLabel>04 / Time domain</SectionLabel><Oscilloscope fluid traces={traces} timePerDiv={.0005} label="SENSOR ACQUISITION" animate={running}/></div>
      <div className="min-w-0"><SectionLabel>05 / Frequency domain</SectionLabel><SpectrumAnalyzer fluid freq={frequencies} db={spectralData(gain,tick,2)} refLevel={0} range={90} animate={running}/></div>
    </div>
  </div>;
}

/** Lightweight, real-component preview; no screenshot or animation loop is needed. */
export function ShowcaseThumbnail({ slug }: { slug: "orbital-observatory" | "sensor-fusion" }) {
  const orbital = slug === "orbital-observatory";
  return <div data-live-preview={slug} className="obs-stage flex h-full flex-col overflow-hidden p-[3%] font-mono text-[var(--obs-text)]">
    <div className="flex items-center justify-between border-b border-current/15 pb-[2%] text-[clamp(6px,1vw,11px)] tracking-wider">
      <span>HARVEX / {orbital ? "ORBITAL LINK" : "SENSOR FUSION"}</span><span className="text-[var(--obs-accent)]">● SIMULATION</span>
    </div>
    <div className="grid min-h-0 flex-1 grid-cols-[2fr_1fr] gap-[4%] pt-[2%]">
      <div className="relative min-h-0 overflow-hidden">
        {orbital ? <GeographicGlobe fluid width={380} center={{lat:40,lon:24}} land="dots" markers={sites.map(s=>({...s,tone:s.id==="ist"?"accent":"ink-2"}))} routes={sites.slice(1).map(s=>({from:"ist",to:s.id,flow:false}))} animate={false}/> :
        <Graphic fluid width={320} height={320} animate={false} title="Spatial reconstruction preview">
          <RadialTicks r={150} count={96} length={3} tone="ink-3"/>
          <SegmentedArc r={138} start={20} end={145} segments={18} thickness={3} value={76} tone="accent"/>
          <Arc r={138} start={190} end={335} tone="ink-2"/>
          {Array.from({length:38},(_,i)=>{const a=i*Math.PI*2/38; return <ellipse key={i} cx={160+71*Math.cos(a)} cy={160+36*Math.sin(a)} rx={23} ry={45} transform={`rotate(${i*360/38} ${160+71*Math.cos(a)} ${160+36*Math.sin(a)})`} fill="none" stroke="var(--obs-accent)" opacity=".32" strokeWidth=".8" strokeDasharray="1 3"/>})}
        </Graphic>}
      </div>
      <div className="space-y-[5%] border-l border-current/15 pl-[9%] text-[clamp(6px,1vw,11px)]">
        <span className="text-[var(--obs-text-muted)]">{orbital?"GROUND NODES":"ACQUISITION"}</span>
        {(orbital?sites.map(s=>s.label):["POINTS 3,800","GAIN 76%","CHANNELS 02","MODE AUTO"]).map(x=><div className="border-b border-current/10 py-[3%]" key={x}>{x}</div>)}
        <div className="w-full max-w-[125px]"><DiagnosticRings fluid animate={false} channels={[{label:"LINK",value:83,unit:"%"},{label:"GAIN",value:76,unit:"%"}]} label="STATUS"/></div>
      </div>
    </div>
    <div className="h-[26%] overflow-hidden border-t border-current/15"><SpectrumAnalyzer fluid freq={frequencies} db={spectralData(76,0,2)} refLevel={0} range={90} animate={false}/></div>
  </div>;
}
