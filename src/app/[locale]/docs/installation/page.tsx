import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DocsShell } from "@/components/docs/docs-shell";
import { CodeBlock } from "@/components/docs/code-block";
import { getDict, isValidLocale, type Locale } from "@/lib/i18n";

export function generateStaticParams() {
  return [{ locale: "tr" }, { locale: "en" }];
}

export default async function InstallationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dict = getDict(locale);

  const toc = [
    { id: "requirements", label: dict.install.reqTitle },
    { id: "cli", label: dict.install.cliTitle },
    { id: "manual", label: dict.install.manualTitle },
    { id: "llms", label: dict.install.aiTitle },
  ];

  return (
    <DocsShell locale={locale} toc={toc}>
      <article className="max-w-3xl space-y-12">
        <header className="space-y-3">
          <div className="text-sm text-site-subtle">
            {dict.install.eyebrow}
          </div>
          <h1 className="font-display text-[40px] leading-[1.1] tracking-[-0.01em] text-site-fg">
            {dict.install.title}
          </h1>
          <p className="text-base leading-relaxed text-site-subtle">
            {dict.install.lead}
          </p>
        </header>

        {/* Requirements */}
        <section id="requirements" className="space-y-4">
          <h2 className="font-display text-[24px] leading-tight text-site-fg">
            {dict.install.reqTitle}
          </h2>
          <ul className="divide-y divide-site-border rounded-2xl border border-site-border">
            {dict.install.reqs.map((req, idx) => (
              <li
                key={req}
                className="flex items-center gap-3 px-4 py-3 text-sm text-site-fg"
              >
                <span className="tabular-nums text-xs font-medium text-site-faint">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Shadcn CLI */}
        <section id="cli" className="space-y-4">
          <h2 className="font-display text-[24px] leading-tight text-site-fg">
            {dict.install.cliTitle}
          </h2>
          <p className="text-sm text-site-subtle">{dict.install.cliDesc}</p>

          <div className="space-y-3">
            <CodeBlock
              compact
              code="npx shadcn@latest add https://harvex-fui.vercel.app/r/harvex-fui.json"
              copyLabel={dict.docs.copy}
              copiedLabel={dict.docs.copied}
            />
            <CodeBlock
              compact
              code="npx shadcn@latest add https://harvex-fui.vercel.app/r/radial-reticle.json"
              copyLabel={dict.docs.copy}
              copiedLabel={dict.docs.copied}
            />
          </div>
        </section>

        {/* Manual Setup */}
        <section id="manual" className="space-y-4">
          <h2 className="font-display text-[24px] leading-tight text-site-fg">
            {dict.install.manualTitle}
          </h2>
          <p className="text-sm leading-relaxed text-site-subtle">
            {dict.install.manualDesc}
          </p>
          <CodeBlock
            label="terminal"
            code="npm install clsx tailwind-merge lucide-react"
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
          <CodeBlock
            label="src/lib/utils.ts"
            code={`import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}`}
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
        </section>

        {/* AI Agents llms.txt */}
        <section id="llms" className="space-y-4">
          <h2 className="font-display text-[24px] leading-tight text-site-fg">
            {dict.install.aiTitle}
          </h2>
          <p className="text-sm leading-relaxed text-site-subtle">
            {dict.install.aiDesc}
          </p>
          <CodeBlock
            compact
            code="curl https://harvex-fui.vercel.app/llms.txt"
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
        </section>

        {/* Pagination */}
        <footer className="flex items-center justify-between gap-4 border-t border-site-border pt-6">
          <Link
            href={`/${locale}/docs`}
            className="flex items-center gap-3 rounded-lg border border-site-border px-4 py-3 transition-colors hover:bg-site-muted"
          >
            <ArrowLeft className="h-4 w-4 text-site-faint" />
            <div>
              <div className="text-xs text-site-subtle">
                {dict.docs.previous}
              </div>
              <div className="text-sm font-medium text-site-fg">
                {dict.sidebar.introduction}
              </div>
            </div>
          </Link>

          <Link
            href={`/${locale}/docs/design-tokens`}
            className="flex items-center gap-3 rounded-lg border border-site-border px-4 py-3 transition-colors hover:bg-site-muted"
          >
            <div className="text-right">
              <div className="text-xs text-site-subtle">
                {dict.docs.next}
              </div>
              <div className="text-sm font-medium text-site-fg">
                {dict.sidebar.designTokens}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-site-faint" />
          </Link>
        </footer>
      </article>
    </DocsShell>
  );
}
