import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DocsShell } from "@/components/docs/docs-shell";
import { PreviewStage } from "@/components/docs/component-preview";
import { getDict, isValidLocale, type Locale } from "@/lib/i18n";
import {
  CornerBrackets,
  TacticalCard,
  AccentSwitcher,
  SchematicDivider,
} from "@/components/obsidian";

export function generateStaticParams() {
  return [{ locale: "tr" }, { locale: "en" }];
}

const palette = [
  { name: "Obsidian Void", token: "--obs-bg", hex: "#060709", role: "Base Canvas" },
  { name: "Carbon Surface", token: "--obs-surface", hex: "#0B0D11", role: "Panel Chassis" },
  { name: "Elevated Slate", token: "--obs-surface-elevated", hex: "#101319", role: "Controls / Inputs" },
  { name: "Tungsten White", token: "--obs-text", hex: "#E6E9EE", role: "Primary Type / Vectors" },
  { name: "Titanium Muted", token: "--obs-text-muted", hex: "#8E98A6", role: "Secondary Copy" },
  { name: "Graphite Dim", token: "--obs-text-dim", hex: "#545E6C", role: "Micro Indices" },
  { name: "Tactical Steel", token: "--obs-steel", hex: "#8A9DB0", role: "Primary Instrumentation" },
  { name: "Nominal Sage", token: "--obs-nominal", hex: "#6D8C7D", role: "Verified / Nominal" },
  { name: "Matte Amber", token: "--obs-amber", hex: "#B89254", role: "Standby / Warning" },
  { name: "Matte Crimson", token: "--obs-crimson", hex: "#A84A4A", role: "Override / Alert" },
];

export default async function DesignTokensPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dict = getDict(locale);

  const toc = [
    { id: "palette", label: dict.tokens.paletteTitle },
    { id: "typography", label: dict.tokens.typographyTitle },
    { id: "geometry", label: dict.tokens.geometryTitle },
  ];

  return (
    <DocsShell locale={locale} toc={toc}>
      <article className="max-w-3xl space-y-12">
        <header className="space-y-3">
          <div className="text-sm text-site-subtle">
            {dict.tokens.eyebrow}
          </div>
          <h1 className="font-display text-[40px] leading-[1.1] tracking-[-0.01em] text-site-fg">
            {dict.tokens.title}
          </h1>
          <p className="text-base leading-relaxed text-site-subtle">
            {dict.tokens.lead}
          </p>
        </header>

        {/* Interactive Accent & Motion Calibration */}
        <section id="accent-studio" className="space-y-4">
          <PreviewStage className="block min-h-0 space-y-4 p-6 sm:p-6">
            <AccentSwitcher locale={locale} compact={false} />
            <SchematicDivider label="COLOR & MOTION TOKENS" code="SYS-02" />
          </PreviewStage>
        </section>

        {/* Palette */}
        <section id="palette" className="space-y-4">
          <h2 className="font-display text-[24px] leading-tight text-site-fg">
            {dict.tokens.paletteTitle}
          </h2>
          <PreviewStage className="block min-h-0 p-4 sm:p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {palette.map((swatch) => (
              <div
                key={swatch.token}
                className="flex items-center gap-3.5 border border-white/12 bg-[#0B0D11] p-3"
              >
                <div
                  className="h-11 w-11 shrink-0 border border-white/18"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#E6E9EE]">
                      {swatch.name}
                    </span>
                    <span className="obs-tabular font-mono text-[10px] text-[#8A9DB0]">
                      {swatch.hex}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-[#545E6C]">
                    {swatch.token} · {swatch.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
          </PreviewStage>
        </section>

        {/* Typography */}
        <section id="typography" className="space-y-4">
          <h2 className="font-display text-[24px] leading-tight text-site-fg">
            {dict.tokens.typographyTitle}
          </h2>
          <PreviewStage className="block min-h-0 p-4 sm:p-4">
          <div className="divide-y divide-white/10 border border-white/12 bg-[#0B0D11]">
            <div className="p-5 space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#545E6C]">
                DISPLAY SANS // SPACE GROTESK
              </div>
              <div className="font-sans text-2xl font-medium tracking-tight text-[#E6E9EE]">
                Wayne Enterprises Tactical Telemetry Grid
              </div>
            </div>
            <div className="p-5 space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#545E6C]">
                INSTRUMENT MONO // JETBRAINS MONO (TABULAR)
              </div>
              <div className="obs-tabular font-mono text-sm tracking-[0.1em] text-[#CFD5DE]">
                40.7128° N · 74.0060° W // AZM 241.8° // 001–999
              </div>
            </div>
            <div className="p-5 space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#545E6C]">
                MICRO CLASSIFICATION // 10PX + 0.16EM TRACKING
              </div>
              <div className="obs-micro-label text-[#8A9DB0]">
                SECTOR 04 // ACOUSTIC ARRAY NOMINAL // ZERO NEON DIRECTIVE
              </div>
            </div>
          </div>
          </PreviewStage>
        </section>

        {/* Geometry */}
        <section id="geometry" className="space-y-4">
          <h2 className="font-display text-[24px] leading-tight text-site-fg">
            {dict.tokens.geometryTitle}
          </h2>
          <PreviewStage className="block min-h-0 p-4 sm:p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="relative flex h-28 items-center justify-center border border-white/14 bg-[#0B0D11]">
              <CornerBrackets size="sm" color="steel" />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E98A6]">
                BRACKET FRAME
              </span>
            </div>
            <div className="flex h-28 items-center justify-center bg-[#101319] obs-chamfer-md border border-white/14">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E98A6]">
                45° CHAMFER
              </span>
            </div>
            <TacticalCard grid brackets={false} className="flex h-28 items-center justify-center">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E98A6]">
                28PX DRAFT GRID
              </span>
            </TacticalCard>
          </div>
          </PreviewStage>
        </section>

        {/* Pagination */}
        <footer className="flex items-center justify-between gap-4 border-t border-site-border pt-6">
          <Link
            href={`/${locale}/docs/installation`}
            className="flex items-center gap-3 rounded-lg border border-site-border px-4 py-3 transition-colors hover:bg-site-muted"
          >
            <ArrowLeft className="h-4 w-4 text-site-faint" />
            <div>
              <div className="text-xs text-site-subtle">
                {dict.docs.previous}
              </div>
              <div className="text-sm font-medium text-site-fg">
                {dict.sidebar.installation}
              </div>
            </div>
          </Link>

          <Link
            href={`/${locale}/docs/components/button`}
            className="flex items-center gap-3 rounded-lg border border-site-border px-4 py-3 transition-colors hover:bg-site-muted"
          >
            <div className="text-right">
              <div className="text-xs text-site-subtle">
                {dict.docs.next}
              </div>
              <div className="text-sm font-medium text-site-fg">
                TacticalButton
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-site-faint" />
          </Link>
        </footer>
      </article>
    </DocsShell>
  );
}
