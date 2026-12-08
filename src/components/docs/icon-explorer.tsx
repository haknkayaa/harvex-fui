"use client";

import * as React from "react";
import { Check, Copy, Search, X } from "lucide-react";
import { motionIconCatalog, type IconState } from "@/components/harvex/icons/motion-icons";
import { SYMBOLS } from "@/components/harvex/symbols/glyphs";
import { SymbolGlyph } from "@/components/harvex/symbols/symbols";

import { categories, filterIcons, type Category, type Kind } from "@/lib/icon-catalog-filter";

type Locale = "tr" | "en";

const motionEntries = motionIconCatalog.map((icon) => ({
  ...icon, key: icon.name, label: icon.name.replace(/Icon$/, "").replace(/([a-z])([A-Z])/g, "$1 $2"),
  category: icon.category.toLowerCase() as Category, kind: "motion" as const,
}));
const symbolEntries = Object.entries(SYMBOLS).map(([key, glyph]) => ({
  key, label: glyph.label, category: glyph.category, kind: "symbol" as const,
}));
const catalog = [...motionEntries, ...symbolEntries];

export function IconExplorer({ locale }: { locale: Locale }) {
  const tr = locale === "tr";
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState<Category | "all">("all");
  const [kind, setKind] = React.useState<Kind>("all");
  const [state, setState] = React.useState<IconState>("active");
  const [size, setSize] = React.useState(40);
  const [speed, setSpeed] = React.useState(1);
  const [copied, setCopied] = React.useState("");
  const [message, setMessage] = React.useState("");
  const typed = filterIcons(catalog, search, kind);
  const matching = filterIcons(typed, "", "all", category);
  const reset = () => { setSearch(""); setCategory("all"); setKind("all"); };
  const copy = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(key);
      setMessage(tr ? `${key}: React kodu kopyalandı` : `${key}: React code copied`);
    } catch {
      setCopied("");
      setMessage(tr ? "Kopyalama başarısız" : "Copy failed");
    }
  };
  const typeChoices: { key: Kind; label: string; count: number }[] = [
    { key: "all", label: tr ? "Tümü" : "All icons", count: catalog.length },
    { key: "motion", label: tr ? "Animasyonlu" : "Animated", count: motionEntries.length },
    { key: "symbol", label: tr ? "Semboller" : "Symbols", count: symbolEntries.length },
  ];
  const categoryChoices = (Object.keys(categories) as Category[]).map((key) => ({
    key, label: categories[key][locale], count: typed.filter((entry) => entry.category === key).length,
  })).sort((a, b) => a.label.localeCompare(b.label, locale));
  const buttonClass = (active: boolean) => `flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-site-ring ${active ? "bg-site-muted font-medium text-site-fg" : "text-site-subtle hover:bg-site-muted hover:text-site-fg"}`;

  return (
    <div data-icon-catalog className="grid min-w-0 gap-7 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto" aria-label={tr ? "İkon filtreleri" : "Icon filters"}>
        <div role="group" aria-label={tr ? "İkon türü" : "Icon type"} className="space-y-1">
          <p className="px-3 pb-1 font-site-mono text-[10px] uppercase tracking-[.18em] text-site-faint">{tr ? "Koleksiyon" : "Collection"}</p>
          {typeChoices.map((item) => <button type="button" key={item.key} aria-pressed={kind === item.key} onClick={() => setKind(item.key)} className={buttonClass(kind === item.key)}>
            <span>{item.label}</span><span className="font-site-mono text-xs tabular-nums text-site-faint">{item.count}</span>
          </button>)}
        </div>
        <div className="border-t border-site-border pt-5">
          <p className="block px-3 pb-2 font-site-mono text-[10px] uppercase tracking-[.18em] text-site-faint">{tr ? "Kategori" : "Category"}</p>
          <select id="icon-category" aria-label={tr ? "Kategori" : "Category"} value={category} onChange={(event) => setCategory(event.target.value as Category | "all")} className="w-full rounded-md border border-site-border bg-site-surface px-3 py-2 text-sm lg:hidden">
            <option value="all">{tr ? "Tüm kategoriler" : "All categories"} ({typed.length})</option>
            {categoryChoices.map((item) => <option key={item.key} value={item.key}>{item.label} ({item.count})</option>)}
          </select>
          <div role="group" aria-label={tr ? "Kategoriler" : "Categories"} className="hidden space-y-0.5 lg:block">
            <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")} className={buttonClass(category === "all")}><span>{tr ? "Tüm kategoriler" : "All categories"}</span><span className="font-site-mono text-xs text-site-faint">{typed.length}</span></button>
            {categoryChoices.map((item) => <button type="button" key={item.key} aria-pressed={category === item.key} onClick={() => setCategory(item.key)} className={buttonClass(category === item.key)}>
              <span>{item.label}</span><span className="font-site-mono text-xs tabular-nums text-site-faint">{item.count}</span>
            </button>)}
          </div>
        </div>
      </aside>
      <div className="min-w-0 space-y-5">
        <div className="space-y-4 rounded-xl border border-site-border bg-site-surface p-4">
          <div><label htmlFor="icon-search" className="block text-sm font-medium">{tr ? "Ara" : "Search"}</label>
            <div className="relative mt-2">
              <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-site-faint"/>
              <input id="icon-search" type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={tr ? "İkon adı, kategori veya anahtar kelime…" : "Icon name, category or keyword…"} className="w-full rounded-md border border-site-border bg-site-bg py-3 pl-10 pr-10 text-sm focus-visible:outline-2 focus-visible:outline-site-ring"/>
              {search && <button type="button" aria-label={tr ? "Aramayı temizle" : "Clear search"} onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-site-subtle hover:bg-site-muted"><X size={16}/></button>}
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3 border-t border-site-border pt-4">
            <label className="text-xs text-site-subtle">{tr ? "Durum" : "State"}<select value={state} onChange={(event) => setState(event.target.value as IconState)} className="mt-2 block rounded-md border border-site-border bg-site-bg p-2 text-sm text-site-fg">{(["idle","active","warning","offline"] as const).map((value) => <option key={value}>{value}</option>)}</select></label>
            <label className="min-w-24 flex-1 text-xs text-site-subtle">{tr ? "Boyut" : "Size"} · {size}px<input type="range" min="16" max="64" value={size} onChange={(event) => setSize(Number(event.target.value))} className="mt-3 block w-full accent-[var(--obs-accent)]"/></label>
            <label className="min-w-24 flex-1 text-xs text-site-subtle">{tr ? "Hız" : "Speed"} · {speed}×<input type="range" min=".5" max="2" step=".25" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="mt-3 block w-full accent-[var(--obs-accent)]"/></label>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" data-icon-result-count className="text-sm text-site-subtle"><strong className="font-medium text-site-fg">{matching.length}</strong> / {catalog.length} {tr ? "ikon" : "icons"}{category !== "all" && <> · {categories[category][locale]}</>}</p>
          {(search || category !== "all" || kind !== "all") && <button type="button" onClick={reset} className="rounded-md border border-site-border px-3 py-1.5 text-sm text-site-subtle hover:bg-site-muted">{tr ? "Filtreleri temizle" : "Reset filters"}</button>}
        </div>
        {matching.length ? <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-site-border bg-site-border sm:grid-cols-3 xl:grid-cols-5">
          {matching.map((entry) => {
            const isMotion = entry.kind === "motion";
            const code = isMotion ? `import { ${entry.name} } from "@/components/harvex/icons/motion-icons";\n<${entry.name} size={${size}} state="${state}" speed={${speed}} />` : `import { SymbolGlyph } from "@/components/harvex/symbols/symbols";\n<SymbolGlyph name="${entry.key}" size={${size}} />`;
            return <button type="button" key={entry.key} data-icon-key={entry.key} data-icon-kind={entry.kind} data-icon-category={entry.category} title={tr ? "React kodunu kopyala" : "Copy React code"} onClick={() => copy(entry.key, code)} className="group relative flex min-h-36 min-w-0 flex-col items-center justify-center gap-2 bg-site-bg p-3 text-site-fg transition-colors hover:bg-site-muted focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-site-ring">
              <span className="absolute left-2 top-2 font-site-mono text-[9px] uppercase tracking-wide text-site-faint">{isMotion ? "Motion" : "SVG"}</span>
              <span className="absolute right-2 top-2 text-site-faint">{copied === entry.key ? <Check size={13}/> : <Copy size={13}/>}</span>
              <span className="flex h-16 items-center justify-center" aria-hidden="true">{isMotion ? <entry.Component size={size} state={state} speed={speed}/> : <SymbolGlyph name={entry.key} size={size}/>}</span>
              <span className="w-full break-words text-center text-xs">{isMotion ? entry.name : entry.label}</span>
              <span className="text-center text-[10px] text-site-faint">{copied === entry.key ? (tr ? "Kopyalandı" : "Copied") : categories[entry.category][locale]}</span>
            </button>;
          })}
        </div> : <div className="rounded-xl border border-dashed border-site-border py-16 text-center"><Search size={24} className="mx-auto mb-3 text-site-faint"/><p className="font-medium">{tr ? "Sonuç bulunamadı" : "No matching icons"}</p><p className="mt-2 text-sm text-site-subtle">{tr ? "Başka bir kelime deneyin veya filtreleri temizleyin." : "Try another keyword or reset the filters."}</p><button type="button" onClick={reset} className="mt-4 rounded-md border border-site-border px-4 py-2 text-sm hover:bg-site-muted">{tr ? "Tüm ikonları göster" : "Show all icons"}</button></div>}
        <p className="sr-only" role="status">{message}</p>
      </div>
    </div>
  );
}
