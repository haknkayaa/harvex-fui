import Link from "next/link";
import { atlasByCategory, ATLAS_CATEGORIES } from "@/lib/atlas";
import type { Locale } from "@/lib/i18n";
import { GraphicCardPreview } from "./graphic-card-preview";

export function GraphicsCatalog({ locale, featured = false }: { locale: Locale; featured?: boolean }) {
  const featuredSlugs = new Set(["diagnostic-rings", "spectrogram", "point-cloud", "flat-world-map", "wireframe-globe", "precision-angular-scale"]);
  return <div className="space-y-10">{atlasByCategory().map((group) => {
    const entries = featured ? group.entries.filter((e) => featuredSlugs.has(e.slug)) : group.entries;
    if (!entries.length) return null;
    const category = ATLAS_CATEGORIES.find((c) => c.id === group.id)!;
    return <section key={group.id} id={`graphics-${group.id}`} className="scroll-mt-24 space-y-4">
      <div><h3 className="text-lg font-semibold">{category.title[locale]}</h3><p className="mt-1 text-sm text-site-subtle">{category.blurb[locale]}</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{entries.map((entry) => <Link key={entry.slug} href={`/${locale}/docs/components/graphics/${entry.slug}`} className="group overflow-hidden rounded-2xl border border-site-border transition-colors hover:border-site-border-strong">
        <div className="obs-stage relative flex h-52 items-center justify-center overflow-hidden border-b border-site-border p-4"><GraphicCardPreview slug={entry.slug} /></div>
        <div className="space-y-2 p-4"><div className="text-sm font-semibold">{entry.name}</div><p className="text-sm leading-relaxed text-site-subtle">{entry.summary[locale]}</p><div className="text-xs text-site-subtle">{locale === "tr" ? "Önizleme, kullanım ve kurulum →" : "Preview, usage and installation →"}</div></div>
      </Link>)}</div>
    </section>;
  })}</div>;
}
