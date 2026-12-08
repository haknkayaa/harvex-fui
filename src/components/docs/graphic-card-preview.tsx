"use client";

import { useInView } from "@/components/obsidian/motion";
import { defaults, getAtlasEntry } from "@/lib/atlas";

export function GraphicCardPreview({ slug }: { slug: string }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const entry = getAtlasEntry(slug);
  if (!entry) return null;
  return <div ref={ref} className="pointer-events-none flex w-full items-center justify-center" aria-hidden="true">{entry.render(defaults(entry), { size: entry.wide ? 320 : 190, animate: inView, monochrome: false, strokeScale: 1 })}</div>;
}
