import Link from "next/link";
import {notFound} from "next/navigation";
import {DocsShell} from "@/components/docs/docs-shell";
import {UnifiedCatalog} from "@/components/docs/unified-catalog";
import {componentCatalog} from "@/lib/docs-catalog";
import {atlasEntries} from "@/lib/atlas";
import {discoveryEntries} from "@/lib/discovery-groups";
import {isValidLocale} from "@/lib/i18n";
export function generateStaticParams(){return [{locale:"tr"},{locale:"en"}]}
export default async function ComponentsPage({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params;if(!isValidLocale(locale))notFound();const tr=locale==="tr";
  const entries=discoveryEntries(componentCatalog,atlasEntries.map(({slug,name,category,summary})=>({slug,name,category,summary}))).map(({slug,name,category,summary,kind,group})=>({slug,name,category,summary,kind,group}));
  return <DocsShell locale={locale}><div className="space-y-7"><header className="space-y-3"><h1 className="font-display text-4xl">{tr?"Komponentler":"Components"}</h1><p className="text-site-subtle">{tr?`${entries.length} arayüz ve grafik bileşeni. İhtiyacına göre kategorilerden keşfet, ara ve kur.`:`${entries.length} UI and graphic components. Browse by purpose, search and install.`}</p><div className="flex flex-wrap gap-3 text-sm"><Link href={`/${locale}/icons`} className="underline underline-offset-4">{tr?"İkon kütüphanesi":"Icon library"}</Link><Link href={`/${locale}/configurator`} className="underline underline-offset-4">Configurator</Link><Link href={`/${locale}/atlas`} className="underline underline-offset-4">Graphics Atlas</Link></div></header><UnifiedCatalog locale={locale} entries={entries}/></div></DocsShell>;
}
