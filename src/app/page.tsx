import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDict } from "@/lib/i18n";
import { componentCatalog } from "@/lib/docs-catalog";
import { dashboardExamples } from "@/lib/dashboard-examples";
import { LandingConsole } from "@/components/docs/landing-console";
import { ComponentCardPreview } from "@/components/docs/component-card-preview";
import { CodeBlock } from "@/components/docs/code-block";
import { atlasEntries } from "@/lib/atlas";
import { GraphicsCatalog } from "@/components/docs/graphics-catalog";
import { GraphicsShowcase } from "@/components/docs/graphics-showcase";
import { SiteHeader } from "@/components/docs/site-header";
import { PageFrame } from "@/components/docs/docs-shell";

export default function HomePage() {
  const dict = getDict("tr");

  return (
    <div className="min-h-screen bg-site-bg text-site-fg">
      <SiteHeader locale="tr" />
      <PageFrame>

      {/* Hero — neutral site typography; the themed product sits below */}
      <section className="mx-auto max-w-[1360px] px-4 pb-10 pt-16 sm:px-6 lg:pt-24">
        <div className="max-w-3xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-site-border px-3 py-1 text-xs font-medium text-site-subtle">
            <span className="h-1.5 w-1.5 rounded-full bg-site-new" />
            {componentCatalog.length} arayüz bileşeni · {atlasEntries.length} grafik · React 19 · Tailwind CSS v4
          </span>
          <h1 className="font-display text-5xl leading-[1.05] tracking-[-0.015em] sm:text-6xl lg:text-7xl">
            {dict.hero.title}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-site-subtle">{dict.hero.subtitle}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/tr/docs"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-site-fg px-4 text-sm font-medium text-site-bg transition-opacity hover:opacity-85"
            >
              {dict.hero.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tr/docs/components"
              className="inline-flex h-10 items-center rounded-lg border border-site-border px-4 text-sm font-medium text-site-fg transition-colors hover:bg-site-muted"
            >
              {dict.hero.secondaryCta}
            </Link>
          </div>
          <div className="max-w-xl">
            <CodeBlock
              compact
              code="npx shadcn@latest add https://harvex-fui.vercel.app/r/harvex-fui.json"
              copyLabel={dict.docs.copy}
              copiedLabel={dict.docs.copied}
            />
          </div>
        </div>
      </section>

      {/* Themed showcase — the only place the Obsidian look appears */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6">
        <div className="obs-stage overflow-hidden rounded-2xl p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] sm:p-6">
          <LandingConsole />
        </div>
      </section>

      {/* Graphics layer — composite instruments on an open canvas */}
      <section className="mx-auto max-w-[1360px] px-4 pt-20 sm:px-6">
        <div className="mb-6 max-w-2xl space-y-2">
          <h2 className="font-display text-[28px] leading-tight">Grafik motoru</h2>
          <p className="text-sm leading-relaxed text-site-subtle">
            Dairesel ve geometrik ilkellerden kurulan, tipli veri alan birleşik enstrümanlar. Şeffaf arka plan, ortak koordinat alanı, monokromda da okunur.
          </p>
        </div>
        <div className="obs-stage overflow-hidden rounded-2xl p-6 sm:p-10">
          <GraphicsShowcase />
        </div>
        <div className="my-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-site-subtle">Bilimsel diyagramlar, 3B veriler, haritalar ve birleşik enstrümanlar.</p>
          <Link href="/tr/docs/components" className="text-sm font-medium hover:underline">Tüm komponentleri keşfet →</Link>
          <Link href="/tr/atlas" className="text-sm font-medium hover:underline">Graphics Atlas →</Link>
        </div>
        <GraphicsCatalog locale="tr" featured />
      </section>

      {/* Examples */}
      <section className="mx-auto max-w-[1360px] px-4 pt-20 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-[28px] leading-tight">Dashboard örnekleri</h2>
          <Link href="/tr/examples" className="text-sm font-medium text-site-subtle hover:text-site-fg">
            Tümünü gör →
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {dashboardExamples.map((d) => (
            <Link
              key={d.slug}
              href={`/tr/examples/${d.slug}`}
              className="rounded-2xl border border-site-border p-5 transition-colors hover:bg-site-muted"
            >
              <div className="text-base font-semibold">{d.title.tr}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-site-subtle">{d.summary.tr}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Component index */}
      <section className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-[28px] leading-tight">Arayüz bileşenleri</h2>
          <Link href="/tr/docs/components" className="text-sm font-medium text-site-subtle hover:text-site-fg">
            Tüm komponentler →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {componentCatalog.map((comp) => (
            <article
              key={comp.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-site-border bg-site-bg transition-colors hover:border-site-border-strong"
            >
              {/* Live Harvex FUI dark preview stage */}
              <div className="obs-stage obs-grid-bg relative flex h-52 w-full items-center justify-center overflow-hidden border-b border-site-border p-4">
                <ComponentCardPreview slug={comp.slug} />
              </div>

              {/* Card footer linking to full component documentation */}
              <Link
                href={`/tr/docs/components/${comp.slug}`}
                className="flex flex-1 flex-col justify-between gap-2 p-4 transition-colors hover:bg-site-muted"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-site-fg">
                    {comp.name}
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-site-subtle">
                    {comp.code}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-site-subtle">
                  {comp.summary.tr}
                </p>
                <div className="pt-1 text-xs font-medium text-site-subtle transition-colors group-hover:text-site-fg">
                  Dokümantasyon →
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-site-border">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-site-subtle sm:flex-row sm:px-6">
          <span>Harvex FUI</span>
          <div className="flex items-center gap-4">
            <Link href="/tr/docs" className="hover:text-site-fg">Türkçe</Link>
            <Link href="/en/docs" className="hover:text-site-fg">English</Link>
            <a href="/llms.txt" className="hover:text-site-fg">llms.txt</a>
          </div>
        </div>
      </footer>
      </PageFrame>
    </div>
  );
}
