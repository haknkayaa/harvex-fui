import { notFound } from "next/navigation";
import { DocsShell } from "@/components/docs/docs-shell";
import { DocHeader } from "@/components/docs/doc-header";
import { AtlasPlayground } from "@/components/atlas/atlas-ui";
import { atlasEntries, ATLAS_CATEGORIES, getAtlasEntry } from "@/lib/atlas";
import { getDict, isValidLocale } from "@/lib/i18n";

export function generateStaticParams() {
  return (["tr", "en"] as const).flatMap((locale) => atlasEntries.map((entry) => ({ locale, slug: entry.slug })));
}

export default async function GraphicComponentPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const entry = getAtlasEntry(slug);
  if (!entry) notFound();
  const dict = getDict(locale);
  const category = ATLAS_CATEGORIES.find((c) => c.id === entry.category)!;
  return <DocsShell locale={locale}><article className="space-y-8">
    <DocHeader crumb={category.title[locale]} title={entry.name} lead={entry.summary[locale]} sourceHref={`/r/${entry.registry}.json`} labels={{ copyPage: locale === "tr" ? "Sayfayı kopyala" : "Copy page", copied: dict.docs.copied, source: locale === "tr" ? "Kaynak" : "Source" }} />
    <AtlasPlayground key={slug} slug={slug} locale={locale} labels={{ copy: dict.docs.copy, copied: dict.docs.copied }} />
  </article></DocsShell>;
}
