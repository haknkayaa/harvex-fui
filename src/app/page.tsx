import { referenceComponentCatalog } from "@/lib/reference-components";
import { ComponentCardPreview } from "@/components/docs/component-card-preview";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getDict } from "@/lib/i18n";
import { componentCatalog } from "@/lib/docs-catalog";
import { atlasEntries } from "@/lib/atlas";
import { CodeBlock } from "@/components/docs/code-block";
import { EverydayShowcase } from "@/components/docs/everyday-showcase";
import { ExampleGallery } from "@/components/docs/example-gallery";
import { MacbookPreview } from "@/components/docs/macbook-preview";
import { GraphicCardPreview } from "@/components/docs/graphic-card-preview";
import { SiteHeader } from "@/components/docs/site-header";
import { PageFrame } from "@/components/docs/docs-shell";

const graphics = [
  { slug: "diagnostic-rings", name: "DiagnosticRings", title: "Dairesel enstrümanlar", text: "Skalalar, halkalar ve tipli veriyle çalışan göstergeler." },
  { slug: "axes-rulers", name: "CoordinateAxis · ScaleRuler", title: "Teknik çerçeveler", text: "Ölçü çizgileri, eksenler ve ortak koordinat alanları." },
  { slug: "wireframe-globe", name: "WireframeGlobe", title: "Mekânsal grafikler", text: "Haritalar, küreler ve üç boyutlu veri katmanları." },
];

