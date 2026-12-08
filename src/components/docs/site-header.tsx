"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getDict, type Locale } from "@/lib/i18n";
import { ACCENT_PRESETS, useObsidianTheme, type ColorTheme } from "@/components/obsidian";

/** Changes only the Obsidian accent inside themed previews. */
function AccentPicker({ locale }: { locale: Locale }) {
  const { preset, setPreset } = useObsidianTheme();
  return (
    <div
      className="hidden items-center gap-1 sm:flex"
      role="radiogroup"
      aria-label={locale === "tr" ? "Tema vurgu rengi" : "Theme accent color"}
    >
      {ACCENT_PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={preset === p.id}
          title={p.label[locale]}
          onClick={() => setPreset(p.id)}
          className={cn(
            "h-3.5 w-3.5 rounded-full ring-offset-2 ring-offset-site-bg transition-shadow",
            preset === p.id ? "ring-1 ring-site-fg" : "hover:ring-1 hover:ring-site-border-strong"
          )}
          style={{ backgroundColor: p.hex }}
        />
      ))}
    </div>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="flex items-baseline font-display text-[20px] leading-none tracking-tight text-site-fg">
      <span className="font-light">Harvex</span>
      <span>FUI</span>
    </Link>
  );
}

export function SiteHeader({
  locale,
  leading,
  search,
}: {
  locale: Locale;
  leading?: React.ReactNode;
  search?: React.ReactNode;
}) {
  const { colorTheme, setColorTheme } = useObsidianTheme();
  const pathname = usePathname() ?? "/";
  const dict = getDict(locale);
  const other: Locale = locale === "tr" ? "en" : "tr";
  const switched = pathname.startsWith(`/${locale}`)
    ? pathname.replace(`/${locale}`, `/${other}`)
    : `/${other}/docs`;

  const isComponents = pathname.includes("/docs/components");
  const isExamples = pathname.includes("/examples");
  const isTokens = pathname.endsWith("/design-tokens");
  const isAtlas = pathname.includes("/atlas");
  const links = [
    { href: `/${locale}/docs`, label: dict.nav.docs, active: pathname.includes("/docs") && !isComponents && !isTokens && !isAtlas },
    { href: `/${locale}/docs/components`, label: dict.nav.components, active: isComponents },
    { href: `/${locale}/atlas`, label: "Atlas", active: isAtlas },
    { href: `/${locale}/configurator`, label: "Configurator", active: pathname.includes("/configurator") },
    { href: `/${locale}/icons`, label: locale === "tr" ? "İkonlar" : "Icons", active: pathname.includes("/icons") },
    { href: `/${locale}/examples`, label: locale === "tr" ? "Örnekler" : "Examples", active: isExamples },
    { href: `/${locale}/docs/design-tokens`, label: dict.nav.tokens, active: isTokens },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-site-border bg-site-bg/85 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-[1320px] grid-cols-[1fr_auto] items-center gap-3 px-4 sm:px-6 2xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:gap-4">
        <div className="flex items-center gap-3">
          {leading}
          <Wordmark />
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 rounded-full border border-site-border bg-site-surface/70 p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)] 2xl:flex 2xl:justify-self-center"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={l.active ? "page" : undefined}
              className={cn(
                "rounded-full px-2.5 py-1.5 text-[13px] transition-colors",
                l.active ? "font-medium text-site-fg" : "text-site-subtle hover:text-site-fg"
              )}
            >
              {l.label}
            </Link>
          ))}
          <a
            href="/llms.txt"
            target="_blank"
            rel="noreferrer"
            className="rounded-full px-2.5 py-1.5 text-[13px] text-site-subtle transition-colors hover:text-site-fg"
          >
            llms.txt
          </a>
        </nav>

        <div className="flex items-center justify-end gap-3">
          {search}
          <AccentPicker locale={locale} />
          <select aria-label={locale === "tr" ? "Görünüm teması" : "Color theme"} value={colorTheme} onChange={(e) => setColorTheme(e.target.value as ColorTheme)} className="max-w-24 rounded-md border border-site-border bg-site-surface px-2 py-1 text-xs text-site-fg">
            <option value="system">{locale === "tr" ? "Sistem" : "System"}</option>
            <option value="light">{locale === "tr" ? "Açık" : "Light"}</option>
            <option value="dark">{locale === "tr" ? "Koyu" : "Dark"}</option>
          </select>
          <Link
            href={switched}
            className="rounded-md px-1.5 py-1 font-site-mono text-[12px] text-site-subtle transition-colors hover:text-site-fg"
          >
            {other.toUpperCase()}
          </Link>
        </div>
      </div>
      <nav aria-label={locale === "tr" ? "Mobil gezinme" : "Mobile navigation"} className="flex gap-1 overflow-x-auto border-t border-site-border px-3 py-1.5 2xl:hidden">
        {links.map((l) => <Link key={l.href} href={l.href} aria-current={l.active ? "page" : undefined} className={cn("shrink-0 rounded-md px-3 py-1.5 text-xs", l.active ? "bg-site-muted font-medium text-site-fg" : "text-site-subtle hover:bg-site-muted")}>{l.label}</Link>)}
      </nav>
    </header>
  );
}
