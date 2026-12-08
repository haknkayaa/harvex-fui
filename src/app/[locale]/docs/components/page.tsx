import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsShell } from "@/components/docs/docs-shell";
import { GraphicsCatalog } from "@/components/docs/graphics-catalog";
import { ComponentCardPreview } from "@/components/docs/component-card-preview";
import { componentCatalog } from "@/lib/docs-catalog";
import { atlasEntries, ATLAS_CATEGORIES } from "@/lib/atlas";
import { isValidLocale } from "@/lib/i18n";

export function generateStaticParams() { return [{ locale: "tr" }, { locale: "en" }]; }

export default async function ComponentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const tr = locale === "tr";
  return <DocsShell locale={locale}><div className="space-y-10">
    <div className="space-y-3"><h1 className="font-display text-4xl">{tr ? "Komponentler" : "Components"}</h1><p className="text-site-subtle">{tr ? `${componentCatalog.length} arayüz bileşeni ve ${atlasEntries.length} grafik. Canlı önizleme, kullanım örnekleri ve kurulum.` : `${componentCatalog.length} interface components and ${atlasEntries.length} graphics. Live previews, usage examples and installation.`}</p></div>
    <nav className="flex flex-wrap gap-2" aria-label={tr ? "Bileşen kategorileri" : "Component categories"}><a href="#interface" className="rounded-lg border border-site-border px-3 py-2 text-sm">{tr ? "Arayüz" : "Interface"}</a>{ATLAS_CATEGORIES.map((c) => <a key={c.id} href={`#graphics-${c.id}`} className="rounded-lg border border-site-border px-3 py-2 text-sm">{c.title[locale]}</a>)}</nav>
    <section id="interface" className="scroll-mt-24 space-y-4"><h2 className="text-xl font-semibold">{tr ? "Arayüz bileşenleri" : "Interface components"}</h2><div className="grid gap-4 sm:grid-cols-2">{componentCatalog.map((c) => <Link key={c.slug} href={`/${locale}/docs/components/${c.slug}`} className="overflow-hidden rounded-2xl border border-site-border hover:border-site-border-strong"><div className="obs-stage flex h-52 items-center justify-center overflow-hidden p-4"><ComponentCardPreview slug={c.slug} /></div><div className="space-y-2 p-4"><h3 className="text-sm font-semibold">{c.name}</h3><p className="text-sm text-site-subtle">{c.summary[locale]}</p></div></Link>)}</div></section>
    <GraphicsCatalog locale={locale} />
  </div></DocsShell>;
}