export default function HomePage() {
  const dict = getDict("tr");
  return <div className="min-h-screen bg-site-bg text-site-fg"><SiteHeader locale="tr" /><PageFrame>
    <main>
      <section className="relative overflow-hidden px-5 pb-6 pt-14 sm:px-10 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-site-border bg-site-surface px-3 py-1.5 text-[11px] text-site-subtle"><span className="h-1.5 w-1.5 rounded-full bg-site-new" />REACT 19 <span className="mx-1 text-site-border-strong">/</span> TAILWIND CSS V4 <span className="mx-1 text-site-border-strong">/</span> OPEN SOURCE</div>
          <h1 className="font-display text-[clamp(42px,6vw,76px)] leading-[1.04] tracking-[-0.04em]">Her gün kullandığın arayüzlere.<br /><span className="text-site-subtle">Biraz daha karakter.</span></h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-site-subtle sm:text-lg">Butonlar, formlar, kartlar ve geri bildirimler. Teknik bir görsel dil, işe yarayan etkileşimler ve her duruma hazır React bileşenleri.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="#everyday" className="inline-flex h-11 items-center gap-2 rounded-lg bg-site-fg px-5 text-sm font-medium text-site-bg hover:opacity-85">Bileşenleri dene <ArrowRight size={16} /></Link><Link href="/tr/docs" className="inline-flex h-11 items-center gap-2 rounded-lg border border-site-border px-5 text-sm hover:bg-site-muted">Dokümantasyon <ArrowUpRight size={15} /></Link></div>
          <div className="mx-auto mt-6 max-w-xl text-left"><CodeBlock compact code="npx shadcn@latest add https://harvex-fui.vercel.app/r/harvex-fui.json" copyLabel={dict.docs.copy} copiedLabel={dict.docs.copied} /></div>
        </div>
        <Link href="/tr/examples/ops-center" aria-label="Çalışma alanı örneğini aç" className="group mx-auto mt-12 block max-w-[1060px] rounded-2xl focus-visible:outline-2 focus-visible:outline-site-ring"><MacbookPreview slug="ops-center" title="Çalışma alanı" priority /></Link>
        <div className="mx-auto mt-5 flex max-w-[960px] flex-wrap items-center justify-between gap-3 border-b border-site-border pb-8 text-xs text-site-subtle"><span>Gerçek bileşenler. Çalışan bir ürün arayüzü.</span><Link href="/tr/examples/ops-center" className="inline-flex items-center gap-2 font-medium text-site-fg">Canlı örneği aç <ArrowUpRight size={14} /></Link></div>
      </section>

      <section id="everyday" className="scroll-mt-20 px-5 py-14 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div className="max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">01 / EVERYDAY COMPONENTS</span><h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">Güzel görünür. İş de görür.</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Üzerine gel, tıkla, değiştir. Yaygın bileşenleri farklı yüzeyler, durumlar ve kontrollü hareketlerle keşfet.</p></div><Link href="/tr/docs/components" className="inline-flex items-center gap-2 text-sm font-medium">{componentCatalog.length} bileşeni incele <ArrowUpRight size={15} /></Link></div>
        <EverydayShowcase />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-site-subtle"><span>↔ Açık ve koyu tema</span><span>⌨ Klavye etkileşimleri</span><span>◌ Azaltılmış hareket desteği</span><span>↗ Kopyalanabilir kaynak kod</span></div>
      </section>

      <section id="extended-controls" className="px-5 pb-14 sm:px-10">
        <div className="mb-7 max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">MORE WAYS TO INTERACT</span><h2 className="mt-3 font-display text-3xl">Ürününü tamamlayan parçalar.</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Seçim, arama, açılır yüzeyler ve tarih kontrolleri. Her bileşenin üç farklı varyasyonunu dokümanda karşılaştır.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{referenceComponentCatalog.map((component) => <article key={component.slug} className="overflow-hidden rounded-2xl border border-site-border"><div className="obs-stage flex min-h-56 items-center justify-center overflow-hidden p-5"><ComponentCardPreview slug={component.slug} /></div><Link href={`/tr/docs/components/${component.slug}`} className="block space-y-2 p-5 transition-colors hover:bg-site-muted"><h3 className="text-sm font-semibold">{component.name}</h3><p className="text-xs leading-relaxed text-site-subtle">{component.summary.tr}</p><span className="block text-xs font-medium">3 varyasyonu incele ↗</span></Link></article>)}</div>
      </section>

      <section id="examples" className="border-y border-site-border px-5 py-14 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div className="max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">02 / BUILT WITH HARVEX</span><h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">Tek tek parçalar. Tam bir deneyim.</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Çalışma alanından bulut yönetimine. Bileşenlerin gerçek ekranlarda nasıl bir araya geldiğini gör.</p></div><Link href="/tr/examples" className="inline-flex items-center gap-2 text-sm font-medium">Tüm örnekler <ArrowUpRight size={15} /></Link></div>
        <ExampleGallery />
      </section>

      <section className="px-5 py-14 sm:px-10"><div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div className="max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">03 / GRAPHICS ENGINE</span><h2 className="mt-3 font-display text-3xl tracking-tight">Daha teknik bir şey mi?</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Dairesel grafikler, teknik çizimler ve mekânsal görselleştirmeler. İhtiyaç duyduğunda aynı sistemin içinde.</p></div><Link href="/tr/atlas" className="text-sm font-medium">{atlasEntries.length} grafik · Atlas'ı keşfet ↗</Link></div><div className="grid gap-4 md:grid-cols-3">{graphics.map((graphic) => <Link key={graphic.slug} href={`/tr/docs/components/graphics/${graphic.slug}`} className="group overflow-hidden rounded-2xl border border-site-border hover:border-site-border-strong"><div className="obs-stage flex h-60 items-center justify-center overflow-hidden p-5"><GraphicCardPreview slug={graphic.slug} /></div><div className="space-y-2 p-5"><div className="font-site-mono text-[10px] text-site-faint">{graphic.name}</div><h3 className="text-base font-semibold">{graphic.title}</h3><p className="text-sm leading-relaxed text-site-subtle">{graphic.text}</p></div></Link>)}</div></section>

      <section className="mx-5 mb-14 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-site-border bg-site-muted p-8 sm:mx-10"><div><h2 className="font-display text-2xl">Kendi arayüzünü kur.</h2><p className="mt-2 text-sm text-site-subtle">Kaynak kod senin. Görünümü, hareketi ve davranışı sen belirle.</p></div><Link href="/tr/docs/components" className="inline-flex items-center gap-2 rounded-lg bg-site-fg px-5 py-3 text-sm text-site-bg">Bileşen kataloğu <ArrowRight size={16} /></Link></section>
    </main>
    <footer className="border-t border-site-border"><div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-site-subtle sm:px-10"><span>Harvex FUI · React + Tailwind</span><div className="flex gap-5"><Link href="/tr/docs">Türkçe</Link><Link href="/en/docs">English</Link><a href="/llms.txt">llms.txt</a></div></div></footer>
  </PageFrame></div>;
}
