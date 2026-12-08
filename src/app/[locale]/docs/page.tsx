import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsShell } from "@/components/docs/docs-shell";
import { CodeBlock } from "@/components/docs/code-block";
import { DocHeader, DocSection, PagerLinks } from "@/components/docs/doc-header";
import { ShowcaseCard } from "@/components/docs/showcase-card";
import { getDict, isValidLocale, type Locale } from "@/lib/i18n";
import { getComponentBySlug } from "@/lib/docs-catalog";

export function generateStaticParams() {
  return [{ locale: "tr" }, { locale: "en" }];
}

/** Live cards on the intro page; `wide` spans both columns. */
const SHOWCASE: { slug: string; wide?: boolean }[] = [
  { slug: "point-cloud", wide: true },
  { slug: "radial-reticle" },
  { slug: "switch" },
  { slug: "progress", wide: true },
  { slug: "slide-to-confirm" },
  { slug: "badge" },
  { slug: "line-chart", wide: true },
];

export default async function DocsIntroPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dict = getDict(locale);
  const tr = locale === "tr";

  const toc = [
    { id: "principles", label: dict.intro.principlesTitle },
    { id: "quick-install", label: dict.docs.installCli },
  ];

  return (
    <DocsShell locale={locale} toc={toc}>
      <article className="max-w-[760px] space-y-14">
        <div className="space-y-8">
          <DocHeader
            crumb={dict.sidebar.gettingStarted}
            title={tr ? "Giriş" : "Introduction"}
            lead={
              tr
                ? "React için sinematik taktik arayüz bileşenleri. Dosyayı kopyala, demoda gördüğünün aynısını al."
                : "Cinematic tactical interface components for React. Copy the file, get exactly what you see in the demo."
            }
            next={{ href: `/${locale}/docs/installation`, title: dict.sidebar.installation }}
            copyText={`# Harvex FUI\n\n${dict.intro.lead}`}
            labels={{ copyPage: tr ? "Sayfayı kopyala" : "Copy page", copied: dict.docs.copied, source: tr ? "Kaynak" : "Source" }}
          />
          <p className="text-[15px] leading-[1.75] text-site-subtle">{dict.intro.lead}</p>
        </div>

        <Link href={`/${locale}/docs/components`} className="block rounded-2xl border border-site-border p-5 transition-colors hover:bg-site-muted">
          <h2 className="text-lg font-semibold">{tr ? "Tüm komponentleri keşfet →" : "Explore all components →"}</h2>
          <p className="mt-2 text-sm text-site-subtle">{tr ? "Arayüz bileşenleri, bilimsel grafikler, 3B görselleştirmeler ve haritalar; canlı önizleme ve kurulum örnekleriyle." : "Interface components, scientific graphics, 3D visualizations and maps, with live previews and installation examples."}</p>
        </Link>

        <div className="grid gap-3 sm:grid-cols-2">
          {SHOWCASE.map(({ slug, wide }) => {
            const c = getComponentBySlug(slug);
            if (!c) return null;
            return (
              <ShowcaseCard
                key={slug}
                slug={slug}
                wide={wide}
                href={`/${locale}/docs/components/${slug}`}
                title={c.name.replace("Tactical", "")}
                summary={c.summary[locale]}
              />
            );
          })}
        </div>

        <DocSection id="principles" title={dict.intro.principlesTitle}>
          <ul className="space-y-3">
            {dict.intro.principles.map((p) => (
              <li key={p.code} className="flex gap-3 text-[15px] leading-[1.75]">
                <span className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-site-fg" />
                <span className="text-site-subtle">
                  <span className="font-medium text-site-fg">{p.title}.</span> {p.desc}
                </span>
              </li>
            ))}
          </ul>
        </DocSection>

        <DocSection id="quick-install" title={dict.docs.installCli}>
          <CodeBlock
            compact
            code="npx shadcn@latest add https://harvex-fui.vercel.app/r/harvex-fui.json"
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
        </DocSection>

        <PagerLinks
          next={{ href: `/${locale}/docs/installation`, title: dict.sidebar.installation }}
          labels={{ previous: dict.docs.previous, next: dict.docs.next }}
        />
      </article>
    </DocsShell>
  );
}
