import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDict } from "@/lib/i18n";
import { componentCatalog } from "@/lib/docs-catalog";
import { dashboardExamples } from "@/lib/dashboard-examples";
import { LandingConsole } from "@/components/docs/landing-console";
import { CodeBlock } from "@/components/docs/code-block";
import { SiteHeader } from "@/components/docs/site-header";

export default function HomePage() {
  const dict = getDict("tr");

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <SiteHeader locale="tr" />

      {/* Hero — neutral site typography; the themed product sits below */}
      <section className="mx-auto max-w-[1360px] px-4 pb-10 pt-16 sm:px-6 lg:pt-24">
        <div className="max-w-3xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {componentCatalog.length} bileşen · React 19 · Tailwind CSS v4
          </span>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            {dict.hero.title}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-zinc-600">{dict.hero.subtitle}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/tr/docs"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
            >
              {dict.hero.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tr/docs/components/button"
              className="inline-flex h-10 items-center rounded-lg border border-zinc-200 px-4 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50"
            >
              {dict.hero.secondaryCta}
            </Link>
          </div>
          <div className="max-w-xl">
            <CodeBlock
              compact
              code="npx shadcn@latest add https://obsidian-fui.dev/r/obsidian-fui.json"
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

      {/* Examples */}
      <section className="mx-auto max-w-[1360px] px-4 pt-20 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Dashboard örnekleri</h2>
          <Link href="/tr/examples" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
            Tümünü gör →
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {dashboardExamples.map((d) => (
            <Link
              key={d.slug}
              href={`/tr/examples/${d.slug}`}
              className="rounded-xl border border-zinc-200 p-5 transition-colors hover:bg-zinc-50"
            >
              <div className="text-base font-semibold">{d.title.tr}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{d.summary.tr}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Component index */}
      <section className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">{dict.docs.allComponents}</h2>
          <Link href="/tr/docs" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
            {dict.docs.exploreDocs} →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {componentCatalog.map((comp) => (
            <Link
              key={comp.slug}
              href={`/tr/docs/components/${comp.slug}`}
              className="rounded-xl border border-zinc-200 p-4 transition-colors hover:bg-zinc-50"
            >
              <div className="text-sm font-semibold">{comp.name}</div>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600">{comp.summary.tr}</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-200">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-zinc-500 sm:flex-row sm:px-6">
          <span>Obsidian UI</span>
          <div className="flex items-center gap-4">
            <Link href="/tr/docs" className="hover:text-zinc-900">Türkçe</Link>
            <Link href="/en/docs" className="hover:text-zinc-900">English</Link>
            <a href="/llms.txt" className="hover:text-zinc-900">llms.txt</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
