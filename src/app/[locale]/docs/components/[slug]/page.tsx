import { referenceVariants } from "@/lib/reference-variants";
import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { DocsShell } from "@/components/docs/docs-shell";
import { CodeBlock, InstallCommand } from "@/components/docs/code-block";
import { ComponentPreview, PreviewStage } from "@/components/docs/component-preview";
import { DocHeader, DocSection, PagerLinks } from "@/components/docs/doc-header";
import {
  ComponentDemo,
  ComponentVariantsDemo,
} from "@/components/docs/component-demos";
import { getDict, isValidLocale, type Locale } from "@/lib/i18n";
import {
  componentCatalog,
  getComponentBySlug,
  getComponentsByCategory,
  type ComponentCategory,
} from "@/lib/docs-catalog";

export function generateStaticParams() {
  const locales: Locale[] = ["tr", "en"];
  return locales.flatMap((locale) =>
    componentCatalog.map((c) => ({ locale, slug: c.slug }))
  );
}

const slugsWithVariants = new Set([
  "button",
  "tabs",
  "input",
  "card",
  "toast",
  "accordion",
  "radial-reticle",
  "telemetry-meter",
  "line-chart",
  "bar-chart",
  "progress",
]);

const CATEGORY_ORDER: ComponentCategory[] = ["core", "form", "overlay", "hud", "charts"];

/** Reads the generated registry item so install info always matches what ships. */
function readRegistry(slug: string): { dependencies: string[]; files: string[] } | null {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "public/r", `${slug}.json`), "utf8");
    const json = JSON.parse(raw) as { dependencies?: string[]; files?: { path: string }[] };
    return {
      dependencies: json.dependencies ?? [],
      files: (json.files ?? []).map((f) => f.path.split("/").pop() ?? f.path),
    };
  } catch {
    return null;
  }
}

export default async function ComponentDocPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dict = getDict(locale);

  const comp = getComponentBySlug(slug);
  if (!comp) notFound();

  // Prev/next follow the sidebar order.
  const ordered = CATEGORY_ORDER.flatMap((c) => getComponentsByCategory(c));
  const idx = ordered.findIndex((c) => c.slug === slug);
  const prevComp = idx > 0 ? ordered[idx - 1] : null;
  const nextComp = idx < ordered.length - 1 ? ordered[idx + 1] : null;
  const prev = prevComp
    ? { href: `/${locale}/docs/components/${prevComp.slug}`, title: prevComp.name }
    : { href: `/${locale}/docs/design-tokens`, title: dict.sidebar.designTokens };
  const next = nextComp ? { href: `/${locale}/docs/components/${nextComp.slug}`, title: nextComp.name } : undefined;

  const hasVariants = Boolean(referenceVariants[slug]) || slugsWithVariants.has(slug);
  const registry = readRegistry(slug);
  const tr = locale === "tr";

  const toc = [
    { id: "install", label: tr ? "Kurulum" : "Installation" },
    { id: "usage", label: tr ? "Kullanım" : "Usage" },
    ...(hasVariants ? [{ id: "examples", label: tr ? "Örnekler" : "Examples" }] : []),
    { id: "api", label: tr ? "API referansı" : "API reference" },
  ];

  const copyText = `# ${comp.name}\n\n${comp.description[locale]}\n\n## ${tr ? "Kurulum" : "Installation"}\n\n\`\`\`bash\nnpx shadcn@latest add https://harvex-fui.vercel.app/r/${comp.slug}.json\n\`\`\`\n\n## ${tr ? "Kullanım" : "Usage"}\n\n\`\`\`tsx\n${comp.usageCode}\n\`\`\`\n`;

  return (
    <DocsShell locale={locale} toc={toc}>
      <article className="max-w-[760px] space-y-14">
        <div className="space-y-8">
          <DocHeader
            crumb={dict.sidebar[comp.category]}
            title={comp.name}
            lead={comp.summary[locale]}
            prev={prev}
            next={next}
            copyText={copyText}
            sourceHref={`/r/${comp.slug}.json`}
            labels={{ copyPage: tr ? "Sayfayı kopyala" : "Copy page", copied: dict.docs.copied, source: tr ? "Kaynak" : "Source" }}
          />

          <ComponentPreview
            code={comp.usageCode}
            codeLabel={`${comp.slug}.tsx`}
            previewLabel={tr ? "Önizleme" : "Preview"}
            sourceLabel={tr ? "Kod" : "Code"}
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          >
            <ComponentDemo slug={comp.slug} />
          </ComponentPreview>

          <p className="text-[15px] leading-[1.75] text-site-subtle">{comp.description[locale]}</p>
        </div>

        <DocSection id="install" title={tr ? "Kurulum" : "Installation"}>
          <InstallCommand
            url={`https://harvex-fui.vercel.app/r/${comp.slug}.json`}
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
          {registry && (
            <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-site-subtle">
              <span className="mr-1">{tr ? "Bağımlılıklar" : "Dependencies"}</span>
              {registry.dependencies.map((d) => (
                <span key={d} className="rounded-md border border-site-border bg-site-surface px-1.5 py-0.5 font-site-mono text-[11px] text-site-fg">
                  {d}
                </span>
              ))}
              <span className="ml-2 mr-1">{tr ? "Dosyalar" : "Files"}</span>
              {registry.files.map((f) => (
                <span key={f} className="rounded-md bg-site-muted px-1.5 py-0.5 font-site-mono text-[11px] text-site-subtle">
                  {f}
                </span>
              ))}
            </div>
          )}
        </DocSection>

        <DocSection id="usage" title={tr ? "Kullanım" : "Usage"}>
          <CodeBlock code={comp.usageCode} label="app.tsx" copyLabel={dict.docs.copy} copiedLabel={dict.docs.copied} />
        </DocSection>

        {hasVariants && (
          <DocSection id="examples" title={tr ? "Örnekler" : "Examples"}>
            <div className="overflow-hidden rounded-2xl border border-site-border">
              <PreviewStage className="block min-h-0 p-5 sm:p-6">
                <ComponentVariantsDemo slug={comp.slug} />
              </PreviewStage>
            </div>
          </DocSection>
        )}

        <DocSection id="api" title={tr ? "API referansı" : "API reference"}>
          <div className="overflow-x-auto rounded-xl border border-site-border bg-site-surface">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-site-border text-[12px] text-site-subtle">
                  <th className="px-4 py-2.5 font-medium">Prop</th>
                  <th className="px-4 py-2.5 font-medium">{tr ? "Tür" : "Type"}</th>
                  <th className="px-4 py-2.5 font-medium">{tr ? "Varsayılan" : "Default"}</th>
                </tr>
              </thead>
              <tbody>
                {comp.props.map((prop) => (
                  <tr key={prop.name} className="border-b border-site-border align-top last:border-b-0">
                    <td className="px-4 py-3">
                      <div className="font-site-mono text-[12.5px] text-site-fg">{prop.name}</div>
                      <div className="mt-1 text-[13px] leading-relaxed text-site-subtle">{prop.description[locale]}</div>
                    </td>
                    <td className="px-4 py-3 font-site-mono text-[12px] text-tok-tag">{prop.type}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-site-mono text-[12px] text-site-subtle">
                      {prop.defaultValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DocSection>

        <PagerLinks prev={prev} next={next} labels={{ previous: dict.docs.previous, next: dict.docs.next }} />
      </article>
    </DocsShell>
  );
}
