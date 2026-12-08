import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n";
import { dashboardExamples } from "@/lib/dashboard-examples";
import { SiteHeader } from "@/components/docs/site-header";

export function generateStaticParams() {
  return [{ locale: "tr" }, { locale: "en" }];
}

export default async function ExamplesIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <SiteHeader locale={locale} />
      <main className="mx-auto max-w-[1360px] space-y-10 px-4 py-12 sm:px-6">
        <header className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {locale === "tr" ? "Dashboard örnekleri" : "Dashboard examples"}
          </h1>
          <p className="text-base leading-relaxed text-zinc-600">
            {locale === "tr"
              ? "Grafik ve HUD bileşenlerinin gerçek bir arayüzde birlikte nasıl kullanıldığını gösteren tam sayfa kompozisyonlar. Tüm veriler örnek veridir."
              : "Full-page compositions showing how the chart and HUD components work together in a real interface. All data is sample data."}
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          {dashboardExamples.map((d) => (
            <Link
              key={d.slug}
              href={`/${locale}/examples/${d.slug}`}
              className="flex flex-col justify-between gap-5 rounded-xl border border-zinc-200 p-5 transition-colors hover:bg-zinc-50"
            >
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold">{d.title[locale]}</h2>
                <p className="text-sm leading-relaxed text-zinc-600">{d.summary[locale]}</p>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {d.uses.map((u) => (
                  <li key={u} className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-600">
                    {u}
                  </li>
                ))}
              </ul>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
