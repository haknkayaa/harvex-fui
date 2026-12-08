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
import { CinematicBackground } from "@/components/obsidian/cinematic-background";
import { GraphicsHero } from "@/components/docs/graphics-hero";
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
      <section className="relative isolate overflow-hidden px-5 pb-12 pt-12 sm:px-10 lg:pt-16">
        <CinematicBackground variant="grid" intensity={0.19}/>
        <div className="relative grid items-center gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="min-w-0">
            <div className="mb-6 font-site-mono text-[10px] tracking-[.2em] text-site-subtle">HARVEX / FUNCTIONAL FUTURISTIC INTERFACES</div>
            <h1 className="font-display text-[clamp(40px,5.5vw,76px)] leading-[1.04] tracking-[-0.045em]">Sinematik arayüzler.<br/><span className="text-site-subtle">Gerçek uygulamalar.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-site-subtle sm:text-lg">React için programlanabilir HUD grafikleri, animasyonlu parçacık sistemleri, bilimsel görselleştirmeler ve fonksiyonel UI bileşenleri.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link href="/tr/atlas" className="inline-flex h-11 items-center gap-2 rounded-md bg-site-fg px-5 text-sm font-medium text-site-bg hover:opacity-85">Graphics Atlas <ArrowRight size={16}/></Link><Link href="/tr/docs" className="inline-flex h-11 items-center gap-2 rounded-md border border-site-border px-5 text-sm hover:bg-site-muted">Dokümantasyon <ArrowUpRight size={15}/></Link></div>
            <div className="mt-6 max-w-xl"><CodeBlock compact code="npx shadcn@latest add https://harvex-fui.vercel.app/r/harvex-fui.json" copyLabel={dict.docs.copy} copiedLabel={dict.docs.copied}/></div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-site-border pt-4 font-site-mono text-xs text-site-subtle"><span>{atlasEntries.length} GRAPHICS</span><span>67 SYMBOLS · 12 MOTION ICONS</span><span>REACT / SVG / CANVAS</span></div>
          </div>
          <GraphicsHero/>
        </div>
      </section>
      <section id="examples" className="border-y border-site-border px-5 py-14 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div className="max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">01 / BUILT WITH HARVEX</span><h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">Tek tek parçalar. Tam bir deneyim.</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Uzamsal analizden haberleşme sistemlerine: gerçek bileşenlerle çalışan teknik ekranları keşfet.</p></div><Link href="/tr/examples" className="inline-flex items-center gap-2 text-sm font-medium">Tüm örnekler <ArrowUpRight size={15} /></Link></div>
        <ExampleGallery />
      </section>

      <section className="px-5 py-14 sm:px-10"><div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div className="max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">02 / GRAPHICS ENGINE</span><h2 className="mt-3 font-display text-3xl tracking-tight">Kendi grafiklerini oluştur.</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Dairesel grafikler, teknik çizimler ve mekânsal görselleştirmeler. İhtiyaç duyduğunda aynı sistemin içinde.</p></div><Link href="/tr/atlas" className="text-sm font-medium">{atlasEntries.length} grafik · Atlas'ı keşfet ↗</Link></div><div className="grid gap-4 md:grid-cols-3">{graphics.map((graphic) => <Link key={graphic.slug} href={`/tr/docs/components/graphics/${graphic.slug}`} className="group overflow-hidden rounded-2xl border border-site-border hover:border-site-border-strong"><div className="obs-stage flex h-60 items-center justify-center overflow-hidden p-5"><GraphicCardPreview slug={graphic.slug} /></div><div className="space-y-2 p-5"><div className="font-site-mono text-[10px] text-site-faint">{graphic.name}</div><h3 className="text-base font-semibold">{graphic.title}</h3><p className="text-sm leading-relaxed text-site-subtle">{graphic.text}</p></div></Link>)}</div></section>

      <section className="mx-5 mb-12 flex flex-wrap items-center justify-between gap-4 border-y border-site-border py-6 sm:mx-10"><div><h2 className="font-display text-2xl">HARVEX Icons</h2><p className="mt-2 text-sm text-site-subtle">Teknik SVG sembolleri ve sistem durumuna tepki veren animasyonlu ikonlar.</p></div><Link href="/tr/icons" className="inline-flex items-center gap-2 text-sm font-medium">İkonları keşfet <ArrowUpRight size={16}/></Link></section>
      <section className="px-5 py-10 sm:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><span className="font-site-mono text-[10px] tracking-[.2em] text-site-faint">MOTION / DESIGN SYSTEM</span><h2 className="mt-3 font-display text-3xl">Arayüzün yaşayan katmanları.</h2><p className="mt-2 text-sm text-site-subtle">Teknik hareket, mat dolgu ve renk temaları. Neon olmadan.</p></div><Link href="/tr/configurator" className="inline-flex items-center gap-2 rounded-md border border-site-border px-4 py-2 text-sm hover:bg-site-muted">Tema configurator <ArrowUpRight size={15}/></Link></div>
        <div className="grid gap-3 md:grid-cols-3">{(["grid","orbital","signal"] as const).map((variant,i)=><Link key={variant} href="/tr/docs/components/cinematic-background" className="obs-stage group relative isolate flex min-h-40 flex-col justify-between overflow-hidden rounded-xl border border-site-border p-5 hover:border-site-border-strong"><CinematicBackground variant={variant} intensity={.85}/><span className="relative font-mono text-[10px] tracking-widest text-[var(--obs-accent)]">FX / 0{i+1}</span><span className="relative flex items-center justify-between font-medium capitalize text-[var(--obs-text)]">{variant} <ArrowUpRight size={15}/></span></Link>)}</div>
        <div className="mt-4 flex flex-wrap gap-5 text-sm"><Link href="/tr/docs/components/hero">Hero bileşeni ↗</Link><Link href="/tr/docs/components/navigation">Yatay / dikey navigasyon ↗</Link><Link href="/tr/docs/components">Tüm bileşen kategorileri ↗</Link></div>
      </section>
      <section id="everyday" className="scroll-mt-20 px-5 py-14 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div className="max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">03 / EVERYDAY COMPONENTS</span><h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">Güzel görünür. İş de görür.</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Üzerine gel, tıkla, değiştir. Yaygın bileşenleri farklı yüzeyler, durumlar ve kontrollü hareketlerle keşfet.</p></div><Link href="/tr/docs/components" className="inline-flex items-center gap-2 text-sm font-medium">{componentCatalog.length} bileşeni incele <ArrowUpRight size={15} /></Link></div>
        <EverydayShowcase />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-site-subtle"><span>↔ Açık ve koyu tema</span><span>⌨ Klavye etkileşimleri</span><span>◌ Azaltılmış hareket desteği</span><span>↗ Kopyalanabilir kaynak kod</span></div>
      </section>

      <section id="extended-controls" className="px-5 pb-14 sm:px-10">
        <div className="mb-7 max-w-xl"><span className="font-site-mono text-[10px] tracking-[0.2em] text-site-faint">MORE WAYS TO INTERACT</span><h2 className="mt-3 font-display text-3xl">Ürününü tamamlayan parçalar.</h2><p className="mt-3 text-sm leading-relaxed text-site-subtle">Seçim, arama, açılır yüzeyler ve tarih kontrolleri. Her bileşenin üç farklı varyasyonunu dokümanda karşılaştır.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{referenceComponentCatalog.map((component) => <article key={component.slug} className="overflow-hidden rounded-2xl border border-site-border"><div className="obs-stage flex min-h-56 items-center justify-center overflow-hidden p-5"><ComponentCardPreview slug={component.slug} /></div><Link href={`/tr/docs/components/${component.slug}`} className="block space-y-2 p-5 transition-colors hover:bg-site-muted"><h3 className="text-sm font-semibold">{component.name}</h3><p className="text-xs leading-relaxed text-site-subtle">{component.summary.tr}</p><span className="block text-xs font-medium">3 varyasyonu incele ↗</span></Link></article>)}</div>
      </section>

      <section className="mx-5 mb-14 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-site-border bg-site-muted p-8 sm:mx-10"><div><h2 className="font-display text-2xl">Kendi arayüzünü kur.</h2><p className="mt-2 text-sm text-site-subtle">Kaynak kod senin. Görünümü, hareketi ve davranışı sen belirle.</p></div><Link href="/tr/docs/components" className="inline-flex items-center gap-2 rounded-lg bg-site-fg px-5 py-3 text-sm text-site-bg">Bileşen kataloğu <ArrowRight size={16} /></Link></section>
    </main>
    <footer className="border-t border-site-border"><div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-site-subtle sm:px-10"><span>Harvex FUI · React + Tailwind</span><div className="flex gap-5"><Link href="/tr/docs">Türkçe</Link><Link href="/en/docs">English</Link><a href="/llms.txt">llms.txt</a></div></div></footer>
  </PageFrame></div>;
}
