import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n";
import { SiteHeader } from "@/components/docs/site-header";
import { PageFrame } from "@/components/docs/docs-shell";
import { IconExplorer } from "@/components/docs/icon-explorer";
import { InstallCommand } from "@/components/docs/code-block";

export function generateStaticParams(){return [{locale:"tr"},{locale:"en"}]}
export default async function IconsPage({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params;
  if(!isValidLocale(locale))notFound();
  const tr=locale==="tr";
  return <div className="min-h-screen bg-site-bg text-site-fg"><SiteHeader locale={locale}/><PageFrame><main className="mx-auto max-w-[1320px] space-y-8 px-5 py-12">
    <header><p className="font-site-mono text-xs tracking-[.2em] text-site-faint">HARVEX / ICONOGRAPHY</p><h1 className="mt-3 font-display text-5xl">{tr?"Teknik ikonlar":"Technical iconography"}</h1><p className="mt-4 max-w-2xl text-site-subtle">{tr?"Özgün SVG sembolleri ve sistem durumuna tepki veren animasyonlu ikonlar. Bir ikona tıklayarak React kodunu kopyala.":"Original SVG symbols and state-driven motion icons. Click any icon to copy its React code."}</p></header>
    <InstallCommand url="https://harvex-fui.vercel.app/r/graphics-icons-motion-icons.json" copyLabel={tr?"Kopyala":"Copy"} copiedLabel={tr?"Kopyalandı":"Copied"}/>
    <InstallCommand url="https://harvex-fui.vercel.app/r/graphics-symbols.json" copyLabel={tr?"Sembolleri kopyala":"Copy symbols command"} copiedLabel={tr?"Kopyalandı":"Copied"}/>
    <IconExplorer locale={locale}/>
  </main></PageFrame></div>
}
