import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { DocsShell } from "@/components/docs/docs-shell";
import { CodeBlock } from "@/components/docs/code-block";
import { getDict, isValidLocale, type Locale } from "@/lib/i18n";
import { componentCatalog } from "@/lib/docs-catalog";

export function generateStaticParams() {
  return [{ locale: "tr" }, { locale: "en" }];
}

export default async function DocsIntroPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dict = getDict(locale);

  const toc = [
    { id: "overview", label: dict.docs.overview },
    { id: "principles", label: dict.intro.principlesTitle },
    { id: "quick-install", label: dict.docs.installCli },
    { id: "catalog", label: dict.intro.catalogTitle },
  ];

  return (
    <DocsShell locale={locale} toc={toc}>
      <article className="max-w-3xl space-y-12">
        <header id="overview" className="space-y-3">
          <div className="text-sm text-zinc-500">{dict.sidebar.gettingStarted}</div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {dict.intro.title}
          </h1>
          <p className="text-base leading-relaxed text-zinc-600">{dict.intro.lead}</p>
        </header>

        <section id="principles" className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">{dict.intro.principlesTitle}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {dict.intro.principles.map((p) => (
              <div key={p.code} className="rounded-xl border border-zinc-200 p-4">
                <h3 className="text-sm font-semibold text-zinc-900">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="quick-install" className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">{dict.docs.installCli}</h2>
          <CodeBlock
            compact
            code="npx shadcn@latest add https://obsidian-fui.dev/r/obsidian-fui.json"
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
        </section>

        <section id="catalog" className="space-y-3">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900">{dict.intro.catalogTitle}</h2>
            <p className="text-sm text-zinc-600">{dict.intro.catalogDesc}</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-zinc-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500">
                  <th className="px-4 py-2.5 font-medium">{locale === "tr" ? "Bileşen" : "Component"}</th>
                  <th className="px-4 py-2.5 font-medium">{locale === "tr" ? "Kategori" : "Category"}</th>
                  <th className="px-4 py-2.5 font-medium">{locale === "tr" ? "Açıklama" : "Description"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {componentCatalog.map((comp) => (
                  <tr key={comp.slug} className="transition-colors hover:bg-zinc-50">
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-zinc-900">
                      <Link href={`/${locale}/docs/components/${comp.slug}`} className="underline-offset-4 hover:underline">
                        {comp.name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-zinc-500">{dict.sidebar[comp.category]}</td>
                    <td className="px-4 py-2.5 text-zinc-600">{comp.summary[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="flex justify-end border-t border-zinc-200 pt-6">
          <Link
            href={`/${locale}/docs/installation`}
            className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50"
          >
            <div className="text-right">
              <div className="text-xs text-zinc-500">{dict.docs.next}</div>
              <div className="text-sm font-medium text-zinc-900">{dict.sidebar.installation}</div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400" />
          </Link>
        </footer>
      </article>
    </DocsShell>
  );
}
