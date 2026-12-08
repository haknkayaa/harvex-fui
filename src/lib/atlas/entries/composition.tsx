import * as React from "react";
import { Annotation, GraphicStack, Surface, type SurfaceMode } from "@/components/harvex/composition/surface";
import { DiagnosticRings } from "@/components/harvex/instruments/diagnostic-rings";
import { diagnosticsSample } from "@/lib/graphics-samples";
import type { AtlasEntry } from "../types";

export const compositionEntries: AtlasEntry[] = [
  {
    slug: "surface", name: "Surface", category: "composition", registry: "graphics-composition-surface", size: 380,
    summary: { tr: "Grafikleri şeffaf, çerçeveli veya yoğun yüzeylerde birleştirir.", en: "Composes graphics in transparent, framed or dense surfaces." },
    params: [{ key: "mode", label: "Surface mode", type: "select", options: ["transparent", "frameless", "instrument", "panel", "overlay", "dense"], default: "panel" }],
    render: (p, c) => <Surface mode={p.mode as SurfaceMode} title="SYSTEM DIAGNOSTICS" code="SYS-01"><DiagnosticRings {...c} channels={diagnosticsSample} /></Surface>,
    code: (p) => `import { Surface } from "@/components/harvex/composition/surface";\n\nexport function Example() {\n  return <Surface mode="${p.mode}" title="DIAGNOSTICS"><div>Your graphic</div></Surface>;\n}`,
  },
  ...(["Annotation", "GraphicStack"] as const).map((name): AtlasEntry => ({
    slug: name === "Annotation" ? "annotation" : "graphic-stack", name, category: "composition", registry: "graphics-composition-surface", size: 380,
    summary: { tr: "Grafik katmanlarını konumlandırılmış açıklamalarla birleştirir.", en: "Combines graphic layers with positioned annotations." },
    render: (_p, c) => <GraphicStack><DiagnosticRings {...c} channels={diagnosticsSample} /><div className="relative" style={{ width: c.size, height: c.size }}><Annotation x={50} y={50} title="CORE" value="NOMINAL" dx={48} dy={-35} /></div></GraphicStack>,
    code: () => `import { GraphicStack, Annotation } from "@/components/harvex/composition/surface";\n\nexport function Example() {\n  return (\n    <GraphicStack>\n      <div style={{ width: 380, height: 380 }}>Your graphic</div>\n      <div className="relative" style={{ width: 380, height: 380 }}>\n        <Annotation x={50} y={50} title="CORE" value="NOMINAL" />\n      </div>\n    </GraphicStack>\n  );\n}`,
  })),
];
