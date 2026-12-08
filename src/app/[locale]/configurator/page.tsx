import {notFound} from "next/navigation";
import {isValidLocale} from "@/lib/i18n";
import {SiteHeader} from "@/components/docs/site-header";
import {PageFrame} from "@/components/docs/docs-shell";
import {ThemeConfigurator} from "@/components/docs/theme-configurator";
export function generateStaticParams(){return [{locale:"tr"},{locale:"en"}]}
export default async function ConfiguratorPage({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params;if(!isValidLocale(locale))notFound();
  const tr=locale==="tr";
  return <div className="min-h-screen bg-site-bg text-site-fg"><SiteHeader locale={locale}/><PageFrame><main className="space-y-8 px-4 py-10 sm:px-6 lg:py-14"><header className="border-b border-site-border pb-6"><p className="font-site-mono text-xs tracking-widest text-site-faint">HARVEX / DESIGN SYSTEM</p><h1 className="mt-3 font-display text-4xl sm:text-5xl">{tr?"Tema configurator":"Theme configurator"}</h1><p className="mt-3 max-w-2xl text-site-subtle">{tr?"Renkleri ve tasarım token'larını düzenle, JSON veya YAML içe aktar, gerçek bileşenlerde sonucu gör ve tema çıktısını kullan.":"Edit design tokens, import JSON or YAML, preview on real components and export your theme."}</p></header><ThemeConfigurator locale={locale}/></main></PageFrame></div>;
}
