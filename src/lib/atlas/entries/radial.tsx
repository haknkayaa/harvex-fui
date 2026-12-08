import * as React from "react";
import { Graphic } from "@/components/harvex/core/graphic";
import * as R from "@/components/harvex/radial/radial";
import type { AtlasCommon, AtlasEntry, ParamValues } from "../types";

const n = (p: ParamValues, k: string) => Number(p[k]);
const b = (p: ParamValues, k: string) => Boolean(p[k]);
const s = (p: ParamValues, k: string) => String(p[k]);

/** 240-unit stage shared by primitive entries. */
export function Stage({ c, w = 240, h, children }: { c: AtlasCommon; w?: number; h?: number; children: React.ReactNode }) {
  return (
    <Graphic width={w} height={h ?? w} size={c.size} accent={c.accent} monochrome={c.monochrome} strokeScale={c.strokeScale} animate={c.animate}>
      {children}
    </Graphic>
  );
}

/** Faint drafting context so a primitive reads in situ, not in a void. */
const Context = () => <R.RadialGrid r0={14} r1={112} rings={4} spokes={12} tone="ink-5" />;

const wrap = (body: string) => `import { Graphic } from "@/components/harvex/core/graphic";
import * as R from "@/components/harvex/radial/radial";

export function Example() {
  return (
    <Graphic width={240}>
${body}
    </Graphic>
  );
}`;

const reg = "graphics-radial";

