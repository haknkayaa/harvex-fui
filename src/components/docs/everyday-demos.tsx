"use client";

import * as React from "react";
import { ArrowDownToLine, ArrowUpRight, Check, Copy, Folder, Plus, RotateCcw, Send, ShieldCheck, Sparkles } from "lucide-react";
import { TacticalButton, TacticalInput, TacticalTabs, TacticalCard, TacticalBadge, TacticalSwitch, TacticalProgress, TacticalToast, TacticalAccordion, type TacticalToastItem } from "@/components/obsidian";

export function ButtonVariations() {
  const [state, setState] = React.useState<"idle" | "loading" | "done">("idle");
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const publish = () => {
    if (state === "done") { setState("idle"); return; }
    setState("loading");
    timer.current = setTimeout(() => setState("done"), 1100);
  };
  return <div className="w-full space-y-7">
    <div className="flex flex-wrap items-center gap-2.5">
      <TacticalButton variant="primary" motion="sweep" loading={state === "loading"} loadingLabel="YAYINLANIYOR" onClick={publish}>{state === "done" ? <><Check size={14} /> YAYINLANDI</> : <><ArrowUpRight size={14} /> YAYINLA</>}</TacticalButton>
      <TacticalButton variant="soft" motion="lift" onClick={async () => { try { await navigator.clipboard.writeText("npx shadcn@latest add https://harvex-fui.vercel.app/r/button.json"); setCopied(true); } catch { setCopied(false); } }}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "KOPYALANDI" : "KOPYALA"}</TacticalButton>
      <TacticalButton variant="outline" size="icon" aria-label="İndirme bildirimi" onClick={() => { const url = URL.createObjectURL(new Blob(["Harvex FUI / component demo"], { type: "text/plain" })); const link = document.createElement("a"); link.href = url; link.download = "harvex-demo.txt"; link.click(); URL.revokeObjectURL(url); }}><ArrowDownToLine size={15} /></TacticalButton>
    </div>
    <div className="flex flex-wrap items-center gap-3 border-t border-[var(--obs-ink)]/10 pt-5">
      <TacticalButton size="sm" code="01" chamfer motion="sweep">KOMUT</TacticalButton>
      <TacticalButton variant="ghost" size="sm" onClick={() => { setState("idle"); setCopied(false); }}><RotateCcw size={12} /> SIFIRLA</TacticalButton>
      <TacticalButton variant="danger" size="sm" disabled>ERİŞİM YOK</TacticalButton>
    </div>
    <p className="font-mono text-[10px] tracking-wider text-[var(--obs-text-dim)]">HOVER → PRESS → LOADING → SUCCESS</p>
  </div>;
}

export function FormVariations() {
  const [email, setEmail] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const [enabled, setEnabled] = React.useState(true);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return <form className="w-full space-y-4" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }} noValidate>
    <TacticalInput label="ÇALIŞMA ALANI" variant="filled" defaultValue="Orbital Studio" prefixTag="WS" />
    <TacticalInput label="TAKIM ARKADAŞI DAVET ET" placeholder="isim@studio.com" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setSubmitted(false); }} error={submitted && !valid ? "Geçerli bir e-posta adresi girin." : undefined} hint={submitted && valid ? "Davet hazırlandı. Bu bir etkileşim demosudur." : "Outline, filled ve underline varyasyonları."} />
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1"><TacticalSwitch checked={enabled} onCheckedChange={setEnabled} label="BİLDİRİMLER" /><TacticalButton type="submit" variant="soft" size="sm"><Send size={12} /> DAVET ET</TacticalButton></div>
  </form>;
}

