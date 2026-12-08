import type * as React from "react";

/** Atlas sections, in display order. */
export type AtlasCategory =
  | "composition"
  | "radial"
  | "symbols"
  | "frames"
  | "scientific"
  | "data"
  | "spatial"
  | "particles"
  | "geo"
  | "composites";

export const ATLAS_CATEGORIES: { id: AtlasCategory; title: { tr: string; en: string }; blurb: { tr: string; en: string } }[] = [
  { id: "radial", title: { tr: "Dairesel grafikler", en: "Radial graphics" }, blurb: { tr: "Yay, halka, skala ve ibre ilkelleri.", en: "Arc, ring, scale and pointer primitives." } },
  { id: "symbols", title: { tr: "Geometrik semboller", en: "Geometric symbols" }, blurb: { tr: "Özgün teknik glif seti.", en: "Original technical glyph set." } },
  { id: "frames", title: { tr: "Teknik çerçeveler", en: "Technical frames" }, blurb: { tr: "Çerçeve, ölçü, açıklama ve ızgara ilkelleri.", en: "Frame, dimension, annotation and grid primitives." } },
  { id: "scientific", title: { tr: "Bilimsel diyagramlar", en: "Scientific diagrams" }, blurb: { tr: "Sinyal, spektrum ve alan görselleştirmeleri.", en: "Signal, spectrum and field visualisations." } },
  { id: "data", title: { tr: "Veri görselleştirmeleri", en: "Data visualizations" }, blurb: { tr: "Dağılım, karşılaştırma ve zaman çizelgeleri.", en: "Distribution, comparison and timelines." } },
  { id: "spatial", title: { tr: "Uzamsal grafikler", en: "Spatial graphics" }, blurb: { tr: "Kamera kontrollü 3B nokta, ağ ve yüzeyler.", en: "Camera-controlled 3D points, meshes and surfaces." } },
  { id: "particles", title: { tr: "Partikül sistemleri", en: "Particle systems" }, blurb: { tr: "Akış, yayılım ve veri akışı partikülleri.", en: "Flow, propagation and data-flow particles." } },
  { id: "geo", title: { tr: "Coğrafi görselleştirmeler", en: "Geospatial visualizations" }, blurb: { tr: "Gerçek veri ve doğru projeksiyonlarla küre ve haritalar.", en: "Globes and maps with real data and correct projections." } },
  { id: "composition", title: { tr: "Grafik kompozisyonu", en: "Graphic composition" }, blurb: { tr: "Yüzey, katman ve açıklama bileşenleri.", en: "Surface, layering and annotation components." } },
  { id: "composites", title: { tr: "Birleşik enstrümanlar", en: "Composite instruments" }, blurb: { tr: "İlkellerden kurulmuş, tipli veri alan enstrümanlar.", en: "Instruments assembled from primitives with typed data." } },
];

export type AtlasParam =
  | { key: string; label: string; type: "number"; min: number; max: number; step?: number; default: number }
  | { key: string; label: string; type: "select"; options: string[]; default: string }
  | { key: string; label: string; type: "boolean"; default: boolean };

/** Controls shared by every entry. */
export interface AtlasCommon {
  accent?: string;
  monochrome: boolean;
  strokeScale: number;
  size: number;
  animate: boolean;
}

export type ParamValues = Record<string, number | string | boolean>;

export interface AtlasEntry {
  slug: string;
  name: string;
  category: AtlasCategory;
  /** Registry item slug (public/r/<registry>.json). */
  registry: string;
  summary: { tr: string; en: string };
  params?: AtlasParam[];
  /** Default display size (px) for the detail stage; contact sheet scales down. */
  size?: number;
  /** Takes a wide cell on the contact sheet. */
  wide?: boolean;
  render: (p: ParamValues, c: AtlasCommon) => React.ReactNode;
  code: (p: ParamValues) => string;
}

export function defaults(e: AtlasEntry): ParamValues {
  return Object.fromEntries((e.params ?? []).map((p) => [p.key, p.default]));
}
