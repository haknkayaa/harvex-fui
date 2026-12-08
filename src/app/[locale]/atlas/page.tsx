import { notFound } from "next/navigation";
import { isValidLocale, type Locale } from "@/lib/i18n";
import { atlasEntries } from "@/lib/atlas";
import { SiteHeader } from "@/components/docs/site-header";
import { AtlasContactSheet } from "@/components/atlas/atlas-ui";

export function generateStaticParams() {
  return [{ locale: "tr" }, { locale: "en" }];
}

export default async function AtlasPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isValidLocale(raw)) notFound();
  const locale: Locale = raw;
  const tr = locale === "tr";
  return (
    <div className="min-h-screen bg-site-bg text-site-fg">
      <SiteHeader locale={locale} />
      <div className="mx-auto max-w-[1600px] px-4 pb-6 pt-10 sm:px-6">
        <h1 className="font-display text-[40px] leading-[1.05]">Graphics Atlas</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-site-subtle">
          {tr
            ? `${atlasEntries.length} grafik öğesinin yoğun temas sayfası. Her öğe şeffaf arka planlı, ortak koordinat alanında birleştirilebilir; ayrıntı sayfasında renk, çizgi, boyut, animasyon ve parametre kontrolleri, kaynak örneği ve registry kurulumu bulunur.`
            : `A dense contact sheet of ${atlasEntries.length} graphic elements. Each renders on a transparent background and composes in a shared coordinate space; detail pages add colour, stroke, size, animation and parameter controls, a source example and the registry install.`}
        </p>
      </div>
      <div className="mx-auto max-w-[1600px] overflow-hidden border-y border-site-border sm:rounded-2xl sm:border">
        <AtlasContactSheet locale={locale} />
      </div>
      <div className="h-16" />
    </div>
  );
}
