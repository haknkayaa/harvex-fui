import { compositionEntries } from "./entries/composition";
import { geoEntries, geoLayerEntries } from "./entries/geo";
import { radialEntries } from "./entries/radial";
import { frameEntries, symbolEntries } from "./entries/frames";
import { instrumentEntries } from "./entries/instruments";
import { scientificEntries } from "./entries/scientific";
import { spatialEntries } from "./entries/spatial";
import { ATLAS_CATEGORIES, type AtlasCategory, type AtlasEntry } from "./types";

export * from "./types";

export const atlasEntries: AtlasEntry[] = [
  ...radialEntries,
  ...symbolEntries,
  ...frameEntries,
  ...scientificEntries,
  ...spatialEntries,
  ...geoEntries,
  ...geoLayerEntries,
  ...compositionEntries,
  ...instrumentEntries,
];

export function getAtlasEntry(slug: string) {
  return atlasEntries.find((e) => e.slug === slug);
}

export function atlasByCategory(): { id: AtlasCategory; entries: AtlasEntry[] }[] {
  return ATLAS_CATEGORIES.map((c) => ({ id: c.id, entries: atlasEntries.filter((e) => e.category === c.id) })).filter((g) => g.entries.length);
}
