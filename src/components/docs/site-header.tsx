"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getDict, type Locale } from "@/lib/i18n";
import { ACCENT_PRESETS, useObsidianTheme } from "@/components/obsidian";

/**
 * Neutral accent picker for the documentation site. It only changes the
 * Obsidian accent used inside themed previews; the site chrome stays neutral.
 */
function AccentPicker({ locale }: { locale: Locale }) {
  const { preset, setPreset } = useObsidianTheme();
  return (
    <div
      className="hidden items-center gap-1 rounded-md border border-zinc-200 px-1.5 py-1 sm:flex"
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
            "h-4 w-4 rounded-full ring-offset-1 transition-shadow",
            preset === p.id ? "ring-2 ring-zinc-900" : "hover:ring-2 hover:ring-zinc-300"
          )}
          style={{ backgroundColor: p.hex }}
        />
      ))}
    </div>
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
  const pathname = usePathname() ?? "/";
  const dict = getDict(locale);
  const other: Locale = locale === "tr" ? "en" : "tr";
  const switched = pathname.startsWith(`/${locale}`)
    ? pathname.replace(`/${locale}`, `/${other}`)
    : `/${other}/docs`;

  const links = [
    { href: `/${locale}/docs`, label: dict.nav.docs, active: pathname === `/${locale}/docs` || pathname.endsWith("/installation") },
    { href: `/${locale}/docs/components/button`, label: dict.nav.components, active: pathname.includes("/components/") },
    { href: `/${locale}/examples`, label: locale === "tr" ? "Örnekler" : "Examples", active: pathname.includes("/examples") },
    { href: `/${locale}/docs/design-tokens`, label: dict.nav.tokens, active: pathname.endsWith("/design-tokens") },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {leading}
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900">
              <span className="h-2 w-2 rounded-[2px] bg-white" />
            </span>
            <span className="text-sm font-semibold tracking-tight">Obsidian UI</span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm transition-colors",
                  l.active ? "font-medium text-zinc-900" : "text-zinc-500 hover:text-zinc-900"
                )}
              >
                {l.label}
              </Link>
            ))}
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="rounded-md px-2.5 py-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
            >
              llms.txt
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {search}
          <AccentPicker locale={locale} />
          <Link
            href={switched}
            className="flex h-8 items-center rounded-md border border-zinc-200 px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
          >
            {other.toUpperCase()}
          </Link>
        </div>
      </div>
    </header>
  );
}
