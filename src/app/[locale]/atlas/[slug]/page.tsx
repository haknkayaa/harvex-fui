import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getDict, isValidLocale, type Locale } from "@/lib/i18n";
import { ATLAS_CATEGORIES, atlasEntries, getAtlasEntry } from "@/lib/atlas";
import { SiteHeader } from "@/components/docs/site-header";
import { PageFrame } from "@/components/docs/docs-shell";
import { AtlasPlayground } from "@/components/atlas/atlas-ui";

export function generateStaticParams() {
  return (["tr", "en"] as const).flatMap((locale) => atlasEntries.map((e) => ({ locale, slug: e.slug })));
}

export default async function AtlasEntryPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  if (!isValidLocale(raw)) notFound();
  const locale: Locale = raw;
  const entry = getAtlasEntry(slug);
  if (!entry) notFound();
  const dict = getDict(locale);
  const cat = ATLAS_CATEGORIES.find((c) => c.id === entry.category)!;
  const idx = atlasEntries.findIndex((e) => e.slug === slug);
  const next = atlasEntries[(idx + 1) % atlasEntries.length];
  return (
    <div className="min-h-screen bg-site-bg text-site-fg">
      <SiteHeader locale={locale} />
      <PageFrame>
        <main className="mx-auto max-w-[1240px] space-y-8 px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <Link href={`/${locale}/atlas#${entry.category}`} className="inline-flex items-center gap-1.5 text-sm text-site-subtle hover:text-site-fg">
                <ArrowLeft className="h-3.5 w-3.5" /> Atlas · {cat.title[locale]}
              </Link>
              <h1 className="font-display text-[32px] leading-[1.1]">{entry.name}</h1>
              <p className="max-w-2xl text-sm text-site-subtle">{entry.summary[locale]}</p>
            </div>
            <Link href={`/${locale}/atlas/${next.slug}`} className="inline-flex items-center gap-2 rounded-lg border border-site-border px-3 py-2 text-sm font-medium hover:bg-site-muted">
              {next.name} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <AtlasPlayground slug={entry.slug} locale={locale} labels={{ copy: dict.docs.copy, copied: dict.docs.copied }} />
        </main>
      </PageFrame>
    </div>
  );
}
