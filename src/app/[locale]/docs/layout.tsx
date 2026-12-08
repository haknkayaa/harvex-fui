import { notFound } from "next/navigation";
import { DocsLayoutShell } from "@/components/docs/docs-shell";
import { isValidLocale } from "@/lib/i18n";

export default async function DocsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  return <DocsLayoutShell locale={locale}>{children}</DocsLayoutShell>;
}
