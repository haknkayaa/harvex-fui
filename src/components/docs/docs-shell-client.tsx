"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUp, ChevronRight, Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDict, type Locale } from "@/lib/i18n";
import {
  componentCatalog,
  getComponentsByCategory,
  type ComponentCategory,
} from "@/lib/docs-catalog";
import { dashboardExamples } from "@/lib/dashboard-examples";
import { SiteHeader, Wordmark } from "./site-header";

export interface TocItem {
  id: string;
  label: string;
}

const TocContext = React.createContext<React.Dispatch<React.SetStateAction<TocItem[]>> | null>(null);

export function DocToc({ items }: { items: TocItem[] }) {
  const setToc = React.useContext(TocContext);
  const serialized = JSON.stringify(items);
  React.useEffect(() => {
    setToc?.(JSON.parse(serialized));
  }, [setToc, serialized]);
  return null;
}

export interface GraphicNavItem {
  slug: string;
  name: string;
  category: string;
  summary: { tr: string; en: string };
}

export interface DocsShellProps {
  graphics: GraphicNavItem[];
  graphicCategories: { id: string; title: { tr: string; en: string } }[];
  locale: Locale;
  toc?: TocItem[];
  children: React.ReactNode;
}

/** Components shipped in the latest release get a "new" badge in the sidebar. */
const NEW_SLUGS = new Set(["checkbox", "dropdown-menu", "popover", "menu", "search", "date-reel", "sweep", "progress", "point-cloud", "line-chart", "bar-chart", "radar-chart", "sparkline", "heatmap"]);

function SidebarGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="px-3 pb-2 text-[13px] font-medium text-site-fg">{title}</div>
      <div className="space-y-px">{children}</div>
    </div>
  );
}

function SidebarLink({
  href,
  active,
  onClick,
  badge,
  mono,
  children,
}: {
  href: string;
  active: boolean;
  onClick?: () => void;
  badge?: string;
  mono?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center justify-between rounded-lg px-3 py-[7px] text-[13px] leading-5 transition-colors",
        mono && "font-site-mono text-[12px]",
        active ? "bg-site-muted font-medium text-site-fg" : "text-site-subtle hover:text-site-fg"
      )}
    >
      <span className="truncate">{children}</span>
      {badge && (
        <span className="rounded-full bg-site-new/10 px-1.5 py-px text-[10px] font-medium leading-4 text-site-new">
          {badge}
        </span>
      )}
    </Link>
  );
}