export function NavigationVariations() {
  return <div className="w-full space-y-6"><TacticalTabs variant="pill" items={[
    { id: "overview", label: "GENEL", content: <div className="space-y-3"><div className="flex items-center justify-between"><span>Çalışma alanı</span><TacticalBadge variant="nominal">AKTİF</TacticalBadge></div><TacticalProgress value={76} variant="segmented" label="AYLIK KULLANIM" /></div> },
    { id: "activity", label: "AKIŞ", content: <div className="space-y-3 text-xs"><p>09:42 · Tasarım sistemi güncellendi.</p><p>09:38 · İki yeni dosya eklendi.</p><p>09:12 · Üretim ortamı senkronize edildi.</p></div> },
    { id: "settings", label: "AYARLAR", content: <TacticalInput variant="underline" label="PROJE ADI" defaultValue="Harvex Studio" /> },
  ]} /><TacticalTabs variant="rail" items={[{ id: "all", label: "TÜMÜ", code: "24" }, { id: "active", label: "AKTİF", code: "08" }, { id: "archived", label: "ARŞİV", code: "16" }]} /></div>;
}

export function CardVariations() {
  const [selected, setSelected] = React.useState("design");
  return <div className="grid w-full gap-3 sm:grid-cols-2">{[{ id: "design", name: "Tasarım sistemi", icon: Sparkles, count: "24 bileşen", variant: "interactive" as const }, { id: "assets", name: "Proje dosyaları", icon: Folder, count: "128 dosya", variant: "elevated" as const }].map((item) => <TacticalCard key={item.id} variant={item.variant} brackets={false} trace={selected === item.id} className="h-full">
    <item.icon size={23} className="mb-6 text-[var(--obs-accent)]" /><h4 className="text-sm font-medium">{item.name}</h4><p className="mb-5 mt-1 text-xs text-[var(--obs-text-muted)]">{item.count}</p><TacticalButton size="sm" variant={selected === item.id ? "soft" : "outline"} onClick={() => setSelected(item.id)}>{selected === item.id ? <Check size={12} /> : <Plus size={12} />}{selected === item.id ? "SEÇİLDİ" : "SEÇ"}</TacticalButton>
  </TacticalCard>)}</div>;
}

export function FeedbackVariations() {
  const [severity, setSeverity] = React.useState<"nominal" | "amber" | "crimson">("nominal");
  const [visible, setVisible] = React.useState(true);
  const messages = { nominal: ["Değişiklikler kaydedildi", "Tüm dosyalar çalışma alanınızla senkronize."], amber: ["Depolama alanı azalıyor", "Kullanılabilir alanın %85'i dolu."], crimson: ["Bağlantı kurulamadı", "Ayarlarınızı kontrol edip tekrar deneyin."] };
  const item: TacticalToastItem = { id: severity, title: messages[severity][0], message: messages[severity][1], severity, code: "WORKSPACE / STATUS" };
  return <div className="w-full space-y-5"><div className="flex flex-wrap gap-2">{(["nominal", "amber", "crimson"] as const).map((value, i) => <TacticalButton key={value} variant={value === severity ? "soft" : "ghost"} size="sm" onClick={() => { setSeverity(value); setVisible(true); }}>{["BAŞARILI", "UYARI", "HATA"][i]}</TacticalButton>)}</div><div className="min-h-28">{visible ? <TacticalToast key={severity} item={item} onDismiss={() => setVisible(false)} className="max-w-none shadow-none" /> : <TacticalButton variant="outline" onClick={() => setVisible(true)}>BİLDİRİMİ GÖSTER</TacticalButton>}</div><div className="flex flex-wrap gap-2"><TacticalBadge variant="nominal" pulse>ONLINE</TacticalBadge><TacticalBadge variant="amber">BEKLİYOR</TacticalBadge><TacticalBadge variant="outline">TASLAK</TacticalBadge></div></div>;
}

export function DisclosureVariations() {
  return <div className="w-full space-y-5"><TacticalAccordion items={[{ id: "delivery", title: "Teslimat ve güncellemeler", content: "Dosyalar projenize eklenir. Bileşenlerin görünümünü ve davranışını kendiniz düzenleyebilirsiniz." }, { id: "theme", title: "Tema ve erişilebilirlik", content: "Açık ve koyu tema, klavye etkileşimleri ve azaltılmış hareket tercihi desteklenir." }]} /><div className="flex items-center gap-3 text-xs text-[var(--obs-text-muted)]"><ShieldCheck size={16} className="text-[var(--obs-nominal)]" /> Kontrol sizde. Her durumun bir karşılığı var.</div></div>;
}