export const radialEntries: AtlasEntry[] = [
  {
    slug: "radial-grid", name: "RadialGrid", category: "radial", registry: reg,
    summary: { tr: "Halka ve kollardan oluşan polar referans ızgarası.", en: "Polar reference grid of rings and spokes." },
    params: [
      { key: "rings", label: "Rings", type: "number", min: 1, max: 12, default: 6 },
      { key: "spokes", label: "Spokes", type: "number", min: 2, max: 72, default: 24 },
      { key: "span", label: "Span °", type: "number", min: 30, max: 360, step: 10, default: 360 },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <R.RadialGrid r0={16} r1={110} rings={n(p, "rings")} spokes={n(p, "spokes")} start={-n(p, "span") / 2} end={n(p, "span") / 2} ringDash="1 2" tone="ink-3" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.RadialGrid r0={16} r1={110} rings={${p.rings}} spokes={${p.spokes}} start={${-n(p, "span") / 2}} end={${n(p, "span") / 2}} ringDash="1 2" />`),
  },
  {
    slug: "arc", name: "Arc", category: "radial", registry: reg,
    summary: { tr: "Uç işaretli, kesikli olabilen temel yay.", en: "Base arc with optional dash and end terminations." },
    params: [
      { key: "start", label: "Start °", type: "number", min: -180, max: 180, default: -120 },
      { key: "end", label: "End °", type: "number", min: -180, max: 360, default: 120 },
      { key: "ends", label: "Ends", type: "select", options: ["none", "tick", "dot", "tick-in", "tick-out"], default: "tick" },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <Context />
        <R.Arc r={100} start={n(p, "start")} end={n(p, "end")} ends={s(p, "ends") as R.ArcProps["ends"]} endLength={6} tone="ink" weight="light" />
        <R.Arc r={86} start={n(p, "start") + 20} end={n(p, "end") - 20} dash="2 3" tone="accent" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.Arc r={100} start={${p.start}} end={${p.end}} ends="${p.ends}" endLength={6} weight="light" />\n      <R.Arc r={86} start={${n(p, "start") + 20}} end={${n(p, "end") - 20}} dash="2 3" tone="accent" />`),
  },
  {
    slug: "arc-track", name: "ArcTrack", category: "radial", registry: reg,
    summary: { tr: "Veri yayının içinde koştuğu çerçeveli kanal.", en: "Outlined channel a data arc runs in." },
    params: [
      { key: "thickness", label: "Thickness", type: "number", min: 2, max: 30, default: 12 },
      { key: "fill", label: "Fill", type: "select", options: ["none", "hatch", "ink-5", "accent-3"], default: "hatch" },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <Context />
        <R.ArcTrack r={96} thickness={n(p, "thickness")} start={-130} end={130} fill={s(p, "fill")} tone="ink-2" />
        <R.ArcTrack r={70} thickness={n(p, "thickness") / 2} start={-90} end={200} tone="ink-3" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.ArcTrack r={96} thickness={${p.thickness}} start={-130} end={130} fill="${p.fill}" />`),
  },
  {
    slug: "data-arc", name: "DataArc", category: "radial", registry: reg,
    summary: { tr: "Değer bağlı, öncü işaretli dolgu yayı; iki kutuplu olabilir.", en: "Value-bound fill arc with a leading index; supports bipolar origins." },
    params: [
      { key: "value", label: "Value", type: "number", min: 0, max: 100, default: 68 },
      { key: "origin", label: "Origin", type: "number", min: 0, max: 100, default: 0 },
      { key: "thickness", label: "Thickness", type: "number", min: 1, max: 20, default: 6 },
      { key: "direction", label: "Direction", type: "select", options: ["cw", "ccw"], default: "cw" },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <Context />
        <R.DegreeScale r={112} start={-120} end={120} valueRange={[0, 100]} major={20} mid={10} minor={2} orientation="in" labelOffset={4} format={(v) => String(v)} />
        <R.DataArc r={86} value={n(p, "value")} origin={n(p, "origin")} thickness={n(p, "thickness")} direction={s(p, "direction") as R.Direction} />
        <R.CenterReadout value={n(p, "value")} unit="%" label="LOAD" size={24} />
      </Stage>
    ),
    code: (p) => wrap(`      <R.DegreeScale r={112} start={-120} end={120} valueRange={[0, 100]} major={20} mid={10} minor={2} />\n      <R.DataArc r={86} value={${p.value}} origin={${p.origin}} thickness={${p.thickness}} direction="${p.direction}" />\n      <R.CenterReadout value={${p.value}} unit="%" label="LOAD" />`),
  },
  {
    slug: "segmented-arc", name: "SegmentedArc", category: "radial", registry: reg,
    summary: { tr: "Kademeli segment dolgu, uyarı eşiği ve kısmi segment.", en: "Stepped segment fill with warning threshold and partial segment." },
    params: [
      { key: "value", label: "Value", type: "number", min: 0, max: 100, default: 74 },
      { key: "segments", label: "Segments", type: "number", min: 6, max: 80, default: 36 },
      { key: "warnAt", label: "Warn at", type: "number", min: 0, max: 100, default: 80 },
      { key: "partial", label: "Partial", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <Context />
        <R.SegmentedArc r={98} thickness={12} segments={n(p, "segments")} value={n(p, "value")} warnAt={n(p, "warnAt")} partial={b(p, "partial")} />
        <R.SegmentedArc r={78} thickness={4} segments={n(p, "segments") * 2} gap={0.8} value={n(p, "value") * 0.7} tone="ink-2" />
        <R.CenterReadout value={n(p, "value")} size={24} label="OUTPUT" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.SegmentedArc r={98} thickness={12} segments={${p.segments}} value={${p.value}} warnAt={${p.warnAt}} partial={${p.partial}} />`),
  },
  {
    slug: "segment-ring", name: "SegmentRing", category: "radial", registry: reg,
    summary: { tr: "Pay ve radyal dolgu derinliği veriye bağlı segment halkası.", en: "Segment ring with data-driven shares and radial fill depth." },
    params: [{ key: "labels", label: "Labels", type: "boolean", default: true }],
    render: (p, c) => (
      <Stage c={c}>
        <Context />
        <R.SegmentRing r={92} thickness={16} gap={2.5} labels={b(p, "labels")} labelOffset={10} segments={[
          { share: 3, value: 0.8, label: "CORE", tone: "accent" }, { share: 1.5, value: 0.4, label: "I/O" }, { share: 2, value: 0.62, label: "MEM" },
          { share: 1, value: 0.95, label: "DMA", tone: "warn" }, { share: 2.5, value: 0.3, label: "BUS" }, { share: 1, label: "SPR" },
        ]} />
      </Stage>
    ),
    code: (p) => wrap(`      <R.SegmentRing r={92} thickness={16} labels={${p.labels}} segments={[\n        { share: 3, value: 0.8, label: "CORE", tone: "accent" },\n        { share: 1.5, value: 0.4, label: "I/O" },\n        { share: 1, value: 0.95, label: "DMA", tone: "warn" },\n        { share: 1, label: "SPR" },\n      ]} />`),
  },
  {
    slug: "dashed-ring", name: "DashedRing", category: "radial", registry: reg,
    summary: { tr: "Yaya tam oturan, eşit bölünmüş kesikli halka.", en: "Dashed ring with dashes tiled evenly around the arc." },
    params: [
      { key: "dash", label: "Dash", type: "number", min: 0.4, max: 20, step: 0.2, default: 2 },
      { key: "gap", label: "Gap", type: "number", min: 0.5, max: 20, step: 0.5, default: 3 },
    ],
    render: (p, c) => (
      <Stage c={c}>
        {[110, 96, 82, 64].map((r, i) => (
          <R.DashedRing key={r} r={r} dash={n(p, "dash") * (i + 1) * 0.6} gap={n(p, "gap")} tone={i === 1 ? "accent" : "ink-3"} weight={i === 1 ? "light" : "fine"} />
        ))}
      </Stage>
    ),
    code: (p) => wrap(`      <R.DashedRing r={96} dash={${p.dash}} gap={${p.gap}} tone="accent" />`),
  },
  {
    slug: "fragmented-ring", name: "FragmentedRing", category: "radial", registry: reg,
    summary: { tr: "Deterministik, farklı uzunluk ve kalınlıkta kırık halka.", en: "Deterministic broken ring with varied lengths, weights and offsets." },
    params: [
      { key: "seed", label: "Seed", type: "number", min: 1, max: 99, default: 7 },
      { key: "fragments", label: "Fragments", type: "number", min: 2, max: 30, default: 11 },
      { key: "coverage", label: "Coverage", type: "number", min: 0.1, max: 0.95, step: 0.05, default: 0.65 },
      { key: "varied", label: "Varied", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <Stage c={c}>
        {[112, 98, 84, 66, 48].map((r, i) => (
          <R.FragmentedRing key={r} r={r} seed={n(p, "seed") + i} fragments={n(p, "fragments") - i} coverage={n(p, "coverage")} varied={b(p, "varied")} tone={i === 2 ? "accent" : i % 2 ? "ink-3" : "ink-2"} />
        ))}
      </Stage>
    ),
    code: (p) => wrap(`      <R.FragmentedRing r={98} seed={${p.seed}} fragments={${p.fragments}} coverage={${p.coverage}} varied={${p.varied}} />`),
  },
  {
    slug: "concentric-rings", name: "ConcentricRings", category: "radial", registry: reg,
    summary: { tr: "Doğrusal veya geometrik aralıklı eş merkezli halkalar.", en: "Concentric rings with linear or geometric spacing." },
    params: [
      { key: "count", label: "Count", type: "number", min: 2, max: 24, default: 9 },
      { key: "progression", label: "Progression", type: "select", options: ["linear", "geometric"], default: "geometric" },
      { key: "fade", label: "Fade", type: "boolean", default: true },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <R.ConcentricRings r0={10} r1={112} count={n(p, "count")} progression={s(p, "progression") as "linear"} fade={b(p, "fade")} alternate="1 2" tone="ink-2" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.ConcentricRings r0={10} r1={112} count={${p.count}} progression="${p.progression}" fade={${p.fade}} alternate="1 2" />`),
  },
  {
    slug: "degree-scale", name: "DegreeScale", category: "radial", registry: reg,
    summary: { tr: "Üç kademeli çentik ve etiketli hassas açı skalası.", en: "Precision scale with three tick tiers and labels." },
    params: [
      { key: "major", label: "Major", type: "number", min: 10, max: 90, step: 5, default: 30 },
      { key: "mid", label: "Mid", type: "number", min: 1, max: 30, default: 10 },
      { key: "minor", label: "Minor", type: "number", min: 1, max: 10, default: 2 },
      { key: "labelMode", label: "Labels", type: "select", options: ["upright", "radial"], default: "radial" },
      { key: "orientation", label: "Orientation", type: "select", options: ["in", "out"], default: "in" },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <R.DegreeScale r={s(p, "orientation") === "in" ? 110 : 92} major={n(p, "major")} mid={n(p, "mid")} minor={n(p, "minor")} labelMode={s(p, "labelMode") as "radial"} orientation={s(p, "orientation") as "in"} />
        <R.Arc r={s(p, "orientation") === "in" ? 111 : 91} tone="ink-4" weight="hair" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.DegreeScale r={110} major={${p.major}} mid={${p.mid}} minor={${p.minor}} labelMode="${p.labelMode}" orientation="${p.orientation}" />`),
  },
  {
    slug: "radial-ticks", name: "RadialTicks", category: "radial", registry: reg,
    summary: { tr: "Ana/ara vurgulu genel amaçlı radyal çentikler.", en: "General radial ticks with major emphasis." },
    params: [
      { key: "count", label: "Count", type: "number", min: 12, max: 360, default: 120 },
      { key: "every", label: "Major every", type: "number", min: 2, max: 30, default: 10 },
      { key: "orientation", label: "Orientation", type: "select", options: ["in", "out", "center"], default: "center" },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <R.RadialTicks r={104} count={n(p, "count")} every={n(p, "every")} length={4} majorLength={10} orientation={s(p, "orientation") as "in"} majorTone="ink" />
        <R.RadialTicks r={76} count={Math.round(n(p, "count") / 2)} length={2} start={-90} end={90} tone="accent" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.RadialTicks r={104} count={${p.count}} every={${p.every}} length={4} majorLength={10} orientation="${p.orientation}" />`),
  },
  {
    slug: "polar-grid", name: "PolarGrid", category: "radial", registry: reg,
    summary: { tr: "Değer halkaları ve eksen etiketleriyle polar veri ızgarası.", en: "Polar data grid with value rings and labelled axes." },
    params: [{ key: "polygonal", label: "Polygonal", type: "boolean", default: true }],
    render: (p, c) => (
      <Stage c={c}>
        <R.PolarGrid r={88} polygonal={b(p, "polygonal")} axes={["THRUST", "YAW", "PITCH", "ROLL", "TEMP", "FLOW"]} tone="ink-3" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.PolarGrid r={88} polygonal={${p.polygonal}} axes={["THRUST", "YAW", "PITCH", "ROLL", "TEMP", "FLOW"]} />`),
  },
  {
    slug: "radial-markers", name: "RadialMarkers", category: "radial", registry: reg,
    summary: { tr: "Açıya bağlı üçgen, nokta, çubuk, elmas ve halka işaretler.", en: "Angle-bound triangle, dot, bar, diamond and ring markers." },
    params: [{ key: "orientation", label: "Orientation", type: "select", options: ["out", "in"], default: "out" }],
    render: (p, c) => (
      <Stage c={c}>
        <R.Arc r={92} tone="ink-3" />
        <R.RadialMarkers r={92} orientation={s(p, "orientation") as "out"} size={5} markers={[
          { angle: 0, shape: "tri", label: "N" }, { angle: 60, shape: "dot", label: "R2", tone: "ink" }, { angle: 120, shape: "bar", label: "B", tone: "ink-2" },
          { angle: 190, shape: "diamond", label: "D4", tone: "warn" }, { angle: 250, shape: "ring", label: "R" }, { angle: 300, shape: "notch", tone: "ink" },
        ]} />
      </Stage>
    ),
    code: (p) => wrap(`      <R.RadialMarkers r={92} orientation="${p.orientation}" markers={[\n        { angle: 0, shape: "tri", label: "N" },\n        { angle: 190, shape: "diamond", label: "D4", tone: "warn" },\n      ]} />`),
  },
  {
    slug: "radial-pointer", name: "RadialPointer", category: "radial", registry: reg,
    summary: { tr: "İğne, kama, çizgi, çentik, şerit ve bölünmüş ibreler.", en: "Needle, wedge, line, notch, chevron and split pointers." },
    params: [
      { key: "value", label: "Value", type: "number", min: 0, max: 100, default: 62 },
      { key: "variant", label: "Variant", type: "select", options: ["needle", "wedge", "line", "notch", "chevron", "split"], default: "needle" },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <R.DegreeScale r={108} start={-120} end={120} valueRange={[0, 100]} major={20} mid={10} minor={2} format={(v) => String(v)} />
        <R.RadialPointer r1={96} value={n(p, "value")} variant={s(p, "variant") as "needle"} tone="ink" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.RadialPointer r1={96} value={${p.value}} variant="${p.variant}" />`),
  },
  {
    slug: "radial-label", name: "RadialLabel", category: "radial", registry: reg,
    summary: { tr: "Yay üzerinde, teğet, radyal veya düz okunan etiketler.", en: "Labels on arc, tangent, radial or upright." },
    params: [{ key: "mode", label: "Mode", type: "select", options: ["arc", "tangent", "radial", "upright"], default: "arc" }],
    render: (p, c) => (
      <Stage c={c}>
        <R.Arc r={96} tone="ink-4" />
        {[0, 72, 144, 216, 288].map((a, i) => (
          <R.RadialLabel key={a} r={100} angle={a} mode={s(p, "mode") as "arc"} text={["PRIMARY BUS", "AUX FEED", "THERMAL LOOP", "SENSOR RING", "RELAY 04"][i]} tone={i === 0 ? "accent" : "ink-2"} />
        ))}
      </Stage>
    ),
    code: (p) => wrap(`      <R.RadialLabel r={100} angle={0} mode="${p.mode}" text="PRIMARY BUS" />`),
  },
  {
    slug: "center-readout", name: "CenterReadout", category: "radial", registry: reg,
    summary: { tr: "Tabular rakamlı, birimli ve etiketli merkez okuma.", en: "Tabular centre readout with unit and labels." },
    params: [
      { key: "value", label: "Value", type: "number", min: -500, max: 9999, default: 1482.6 },
      { key: "digits", label: "Digits", type: "number", min: 0, max: 3, default: 1 },
    ],
    render: (p, c) => (
      <Stage c={c} h={140}>
        <R.CenterReadout x={120} y={70} value={n(p, "value")} digits={n(p, "digits")} unit="RPM" label="ROTOR SPEED" sublabel="Δ +12.4 / 10 s" size={34} />
      </Stage>
    ),
    code: (p) => wrap(`      <R.CenterReadout value={${p.value}} digits={${p.digits}} unit="RPM" label="ROTOR SPEED" sublabel="Δ +12.4 / 10 s" size={34} />`),
  },
  {
    slug: "radial-histogram", name: "RadialHistogram", category: "radial", registry: reg,
    summary: { tr: "Dışa veya içe uzanan, eşik vurgulu radyal çubuklar.", en: "Radial bars outward or inward with threshold emphasis." },
    params: [
      { key: "bins", label: "Bins", type: "number", min: 12, max: 180, default: 72 },
      { key: "lines", label: "Lines", type: "boolean", default: false },
      { key: "threshold", label: "Threshold", type: "number", min: 0, max: 1, step: 0.05, default: 0.7 },
    ],
    render: (p, c) => {
      const v = Array.from({ length: n(p, "bins") }, (_, i) => 0.25 + 0.5 * Math.abs(Math.sin(i * 0.21)) * Math.abs(Math.cos(i * 0.07)) + 0.25 * Math.abs(Math.sin(i * 1.7)));
      return (
        <Stage c={c}>
          <R.Arc r={52} tone="ink-3" />
          <R.RadialHistogram r0={56} r1={112} values={v} max={1} lines={b(p, "lines")} threshold={n(p, "threshold")} />
          <R.RadialHistogram r0={48} r1={22} values={v.slice().reverse()} max={1} lines tone="ink-3" />
        </Stage>
      );
    },
    code: (p) => wrap(`      <R.RadialHistogram r0={56} r1={112} values={values} max={1} lines={${p.lines}} threshold={${p.threshold}} />`),
  },
  {
    slug: "orbital-path", name: "OrbitalPath", category: "radial", registry: reg,
    summary: { tr: "Derinlikli (arka yarı kesikli) eğik yörünge ve gövde izi.", en: "Tilted orbit with dashed far half, body and trail." },
    params: [
      { key: "tilt", label: "Tilt °", type: "number", min: -90, max: 90, default: -18 },
      { key: "position", label: "Position °", type: "number", min: 0, max: 360, default: 70 },
      { key: "flatten", label: "Flatten", type: "number", min: 0.1, max: 1, step: 0.05, default: 0.38 },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <circle cx={120} cy={120} r={9} fill="none" stroke="var(--hx-ink,#E6E9EE)" strokeOpacity={0.5} strokeWidth={0.75} />
        {[104, 76, 52].map((rx, i) => (
          <R.OrbitalPath key={rx} rx={rx} ry={rx * n(p, "flatten")} tilt={n(p, "tilt") + i * 22} position={n(p, "position") + i * 95} label={["HEO-07", "MEO-03", "LEO-14"][i]} tone={i === 0 ? "ink-2" : "ink-3"} />
        ))}
      </Stage>
    ),
    code: (p) => wrap(`      <R.OrbitalPath rx={104} ry={${(104 * n(p, "flatten")).toFixed(1)}} tilt={${p.tilt}} position={${p.position}} label="HEO-07" />`),
  },
  {
    slug: "angular-indicator", name: "AngularIndicator", category: "radial", registry: reg,
    summary: { tr: "Uzatma çizgili ve oklu açısal ölçü.", en: "Angular dimension with extension lines and arrows." },
    params: [
      { key: "from", label: "From °", type: "number", min: -180, max: 180, default: -38 },
      { key: "to", label: "To °", type: "number", min: -180, max: 180, default: 54 },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <R.RadialGrid r0={0} r1={70} rings={2} spokes={8} tone="ink-5" />
        <R.RadialPointer angle={n(p, "from")} r1={70} variant="line" hub={false} tone="ink-2" />
        <R.RadialPointer angle={n(p, "to")} r1={70} variant="line" hub={false} tone="accent" />
        <R.AngularIndicator r={90} from={n(p, "from")} to={n(p, "to")} extend={18} tone="ink" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.AngularIndicator r={90} from={${p.from}} to={${p.to}} extend={18} />`),
  },
  {
    slug: "radial-sector", name: "RadialSector", category: "radial", registry: reg,
    summary: { tr: "Görüş alanı, kapsama penceresi veya yasak bölge kaması.", en: "Field-of-view, coverage window or exclusion wedge." },
    params: [
      { key: "span", label: "Span °", type: "number", min: 4, max: 300, default: 64 },
      { key: "hatch", label: "Hatch", type: "boolean", default: false },
    ],
    render: (p, c) => (
      <Stage c={c}>
        <Context />
        <R.RadialSector r0={22} r1={108} start={-n(p, "span") / 2} end={n(p, "span") / 2} hatch={b(p, "hatch")} />
        <R.RadialSector r0={60} r1={92} start={140} end={200} hatch tone="alert" edges="outer" />
      </Stage>
    ),
    code: (p) => wrap(`      <R.RadialSector r0={22} r1={108} start={${-n(p, "span") / 2}} end={${n(p, "span") / 2}} hatch={${p.hatch}} />`),
  },
];
