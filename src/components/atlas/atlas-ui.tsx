"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInView } from "@/components/obsidian/motion";
import { ACCENT_PRESETS } from "@/components/obsidian";
import { ATLAS_CATEGORIES, atlasByCategory, defaults, getAtlasEntry, type AtlasCommon, type AtlasEntry, type ParamValues } from "@/lib/atlas";
import { CodeBlock, InstallCommand } from "@/components/docs/code-block";

type Locale = "tr" | "en";
const REGISTRY = "https://harvex-fui.vercel.app/r";

/* -------------------------------------------------------------------------- */
/*  Contact sheet                                                             */
/* -------------------------------------------------------------------------- */

function SheetTile({ entry, locale, common }: { entry: AtlasEntry; locale: Locale; common: Omit<AtlasCommon, "size"> }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const size = entry.wide ? 520 : 250;
  return (
    <Link
      href={`/${locale}/atlas/${entry.slug}`}
      className={cn("group relative flex flex-col justify-between border-b border-r border-[var(--obs-ink)]/[0.07] p-3 transition-colors hover:bg-[var(--obs-ink)]/[0.025]", entry.wide && "sm:col-span-2")}
    >
      <div ref={ref} className="pointer-events-none flex min-h-[220px] items-center justify-center overflow-hidden">{entry.render(defaults(entry), { ...common, size, animate: common.animate && inView })}</div>
      <div className="flex items-baseline justify-between gap-3 pt-2 font-mono text-[10.5px] tracking-[0.04em]">
        <span className="truncate text-[var(--obs-text)] group-hover:text-[var(--obs-ink)]">{entry.name}</span>
        <span className="shrink-0 text-[var(--obs-text-dim)]">{entry.slug}</span>
      </div>
    </Link>
  );
}

