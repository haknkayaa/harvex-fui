import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ButtonVariations, CardVariations, DisclosureVariations, FeedbackVariations, FormVariations, NavigationVariations } from "./everyday-demos";

const panels = [
  { slug: "button", number: "01", title: "Bir tık. Bir karşılık.", summary: "Komut, ikon, soft ve outline. Yüklenme ve başarı durumlarıyla.", component: ButtonVariations },
  { slug: "input", number: "02", title: "Formlar, işin merkezinde.", summary: "Doğrulama, odak, yardım metni ve bildirim tercihleri.", component: FormVariations },
  { slug: "tabs", number: "03", title: "İçerik yerini bulsun.", summary: "Pill ve rail sekmeler. Klavyeyle gezilebilir, geçişleri hareketli.", component: NavigationVariations },
  { slug: "card", number: "04", title: "Bir karttan fazlası.", summary: "Seçilebilir, yükseltilmiş ve etkileşimli yüzeyler.", component: CardVariations },
  { slug: "toast", number: "05", title: "Durumu açıkça anlat.", summary: "Başarı, uyarı ve hata. Değişen durumlara anlık geri bildirim.", component: FeedbackVariations },
  { slug: "accordion", number: "06", title: "Gerektiğinde açılır.", summary: "Akıcı açılışlar ve okunabilir içerikle daha sakin ekranlar.", component: DisclosureVariations },
];

export function EverydayShowcase() {
  return <div className="grid gap-4 lg:grid-cols-2">{panels.map(({ component: Demo, ...panel }) => <article key={panel.slug} className="overflow-hidden rounded-2xl border border-site-border bg-site-surface">
    <div className="flex items-start justify-between gap-4 px-6 pb-5 pt-6"><div><span className="font-site-mono text-[10px] tracking-[0.18em] text-site-faint">EVERYDAY / {panel.number}</span><h3 className="mt-2 font-display text-xl">{panel.title}</h3><p className="mt-2 max-w-sm text-sm leading-relaxed text-site-subtle">{panel.summary}</p></div><Link href={`/tr/docs/components/${panel.slug}`} aria-label={`${panel.title} dokümantasyonu`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-site-border transition-colors hover:bg-site-muted"><ArrowUpRight size={16} /></Link></div>
    <div className="obs-stage relative flex min-h-[300px] items-center px-6 py-8 sm:px-8"><div className="obs-dot-grid pointer-events-none absolute inset-0 opacity-30" /><div className="relative w-full"><Demo /></div></div>
  </article>)}</div>;
}
