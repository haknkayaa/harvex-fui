"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDict, type Locale } from "@/lib/i18n";
import {
  componentCatalog,
  getComponentsByCategory,
  type ComponentCategory,
} from "@/lib/docs-catalog";
import { dashboardExamples } from "@/lib/dashboard-examples";
import { SiteHeader } from "./site-header";

export interface TocItem {
  id: string;
  label: string;
}

export interface DocsShellProps {
  locale: Locale;
  toc?: TocItem[];
  children: React.ReactNode;
}

function SidebarGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <div className="px-2 pb-1 text-xs font-semibold text-zinc-900">{title}</div>
      {children}
    </div>
  );
}

function SidebarLink({
  href,
  active,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "block rounded-md px-2 py-1.5 text-sm transition-colors",
        active
          ? "bg-zinc-100 font-medium text-zinc-900"
          : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
      )}
    >
      {children}
    </Link>
  );
}

export function DocsShell({ locale, toc = [], children }: DocsShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dict = getDict(locale);

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchItems = React.useMemo(() => {
    const base = [
      { title: dict.sidebar.introduction, href: `/${locale}/docs`, subtitle: dict.sidebar.gettingStarted },
      { title: dict.sidebar.installation, href: `/${locale}/docs/installation`, subtitle: dict.sidebar.gettingStarted },
      { title: dict.sidebar.designTokens, href: `/${locale}/docs/design-tokens`, subtitle: dict.sidebar.gettingStarted },
      ...componentCatalog.map((c) => ({
        title: c.name,
        href: `/${locale}/docs/components/${c.slug}`,
        subtitle: c.summary[locale],
      })),
      ...dashboardExamples.map((d) => ({
        title: d.title[locale],
        href: `/${locale}/examples/${d.slug}`,
        subtitle: d.summary[locale],
      })),
    ];
    if (!query.trim()) return base;
    const q = query.toLowerCase();
    return base.filter(
      (item) => item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
    );
  }, [dict, locale, query]);

  const categories: { key: ComponentCategory; label: string }[] = [
    { key: "core", label: dict.sidebar.core },
    { key: "form", label: dict.sidebar.form },
    { key: "overlay", label: dict.sidebar.overlay },
    { key: "hud", label: dict.sidebar.hud },
    { key: "charts", label: dict.sidebar.charts },
  ];

  const close = () => setMobileOpen(false);

  const sidebar = (
    <nav className="space-y-6 py-6 pr-4" aria-label="Documentation">
      <SidebarGroup title={dict.sidebar.gettingStarted}>
        {[
          { href: `/${locale}/docs`, label: dict.sidebar.introduction },
          { href: `/${locale}/docs/installation`, label: dict.sidebar.installation },
          { href: `/${locale}/docs/design-tokens`, label: dict.sidebar.designTokens },
        ].map((item) => (
          <SidebarLink key={item.href} href={item.href} active={pathname === item.href} onClick={close}>
            {item.label}
          </SidebarLink>
        ))}
      </SidebarGroup>

      {categories.map((cat) => (
        <SidebarGroup key={cat.key} title={cat.label}>
          {getComponentsByCategory(cat.key).map((comp) => {
            const href = `/${locale}/docs/components/${comp.slug}`;
            return (
              <SidebarLink key={comp.slug} href={href} active={pathname === href} onClick={close}>
                {comp.name.replace("Tactical", "")}
              </SidebarLink>
            );
          })}
        </SidebarGroup>
      ))}

      <SidebarGroup title={locale === "tr" ? "Örnekler" : "Examples"}>
        {dashboardExamples.map((ex) => {
          const href = `/${locale}/examples/${ex.slug}`;
          return (
            <SidebarLink key={ex.slug} href={href} active={pathname === href} onClick={close}>
              {ex.title[locale]}
            </SidebarLink>
          );
        })}
      </SidebarGroup>
    </nav>
  );

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <SiteHeader
        locale={locale}
        leading={
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        }
        search={
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-8 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-sm text-zinc-500 transition-colors hover:bg-zinc-100"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{dict.nav.searchPlaceholder}</span>
            <kbd className="rounded border border-zinc-200 bg-white px-1.5 text-[10px] font-medium text-zinc-500">
              {dict.nav.searchShortcut}
            </kbd>
          </button>
        }
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[232px_minmax(0,1fr)_200px]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-zinc-200 lg:block">
          {sidebar}
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div onClick={close} className="fixed inset-0 bg-zinc-900/30" />
            <div className="fixed inset-y-0 left-0 w-72 overflow-y-auto border-r border-zinc-200 bg-white px-4">
              <div className="flex h-14 items-center justify-between border-b border-zinc-200">
                <span className="text-sm font-semibold">Obsidian UI</span>
                <button type="button" onClick={close} className="text-zinc-500 hover:text-zinc-900">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {sidebar}
            </div>
          </div>
        )}

        <main className="min-w-0 py-8 lg:py-10">{children}</main>

        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto py-10 xl:block">
          {toc.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-900">{dict.docs.onThisPage}</div>
              <ul className="space-y-1.5">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="block text-sm text-zinc-500 transition-colors hover:text-zinc-900"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[14vh]">
          <div onClick={() => setSearchOpen(false)} className="fixed inset-0 bg-zinc-900/30" />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.nav.searchPlaceholder}
                className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded border border-zinc-200 px-1.5 text-[10px] font-medium text-zinc-500 hover:text-zinc-900"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-1.5">
              {searchItems.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery("");
                    router.push(item.href);
                  }}
                  className="flex w-full flex-col rounded-md px-3 py-2 text-left transition-colors hover:bg-zinc-100"
                >
                  <span className="text-sm font-medium text-zinc-900">{item.title}</span>
                  <span className="truncate text-xs text-zinc-500">{item.subtitle}</span>
                </button>
              ))}
              {searchItems.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-zinc-500">{dict.nav.noResults}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
