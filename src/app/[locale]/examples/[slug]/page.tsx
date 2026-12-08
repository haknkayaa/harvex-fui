import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { isValidLocale, type Locale } from "@/lib/i18n";
import { dashboardExamples, getDashboardBySlug } from "@/lib/dashboard-examples";
import { SiteHeader } from "@/components/docs/site-header";
import { PageFrame } from "@/components/docs/docs-shell";
import { DashboardBySlug } from "@/components/examples/dashboards";

export function generateStaticParams() {
  const locales: Locale[] = ["tr", "en"];
  return locales.flatMap((locale) => dashboardExamples.map((d) => ({ locale, slug: d.slug })));
}

export default async function DashboardExamplePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dash = getDashboardBySlug(slug);
  if (!dash) notFound();

  const idx = dashboardExamples.findIndex((d) => d.slug === slug);
  const next = dashboardExamples[(idx + 1) % dashboardExamples.length];

  return (
    <div className="min-h-screen bg-site-bg text-site-fg">
      <SiteHeader locale={locale} />
      <PageFrame>
      <main className="mx-auto max-w-[1480px] space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Link
              href={`/${locale}/examples`}
              className="inline-flex items-center gap-1.5 text-sm text-site-subtle transition-colors hover:text-site-fg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale === "tr" ? "Tüm örnekler" : "All examples"}
            </Link>
            <h1 className="font-display text-[32px] leading-[1.1]">{dash.title[locale]}</h1>
            <p className="max-w-2xl text-sm text-site-subtle">{dash.summary[locale]}</p>
          </div>
          <Link
            href={`/${locale}/examples/${next.slug}`}
            className="inline-flex items-center gap-2 rounded-lg border border-site-border px-3 py-2 text-sm font-medium text-site-fg transition-colors hover:bg-site-muted"
          >
            {next.title[locale]}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="obs-stage rounded-2xl p-4 sm:p-6">
          <DashboardBySlug slug={slug} />
        </div>

        <p className="text-xs text-site-subtle">
          {locale === "tr" ? "Tüm değerler örnek veridir." : "All values are sample data."}
        </p>
      </main>
      </PageFrame>
    </div>
  );
}
