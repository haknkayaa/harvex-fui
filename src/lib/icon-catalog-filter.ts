export const categories = {
  state: { en: "System state", tr: "Sistem durumu" },
  sensor: { en: "Sensors", tr: "Sensörler" },
  rf: { en: "Radio / RF", tr: "Radyo / RF" },
  electronics: { en: "Electronics", tr: "Elektronik" },
  embedded: { en: "Embedded systems", tr: "Gömülü sistemler" },
  space: { en: "Space", tr: "Uzay" },
  signal: { en: "Signals", tr: "Sinyaller" },
  network: { en: "Networks", tr: "Ağlar" },
  power: { en: "Power", tr: "Güç" },
  direction: { en: "Direction", tr: "Yön" },
  geometry: { en: "Geometry", tr: "Geometri" },
  node: { en: "Nodes", tr: "Düğümler" },
  calibration: { en: "Calibration", tr: "Kalibrasyon" },
  instrument: { en: "Instruments", tr: "Enstrümanlar" },
  connection: { en: "Connections", tr: "Bağlantılar" },
  notation: { en: "Notation", tr: "Notasyon" },
} as const;
export type Category = keyof typeof categories;
export type Kind = "all" | "motion" | "symbol";

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");
}


export type CatalogFilterEntry = {
  key: string;
  label: string;
  category: Category;
  kind: Exclude<Kind, "all">;
};

export function filterIcons<T extends CatalogFilterEntry>(entries: readonly T[], query: string, kind: Kind, category: Category | "all" = "all"): T[] {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter((entry) =>
    (kind === "all" || kind === entry.kind) &&
    (category === "all" || category === entry.category) &&
    words.every((word) => normalize([entry.key, entry.label, entry.category, categories[entry.category].en, categories[entry.category].tr].join(" ")).includes(word))
  );
}
