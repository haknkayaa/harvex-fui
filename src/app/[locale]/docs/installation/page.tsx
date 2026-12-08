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
          <div className="text-sm text-zinc-500">
            {dict.install.eyebrow}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {dict.install.title}
          </h1>
          <p className="text-base leading-relaxed text-zinc-600">
            {dict.install.lead}
          </p>
        </header>

        {/* Requirements */}
        <section id="requirements" className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            {dict.install.reqTitle}
          </h2>
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200">
            {dict.install.reqs.map((req, idx) => (
              <li
                key={req}
                className="flex items-center gap-3 px-4 py-3 text-sm text-zinc-700"
              >
                <span className="tabular-nums text-xs font-medium text-zinc-400">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Shadcn CLI */}
        <section id="cli" className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            {dict.install.cliTitle}
          </h2>
          <p className="text-sm text-zinc-600">{dict.install.cliDesc}</p>

          <div className="space-y-3">
            <CodeBlock
              compact
              code="npx shadcn@latest add https://obsidian-fui.dev/r/obsidian-fui.json"
              copyLabel={dict.docs.copy}
              copiedLabel={dict.docs.copied}
            />
            <CodeBlock
              compact
              code="npx shadcn@latest add https://obsidian-fui.dev/r/radial-reticle.json"
              copyLabel={dict.docs.copy}
              copiedLabel={dict.docs.copied}
            />
          </div>
        </section>

        {/* Manual Setup */}
        <section id="manual" className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            {dict.install.manualTitle}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600">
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
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            {dict.install.aiTitle}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600">
            {dict.install.aiDesc}
          </p>
          <CodeBlock
            compact
            code="curl https://obsidian-fui.dev/llms.txt"
            copyLabel={dict.docs.copy}
            copiedLabel={dict.docs.copied}
          />
        </section>

        {/* Pagination */}
        <footer className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-6">
          <Link
            href={`/${locale}/docs`}
            className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50"
          >
            <ArrowLeft className="h-4 w-4 text-zinc-400" />
            <div>
              <div className="text-xs text-zinc-500">
                {dict.docs.previous}
              </div>
              <div className="text-sm font-medium text-zinc-900">
                {dict.sidebar.introduction}
              </div>
            </div>
          </Link>

          <Link
            href={`/${locale}/docs/design-tokens`}
            className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 transition-colors hover:bg-zinc-50"
          >
            <div className="text-right">
              <div className="text-xs text-zinc-500">
                {dict.docs.next}
              </div>
              <div className="text-sm font-medium text-zinc-900">
                {dict.sidebar.designTokens}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400" />
          </Link>
        </footer>
      </article>
    </DocsShell>
  );
}
