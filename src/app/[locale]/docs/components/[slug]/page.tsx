import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DocsShell } from "@/components/docs/docs-shell";
import { CodeBlock } from "@/components/docs/code-block";
import { ComponentPreview, PreviewStage } from "@/components/docs/component-preview";
import {
  ComponentDemo,
  ComponentVariantsDemo,
} from "@/components/docs/component-demos";
import { getDict, isValidLocale, type Locale } from "@/lib/i18n";
import { componentCatalog, getComponentBySlug } from "@/lib/docs-catalog";

export function generateStaticParams() {
  const locales: Locale[] = ["tr", "en"];
  return locales.flatMap((locale) =>
    componentCatalog.map((c) => ({ locale, slug: c.slug }))
  );
}

const slugsWithVariants = new Set([
  "button",
  "tabs",
  "radial-reticle",
  "telemetry-meter",
  "line-chart",
  "bar-chart",
  "progress",
]);

export default async function ComponentDocPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dict = getDict(locale);

  const comp = getComponentBySlug(slug);
  if (!comp) notFound();

  const currentIdx = componentCatalog.findIndex((c) => c.slug === slug);
  const prevComp = currentIdx > 0 ? componentCatalog[currentIdx - 1] : null;
  const nextComp =
    currentIdx < componentCatalog.length - 1
      ? componentCatalog[currentIdx + 1]
      : null;

  const hasVariants = slugsWithVariants.has(slug);

  const toc = [
    { id: "preview", label: dict.docs.preview },
    { id: "install", label: dict.docs.installCli },
    ...(hasVariants ? [{ id: "variants", label: dict.docs.variants }] : []),
    { id: "api", label: dict.docs.apiRef },
  ];

  const categoryLabel = dict.sidebar[comp.category];

  return (
    <DocsShell locale={locale} toc={toc}>
      <article className="max-w-3xl space-y-12">
        <header className="space-y-3">
          <div className="text-sm text-zinc-500">{categoryLabel}</div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {comp.name}
          </h1>
          <p className="text-base leading-relaxed text-zinc-600">{comp.description[locale]}</p>
        </header>

        <section id="preview">
          <ComponentPreview
            code={comp.usageCode}
            codeLabel={`${comp.slug}.tsx`}
            previewLabel={dict.docs.preview}
            sourceLabel={dict.docs.code}
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          >
            <ComponentDemo slug={comp.slug} />
          </ComponentPreview>
        </section>

        <section id="install" className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">{dict.docs.installCli}</h2>
          <CodeBlock
            compact
            code={`npx shadcn@latest add https://obsidian-fui.dev/r/${comp.slug}.json`}
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
        </section>

        {hasVariants && (
          <section id="variants" className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900">{dict.docs.variants}</h2>
            <PreviewStage className="block min-h-0 p-6 sm:p-6">
              <ComponentVariantsDemo slug={comp.slug} />
            </PreviewStage>
          </section>
        )}

        <section id="api" className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">{dict.docs.apiRef}</h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500">
                  <th className="px-4 py-2.5 font-medium">{dict.docs.propCol}</th>
                  <th className="px-4 py-2.5 font-medium">{dict.docs.typeCol}</th>
                  <th className="px-4 py-2.5 font-medium">{dict.docs.defaultCol}</th>
                  <th className="px-4 py-2.5 font-medium">{dict.docs.descCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {comp.props.map((prop) => (
                  <tr key={prop.name}>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[13px] font-medium text-zinc-900">
                      {prop.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-zinc-600">{prop.type}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-zinc-500">
                      {prop.defaultValue}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{prop.description[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-6">
          {prevComp ? (
            <PagerLink href={`/${locale}/docs/components/${prevComp.slug}`} label={dict.docs.previous} title={prevComp.name} dir="prev" />
          ) : (
            <PagerLink href={`/${locale}/docs/design-tokens`} label={dict.docs.previous} title={dict.sidebar.designTokens} dir="prev" />
          )}
          {nextComp && (
            <PagerLink href={`/${locale}/docs/components/${nextComp.slug}`} label={dict.docs.next} title={nextComp.name} dir="next" />
          )}
        </footer>
      </article>
    </DocsShell>
  );
}

function PagerLink({
  href,
  label,
  title,
  dir,
}: {
  href: string;
  label: string;
  title: string;
  dir: "prev" | "next";
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50"
    >
      {dir === "prev" && <ArrowLeft className="h-4 w-4 text-zinc-400" />}
      <div className={dir === "next" ? "text-right" : undefined}>
        <div className="text-xs text-zinc-500">{label}</div>
        <div className="text-sm font-medium text-zinc-900">{title}</div>
      </div>
      {dir === "next" && <ArrowRight className="h-4 w-4 text-zinc-400" />}
    </Link>
  );
}
