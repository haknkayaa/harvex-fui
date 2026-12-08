"use client";

import { defaults, getAtlasEntry } from "@/lib/atlas";

export function GraphicCardPreview({ slug }: { slug: string }) {
  const entry = getAtlasEntry(slug);
  if (!entry) return null;
  return <div className="pointer-events-none flex w-full items-center justify-center" aria-hidden="true">{entry.render(defaults(entry), { size: entry.wide ? 320 : 190, animate: false, monochrome: false, strokeScale: 1 })}</div>;
}
