import * as React from "react";
import * as G from "@/components/harvex/geometry/geometry";
import { TechSymbol } from "@/components/harvex/symbols/symbols";
import { SYMBOL_CATEGORIES, SYMBOLS, type SymbolCategory } from "@/components/harvex/symbols/glyphs";
import type { AtlasEntry, ParamValues } from "../types";
import { Stage } from "./radial";

const n = (p: ParamValues, k: string) => Number(p[k]);
const b = (p: ParamValues, k: string) => Boolean(p[k]);
const s = (p: ParamValues, k: string) => String(p[k]);

const wrap = (body: string, w = 240, h = 160) => `import { Graphic } from "@/components/harvex/core/graphic";
import * as G from "@/components/harvex/geometry/geometry";

export function Example() {
  return (
    <Graphic width={${w}} height={${h}}>
${body}
    </Graphic>
  );
}`;

const reg = "graphics-geometry";
const H = 160;

export const frameEntries: AtlasEntry[] = [
  {
    slug: "technical-line", name: "TechnicalLine", category: "frames", registry: reg,
    summary: { tr: "Uç tipleri ve etiketi olan teknik çizgi.", en: "Technical line with end caps and a label." },
    params: [
      { key: "startCap", label: "Start", type: "select", options: ["none", "tick", "dot", "arrow", "open-arrow", "ring", "bar"], default: "ring" },
      { key: "endCap", label: "End", type: "select", options: ["none", "tick", "dot", "arrow", "open-arrow", "ring", "bar"], default: "arrow" },
    ],
    render: (p, c) => (
      <Stage c={c} h={H}>
        {[40, 80, 120].map((y, i) => (
          <G.TechnicalLine key={y} x1={24} y1={y} x2={216} y2={y - 14 + i * 14} startCap={s(p, "startCap") as G.LineCap} endCap={s(p, "endCap") as G.LineCap} label={["FEED 01", "RETURN", "BYPASS"][i]} dash={i === 2 ? "3 2" : undefined} tone={i === 1 ? "accent" : "ink-2"} />
        ))}
      </Stage>
    ),
    code: (p) => wrap(`      <G.TechnicalLine x1={24} y1={80} x2={216} y2={80} startCap="${p.startCap}" endCap="${p.endCap}" label="RETURN" />`),
  },
  {
    slug: "measurement-line", name: "MeasurementLine", category: "frames", registry: reg,
    summary: { tr: "Uzatma çizgili, değer boşluklu mühendislik ölçüsü.", en: "Engineering dimension with extension lines and a value gap." },
    params: [
      { key: "offset", label: "Offset", type: "number", min: -30, max: 30, default: 14 },
      { key: "cap", label: "Cap", type: "select", options: ["tick", "arrow", "open-arrow"], default: "tick" },
    ],
    render: (p, c) => (
      <Stage c={c} h={H}>
        <rect x={50} y={60} width={140} height={60} fill="none" stroke="var(--hx-ink,#E6E9EE)" strokeOpacity={0.35} strokeWidth={0.75} />
        <G.MeasurementLine x1={50} y1={60} x2={190} y2={60} offset={-n(p, "offset")} unit=" mm" value={142.5} cap={s(p, "cap") as "tick"} />
        <G.MeasurementLine x1={190} y1={60} x2={190} y2={120} offset={-n(p, "offset")} unit=" mm" value={60.2} cap={s(p, "cap") as "tick"} />
      </Stage>
    ),
    code: (p) => wrap(`      <G.MeasurementLine x1={50} y1={60} x2={190} y2={60} offset={${-n(p, "offset")}} value={142.5} unit=" mm" cap="${p.cap}" />`),
  },
  {
    slug: "frames", name: "OpenFrame · BrokenFrame · ChamferedFrame", category: "frames", registry: reg,
    summary: { tr: "Üç farklı çerçeve kurgusu: ima edilen, kesintili ve pahlı.", en: "Three frame constructions: implied, interrupted and chamfered." },
    params: [
      { key: "double", label: "Double corners", type: "boolean", default: true },
      { key: "chamfer", label: "Chamfer", type: "number", min: 0, max: 24, default: 10 },
    ],
    render: (p, c) => (
      <Stage c={c} h={H}>
        <G.OpenFrame x={10} y={20} width={64} height={120} sideTicks double={b(p, "double")} />
        <G.BrokenFrame x={88} y={20} width={64} height={120} gaps={[{ side: "top", at: 0.12, length: 34, label: "SEC" }, { side: "right", at: 0.6, length: 20 }]} />
        <G.ChamferedFrame x={166} y={20} width={64} height={120} chamfer={[0, n(p, "chamfer"), 0, n(p, "chamfer")]} inset={4} tab={{ at: 0.2, width: 22 }} />
      </Stage>
    ),
    code: (p) => wrap(`      <G.OpenFrame x={10} y={20} width={64} height={120} sideTicks double={${p.double}} />
      <G.BrokenFrame x={88} y={20} width={64} height={120} gaps={[{ side: "top", at: 0.12, length: 34, label: "SEC" }]} />
      <G.ChamferedFrame x={166} y={20} width={64} height={120} chamfer={[0, ${p.chamfer}, 0, ${p.chamfer}]} inset={4} tab={{ at: 0.2, width: 22 }} />`),
  },
  {
    slug: "technical-callout", name: "TechnicalCallout", category: "frames", registry: reg,
    summary: { tr: "Bağlantı çizgili başlık, değer ve not açıklaması.", en: "Leader-linked title, value and note annotation." },
    params: [{ key: "anchor", label: "Anchor", type: "select", options: ["ring", "dot", "cross", "none"], default: "ring" }],
    render: (p, c) => (
      <Stage c={c} h={H}>
        <G.Crosshair x={70} y={100} size={14} variant="circle" tone="ink-3" />
        <G.TechnicalCallout x={70} y={100} elbow={[120, 46]} shelf={90} title="NODE 14 · THERMAL" value="72.4 °C" note="Δ +1.8 / 60 s" anchor={s(p, "anchor") as "ring"} />
      </Stage>
    ),
    code: (p) => wrap(`      <G.TechnicalCallout x={70} y={100} elbow={[120, 46]} shelf={90} title="NODE 14 · THERMAL" value="72.4 °C" note="Δ +1.8 / 60 s" anchor="${p.anchor}" />`),
  },
  {
    slug: "grids", name: "GeometryGrid · DotMatrix · HexGrid", category: "frames", registry: reg,
    summary: { tr: "Çizgi, nokta ve altıgen referans ızgaraları; veri kodlamalı.", en: "Line, dot and hex reference grids with optional data encoding." },
    params: [
      { key: "cell", label: "Cell", type: "number", min: 4, max: 20, default: 8 },
      { key: "crosses", label: "Crosses", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <Stage c={c} h={H}>
        <G.GeometryGrid x={8} y={20} width={72} height={120} cell={n(p, "cell")} major={4} crosses={b(p, "crosses")} />
        <G.DotMatrix x={92} y={22} width={60} height={116} spacing={n(p, "cell") * 0.8} r={0.9} value={(i, j) => 0.5 + 0.5 * Math.sin(i * 0.7) * Math.cos(j * 0.4)} />
        <G.HexGrid x={162} y={20} width={72} height={120} size={n(p, "cell") * 0.9} value={(i, j) => ((i * 7 + j * 3) % 9) / 9 > 0.6 ? ((i * 7 + j * 3) % 9) / 9 : 0} />
      </Stage>
    ),
    code: (p) => wrap(`      <G.GeometryGrid x={8} y={20} width={72} height={120} cell={${p.cell}} major={4} crosses={${p.crosses}} />
      <G.DotMatrix x={92} y={22} width={60} height={116} spacing={${n(p, "cell") * 0.8}} value={(i, j) => density[j][i]} />
      <G.HexGrid x={162} y={20} width={72} height={120} size={${n(p, "cell") * 0.9}} value={(i, j) => load[j][i]} />`),
  },
  {
    slug: "markers", name: "ReferenceMarker · Crosshair · RegistrationMark", category: "frames", registry: reg,
    summary: { tr: "Datum, hedef, nişangah ve baskı kayıt işaretleri.", en: "Datum, target, crosshair and print registration marks." },
    params: [{ key: "size", label: "Size", type: "number", min: 4, max: 16, default: 8 }],
    render: (p, c) => {
      const z = n(p, "size");
      return (
        <Stage c={c} h={H}>
          {(["datum", "triangle", "square", "target"] as const).map((v, i) => (
            <G.ReferenceMarker key={v} x={30 + i * 56} y={52} size={z} variant={v} label={["A", "B", "C", "D"][i]} tone={i === 0 ? "accent" : "ink"} />
          ))}
          {(["gap", "circle", "fine", "bracket"] as const).map((v, i) => (
            <G.Crosshair key={v} x={30 + i * 56} y={112} size={z * 1.6} variant={v} />
          ))}
          <G.RegistrationMark x={226} y={140} size={z} />
        </Stage>
      );
    },
    code: (p) => wrap(`      <G.ReferenceMarker x={30} y={52} size={${p.size}} variant="datum" label="A" />
      <G.Crosshair x={30} y={112} size={${n(p, "size") * 1.6}} variant="circle" />
      <G.RegistrationMark x={226} y={140} size={${p.size}} />`),
  },
  {
    slug: "axes-rulers", name: "CoordinateAxis · ScaleRuler · AlignmentGuide", category: "frames", registry: reg,
    summary: { tr: "Ölçek eksenleri, milimetrik cetvel ve hizalama kılavuzları.", en: "Scale axes, millimetric ruler and construction guides." },
    params: [{ key: "units", label: "Ruler units", type: "number", min: 2, max: 20, default: 10 }],
    render: (p, c) => (
      <Stage c={c} h={H}>
        <G.CoordinateAxis at={110} range={[30, 220]} domain={[0, 400]} label="FREQ HZ" />
        <G.CoordinateAxis orientation="left" at={30} range={[110, 20]} domain={[-40, 0]} ticks={4} label="dB" />
        <G.ScaleRuler x={30} y={140} length={190} units={n(p, "units")} unitLabel="cm" />
        <G.AlignmentGuide orientation="horizontal" at={46} from={30} to={210} label="REF −12" />
      </Stage>
    ),
    code: (p) => wrap(`      <G.CoordinateAxis at={110} range={[30, 220]} domain={[0, 400]} label="FREQ HZ" />
      <G.ScaleRuler x={30} y={140} length={190} units={${p.units}} unitLabel="cm" />
      <G.AlignmentGuide orientation="horizontal" at={46} from={30} to={210} label="REF −12" />`),
  },
  {
    slug: "vectors-connectors", name: "VectorArrow · ConnectorPath", category: "frames", registry: reg,
    summary: { tr: "Vektör okları ve düz/dik/kavisli bağlantı yolları.", en: "Vector arrows and straight / orthogonal / curved connectors." },
    params: [
      { key: "routing", label: "Routing", type: "select", options: ["orthogonal", "curved", "straight"], default: "orthogonal" },
      { key: "flow", label: "Flow", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <Stage c={c} h={H}>
        <G.ConnectorPath points={[[20, 30], [90, 30], [140, 90], [210, 90]]} routing={s(p, "routing") as "orthogonal"} flow={b(p, "flow")} />
        <G.ConnectorPath points={[[20, 130], [120, 60], [210, 130]]} routing={s(p, "routing") as "orthogonal"} tone="ink-3" dash="2 2" />
        {[0, 1, 2, 3].map((i) => (
          <G.VectorArrow key={i} x={40 + i * 52} y={150} angle={20 + i * 22} length={14 + i * 4} head={i % 2 ? "open" : "solid"} tone={i === 3 ? "accent" : "ink-2"} />
        ))}
      </Stage>
    ),
    code: (p) => wrap(`      <G.ConnectorPath points={[[20, 30], [90, 30], [140, 90], [210, 90]]} routing="${p.routing}" flow={${p.flow}} />
      <G.VectorArrow x={40} y={150} angle={42} length={18} head="solid" />`),
  },
];

const symReg = "graphics-symbols";

export const symbolEntries: AtlasEntry[] = SYMBOL_CATEGORIES.map((cat: SymbolCategory) => {
  const names = Object.keys(SYMBOLS).filter((k) => SYMBOLS[k].category === cat);
  return {
    slug: `symbols-${cat}`,
    name: `Symbols · ${cat}`,
    category: "symbols",
    registry: symReg,
    summary: { tr: `${names.length} özgün ${cat} sembolü.`, en: `${names.length} original ${cat} symbols.` },
    params: [{ key: "labels", label: "Labels", type: "boolean", default: false }],
    render: (p, c) => {
      const cols = 4;
      const rows = Math.ceil(names.length / cols);
      return (
        <Stage c={c} h={Math.max(120, rows * 56 + 8)}>
          {names.map((name, i) => (
            <TechSymbol key={name} name={name} x={30 + (i % cols) * 60} y={30 + Math.floor(i / cols) * 56} size={26} label={b(p, "labels") ? SYMBOLS[name].label : undefined} labelPosition="below" tone={i === 0 ? "accent" : "ink"} />
          ))}
        </Stage>
      );
    },
    code: () => `import { Graphic } from "@/components/harvex/core/graphic";
import { TechSymbol, SymbolGlyph } from "@/components/harvex/symbols/symbols";

// Inside any Graphic:
<Graphic width={120} height={40}>
${names.slice(0, 3).map((nm, i) => `  <TechSymbol name="${nm}" x={${20 + i * 40}} y={20} size={24} />`).join("\n")}
</Graphic>

// Standalone, inline with HTML:
<SymbolGlyph name="${names[0]}" size={20} />`,
  };
});