/** Right-hand "on this page" list with the active section tracked on scroll. */
function OnThisPage({ toc, title, backToTop }: { toc: TocItem[]; title: string; backToTop: string }) {
  const [active, setActive] = React.useState(toc[0]?.id);
  React.useEffect(() => {
    const els = toc.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [toc]);

  return (
    <div className="space-y-3">
      <div className="text-[13px] font-medium text-site-fg">{title}</div>
      <ul className="border-l border-site-border">
        {toc.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={cn(
                "-ml-px block border-l py-1 pl-3 text-[13px] transition-colors",
                active === item.id
                  ? "border-site-fg text-site-fg"
                  : "border-transparent text-site-subtle hover:text-site-fg"
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      <a href="#top" className="flex items-center gap-1.5 pt-2 text-[12px] text-site-subtle hover:text-site-fg">
        <ArrowUp className="h-3 w-3" />
        {backToTop}
      </a>
    </div>
  );
}

/** Hairline rails framing the page body, with node marks under the header. */
export function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto max-w-[1320px] border-x border-site-rail">
      <span aria-hidden="true" className="absolute hidden sm:block -left-[4.5px] top-0 h-2 w-2 -translate-y-1/2 rounded-full border border-site-node bg-site-bg" />
      <span aria-hidden="true" className="absolute hidden sm:block -right-[4.5px] top-0 h-2 w-2 -translate-y-1/2 rounded-full border border-site-node bg-site-bg" />
      {children}
    </div>
  );
}

export function DocsShellClient({ locale, toc: initialToc = [], graphics, graphicCategories, children }: DocsShellProps) {
  const [toc, setToc] = React.useState(initialToc);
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
      ...graphics.map((g) => ({
        title: g.name,
        href: `/${locale}/docs/components/graphics/${g.slug}`,
        subtitle: g.summary[locale],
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
  }, [dict, locale, query, graphics]);

  const categories: { key: ComponentCategory; label: string }[] = [
    { key: "core", label: dict.sidebar.core },
    { key: "form", label: dict.sidebar.form },
    { key: "overlay", label: dict.sidebar.overlay },
    { key: "hud", label: dict.sidebar.hud },
    { key: "charts", label: dict.sidebar.charts },
  ];

  const close = () => setMobileOpen(false);

  const sidebar = (
    <nav className="space-y-7 py-8 pr-5" aria-label="Documentation">
      <SidebarGroup title={dict.sidebar.gettingStarted}>
        {[
          { href: `/${locale}/docs`, label: dict.sidebar.introduction },
          { href: `/${locale}/docs/components`, label: dict.docs.allComponents },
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
              <SidebarLink
                key={comp.slug}
                href={href}
                active={pathname === href}
                onClick={close}
                badge={NEW_SLUGS.has(comp.slug) ? (locale === "tr" ? "Yeni" : "New") : undefined}
              >
                {comp.name.replace("Tactical", "")}
              </SidebarLink>
            );
          })}
        </SidebarGroup>
      ))}

      {graphicCategories.map((cat) => (
        <SidebarGroup key={cat.id} title={cat.title[locale]}>
          {graphics.filter((g) => g.category === cat.id).map((g) => {
            const href = `/${locale}/docs/components/graphics/${g.slug}`;
            return <SidebarLink key={g.slug} href={href} active={pathname === href} onClick={close}>{g.name}</SidebarLink>;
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

      <SidebarGroup title={locale === "tr" ? "Kaynaklar" : "Resources"}>
        <SidebarLink href="/llms.txt" active={false} mono>
          llms.txt
        </SidebarLink>
      </SidebarGroup>
    </nav>
  );

  return (
    <TocContext.Provider value={setToc}>
    <div id="top" className="min-h-screen bg-site-bg text-site-fg">
      <SiteHeader
        locale={locale}
        leading={
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-site-subtle hover:bg-site-muted lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        }
        search={
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-8 items-center gap-2 rounded-lg border border-site-border bg-site-surface px-2.5 text-[13px] text-site-subtle transition-colors hover:border-site-border-strong hover:text-site-fg"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden whitespace-nowrap xl:inline">{locale === "tr" ? "Ara" : "Search"}</span>
            <kbd className="font-site-mono text-[11px] text-site-faint">{dict.nav.searchShortcut}</kbd>
          </button>
        }
      />

      <PageFrame>
        <div className="px-6 lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[232px_minmax(0,1fr)_200px]">
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] flex-col lg:flex">
            <div className="flex-1 overflow-y-auto">{sidebar}</div>
            <Link
              href={`/${locale}/docs/components/point-cloud`}
              className="mb-4 mr-5 flex items-center justify-between rounded-xl border border-site-border bg-site-surface px-3 py-2.5 text-[13px] font-medium transition-colors hover:border-site-border-strong"
            >
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-site-new" />
                {locale === "tr" ? "Yenilikler" : "What's new"}
              </span>
              <span className="flex items-center gap-1 font-site-mono text-[11px] text-site-faint">
                v0.2
                <ChevronRight className="h-3 w-3" />
              </span>
            </Link>
          </aside>

          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div onClick={close} className="fixed inset-0 bg-site-fg/20" />
              <div className="fixed inset-y-0 left-0 w-72 overflow-y-auto border-r border-site-border bg-site-bg pl-4">
                <div className="flex h-16 items-center justify-between border-b border-site-border pr-4">
                  <Wordmark />
                  <button type="button" onClick={close} className="text-site-subtle hover:text-site-fg">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {sidebar}
              </div>
            </div>
          )}

          <main className="min-w-0 py-10 lg:py-12">{children}</main>

          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] overflow-y-auto py-12 xl:block">
            {toc.length > 0 && (
              <OnThisPage
                toc={toc}
                title={dict.docs.onThisPage}
                backToTop={locale === "tr" ? "Başa dön" : "Back to top"}
              />
            )}
          </aside>
        </div>
      </PageFrame>

      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[14vh]">
          <div onClick={() => setSearchOpen(false)} className="fixed inset-0 bg-site-fg/20 backdrop-blur-[2px]" />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-site-border bg-site-surface shadow-[0_24px_64px_-12px_rgba(0,0,0,0.25)]">
            <div className="flex items-center gap-3 border-b border-site-border px-4 py-3">
              <Search className="h-4 w-4 text-site-faint" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.nav.searchPlaceholder}
                className="w-full bg-transparent text-sm text-site-fg placeholder:text-site-faint focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md border border-site-border px-1.5 font-site-mono text-[10px] text-site-subtle hover:text-site-fg"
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
                  className="flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-site-muted"
                >
                  <span className="text-sm font-medium text-site-fg">{item.title}</span>
                  <span className="truncate text-xs text-site-subtle">{item.subtitle}</span>
                </button>
              ))}
              {searchItems.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-site-subtle">{dict.nav.noResults}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
    </TocContext.Provider>
  );
}
