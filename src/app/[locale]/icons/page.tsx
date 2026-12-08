import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/docs/site-header";
import { PageFrame } from "@/components/docs/docs-shell";
import { IconExplorer } from "@/components/docs/icon-explorer";
import { InstallCommand } from "@/components/docs/code-block";

export function generateStaticParams() {
  return [{ locale: "tr" }, { locale: "en" }];
}

export default async function IconsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const tr = locale === "tr";

  return (
    <div className="min-h-screen bg-site-bg text-site-fg">
      <SiteHeader locale={locale}/>
      <PageFrame>
        <main className="mx-auto max-w-[1320px] space-y-8 px-4 py-10 sm:px-6 lg:py-14">
          <header className="border-b border-site-border pb-7">
            <p className="font-site-mono text-xs tracking-[.2em] text-site-faint">HARVEX / ICONOGRAPHY</p>
            <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">{tr ? "İkon kütüphanesi" : "Icon library"}</h1>
            <p className="mt-4 max-w-2xl text-site-subtle">{tr ? "Özgün teknik SVG sembollerini ve sistem durumuna tepki veren animasyonlu ikonları keşfet. Arama ve kategorilerle filtrele, önizlemeyi özelleştir ve bir ikona tıklayarak React kodunu kopyala." : "Explore original technical SVG symbols and state-driven animated icons. Search or browse by category, customize the preview, and click an icon to copy its React code."}</p>
          </header>
          <IconExplorer locale={locale}/>
          <section aria-labelledby="icon-install" className="space-y-4 border-t border-site-border pt-7">
            <h2 id="icon-install" className="font-display text-2xl">{tr ? "Kurulum" : "Installation"}</h2>
            <div className="grid min-w-0 gap-5 lg:grid-cols-2">
              <div className="min-w-0 space-y-2"><h3 className="text-sm font-medium">{tr ? "Animasyonlu ikonlar" : "Animated icons"}</h3><InstallCommand url="https://harvex-fui.vercel.app/r/graphics-icons-motion-icons.json" copyLabel={tr ? "Kopyala" : "Copy"} copiedLabel={tr ? "Kopyalandı" : "Copied"}/></div>
              <div className="min-w-0 space-y-2"><h3 className="text-sm font-medium">{tr ? "Teknik semboller" : "Technical symbols"}</h3><InstallCommand url="https://harvex-fui.vercel.app/r/graphics-symbols.json" copyLabel={tr ? "Sembolleri kopyala" : "Copy symbols command"} copiedLabel={tr ? "Kopyalandı" : "Copied"}/></div>
            </div>
          </section>
        </main>
      </PageFrame>
    </div>
  );
}