/** High-density browse view: every atlas entry on one dark canvas. */
export function AtlasContactSheet({ locale }: { locale: Locale }) {
  const [mono, setMono] = React.useState(false);
  const [animate, setAnimate] = React.useState(true);
  const groups = atlasByCategory();
  const common = { monochrome: mono, strokeScale: 1, animate };
  return (
    <div className="obs-stage">
      <div className="sticky top-16 z-20 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--obs-ink)]/10 bg-[var(--obs-bg)]/90 px-5 py-3 font-mono text-[11px] backdrop-blur">
        {groups.map((g) => {
          const cat = ATLAS_CATEGORIES.find((c) => c.id === g.id)!;
          return (
            <a key={g.id} href={`#${g.id}`} className="text-[var(--obs-text-muted)] hover:text-[var(--obs-ink)]">
              {cat.title[locale]} <span className="text-[var(--obs-text-dim)]">{g.entries.length}</span>
            </a>
          );
        })}
        <div className="ml-auto flex items-center gap-2">
          <Toggle on={mono} onChange={setMono} label={locale === "tr" ? "Monokrom" : "Monochrome"} />
          <Toggle on={animate} onChange={setAnimate} label={locale === "tr" ? "Hareket" : "Motion"} />
        </div>
      </div>
      {groups.map((g) => {
        const cat = ATLAS_CATEGORIES.find((c) => c.id === g.id)!;
        return (
          <section key={g.id} id={g.id} className="scroll-mt-32">
            <div className="flex items-baseline gap-4 border-b border-[var(--obs-ink)]/10 px-5 pb-3 pt-8">
              <h2 className="font-mono text-[12px] uppercase tracking-[0.2em] text-[var(--obs-text)]">{cat.title[locale]}</h2>
              <p className="text-[12px] text-[var(--obs-text-muted)]">{cat.blurb[locale]}</p>
            </div>
            <div className="grid border-l border-[var(--obs-ink)]/[0.07] sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {g.entries.map((e) => (
                <SheetTile key={e.slug} entry={e} locale={locale} common={common} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={cn("border px-2 py-1 text-[10.5px] tracking-[0.06em] transition-colors", on ? "border-[var(--obs-accent)] text-[var(--obs-ink)]" : "border-[var(--obs-ink)]/15 text-[var(--obs-text-muted)] hover:text-[var(--obs-ink)]")}
    >
      {label} {on ? "ON" : "OFF"}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Playground                                                                */
/* -------------------------------------------------------------------------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12px] font-medium text-site-fg">{label}</span>
      {children}
    </label>
  );
}

function Range({ value, min, max, step, onChange }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <input type="range" className="w-full accent-site-fg" value={value} min={min} max={max} step={step ?? 1} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="w-14 text-right font-site-mono text-[11px] tabular-nums text-site-subtle">{Number(value.toFixed(2))}</span>
    </div>
  );
}

export function AtlasPlayground({ slug, locale, labels }: { slug: string; locale: Locale; labels: { copy: string; copied: string } }) {
  const entry = getAtlasEntry(slug)!;
  const tr = locale === "tr";
  const [params, setParams] = React.useState<ParamValues>(() => defaults(entry));
  const [accent, setAccent] = React.useState<string | "theme" | "mono">("theme");
  const [custom, setCustom] = React.useState("#7FA8C9");
  const [strokeScale, setStrokeScale] = React.useState(1);
  const [size, setSize] = React.useState(entry.size ?? 400);
  const [animate, setAnimate] = React.useState(true);
  const [bg, setBg] = React.useState<"dark" | "grid" | "transparent">("grid");
  const [replay, setReplay] = React.useState(0);

  const common: AtlasCommon = {
    accent: accent === "theme" || accent === "mono" ? undefined : accent,
    monochrome: accent === "mono",
    strokeScale,
    size,
    animate,
  };

  return (
    <div className="@container space-y-6">
      <div className="grid overflow-hidden rounded-2xl border border-site-border @min-[800px]:grid-cols-[1fr_300px]">
        <div
          className={cn(
            "relative flex min-h-[520px] items-center justify-center overflow-auto p-6",
            bg === "transparent" ? "bg-[repeating-conic-gradient(#1a1d22_0_25%,#121418_0_50%)] [background-size:16px_16px]" : "obs-stage"
          )}
        >
          {bg === "grid" && <div className="obs-grid-bg pointer-events-none absolute inset-0 opacity-50" />}
          <div key={replay} className="relative">
            {entry.render(params, common)}
          </div>
          <button
            type="button"
            onClick={() => setReplay((r) => r + 1)}
            className="absolute right-3 top-3 flex items-center gap-1.5 border border-[var(--obs-ink)]/15 px-2 py-1 font-mono text-[10px] text-[var(--obs-text-muted)] hover:text-[var(--obs-ink)]"
          >
            <RotateCcw className="h-3 w-3" /> {tr ? "Tekrar oynat" : "Replay"}
          </button>
        </div>

        <div className="space-y-5 border-t border-site-border bg-site-surface p-5 @min-[800px]:border-l @min-[800px]:border-t-0">
          <Field label={tr ? "Renk" : "Colour"}>
            <div className="flex flex-wrap items-center gap-1.5">
              {[{ id: "theme", label: tr ? "Tema" : "Theme" }, { id: "mono", label: "Mono" }].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setAccent(o.id)}
                  className={cn("rounded-md border px-2 py-0.5 text-[11px]", accent === o.id ? "border-site-fg text-site-fg" : "border-site-border text-site-subtle")}
                >
                  {o.label}
                </button>
              ))}
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  title={p.label[locale]}
                  onClick={() => setAccent(p.hex)}
                  className={cn("h-5 w-5 rounded-full ring-offset-2", accent === p.hex && "ring-1 ring-site-fg")}
                  style={{ backgroundColor: p.hex }}
                />
              ))}
              <input
                type="color"
                value={custom}
                onChange={(e) => {
                  setCustom(e.target.value);
                  setAccent(e.target.value);
                }}
                className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                aria-label="Custom colour"
              />
            </div>
          </Field>
          <Field label={tr ? "Çizgi ölçeği" : "Stroke scale"}>
            <Range value={strokeScale} min={0.4} max={3} step={0.05} onChange={setStrokeScale} />
          </Field>
          <Field label={tr ? "Boyut (px)" : "Size (px)"}>
            <Range value={size} min={160} max={900} step={10} onChange={setSize} />
          </Field>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-[12px] text-site-fg">
              <input type="checkbox" checked={animate} onChange={(e) => setAnimate(e.target.checked)} />
              {tr ? "Animasyon" : "Animation"}
            </label>
            <select value={bg} onChange={(e) => setBg(e.target.value as typeof bg)} className="rounded-md border border-site-border bg-site-surface px-2 py-0.5 text-[12px]">
              <option value="grid">{tr ? "Izgara" : "Grid"}</option>
              <option value="dark">{tr ? "Koyu" : "Dark"}</option>
              <option value="transparent">{tr ? "Şeffaf" : "Transparent"}</option>
            </select>
          </div>
          {!!entry.params?.length && <div className="h-px bg-site-border" />}
          {entry.params?.map((p) => (
            <Field key={p.key} label={p.label}>
              {p.type === "number" ? (
                <Range value={Number(params[p.key])} min={p.min} max={p.max} step={p.step} onChange={(v) => setParams((s) => ({ ...s, [p.key]: v }))} />
              ) : p.type === "select" ? (
                <select
                  value={String(params[p.key])}
                  onChange={(e) => setParams((s) => ({ ...s, [p.key]: e.target.value }))}
                  className="w-full rounded-md border border-site-border bg-site-surface px-2 py-1 text-[12px]"
                >
                  {p.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input type="checkbox" checked={Boolean(params[p.key])} onChange={(e) => setParams((s) => ({ ...s, [p.key]: e.target.checked }))} />
              )}
            </Field>
          ))}
          <button type="button" onClick={() => setParams(defaults(entry))} className="text-[12px] text-site-subtle hover:text-site-fg">
            {tr ? "Varsayılana dön" : "Reset to defaults"}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-[15px] font-semibold">{tr ? "Kurulum" : "Installation"}</h2>
        <InstallCommand url={`${REGISTRY}/${entry.registry}.json`} copyLabel={labels.copy} copiedLabel={labels.copied} />
      </div>
      <div className="space-y-3">
        <h2 className="text-[15px] font-semibold">{tr ? "Kaynak örneği" : "Source example"}</h2>
        <CodeBlock code={entry.code(params)} label={`${entry.slug}.tsx`} copyLabel={labels.copy} copiedLabel={labels.copied} />
      </div>
    </div>
  );
}
