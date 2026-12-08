"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

function Chip({
  children,
  onClick,
  href,
  external,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  external?: boolean;
}) {
  const cls =
    "inline-flex h-7 items-center gap-1.5 rounded-lg border border-site-border bg-site-surface px-2.5 text-[12px] text-site-subtle transition-colors hover:border-site-border-strong hover:text-site-fg";
  if (href) {
    return (
      <a href={href} className={cls} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

function NavSquare({ href, label, dir }: { href?: string; label: string; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ArrowLeft : ArrowRight;
  const cls = "flex h-7 w-7 items-center justify-center rounded-lg border border-site-border bg-site-surface text-site-subtle";
  if (!href) return <span className={cn(cls, "opacity-40")} aria-hidden="true"><Icon className="h-3.5 w-3.5" /></span>;
  return (
    <Link href={href} aria-label={label} title={label} className={cn(cls, "transition-colors hover:border-site-border-strong hover:text-site-fg")}>
      <Icon className="h-3.5 w-3.5" />
    </Link>
  );
}

export function DocHeader({
  crumb,
  title,
  lead,
  prev,
  next,
  copyText,
  sourceHref,
  labels,
}: {
  crumb: string;
  title: string;
  lead: string;
  prev?: { href: string; title: string };
  next?: { href: string; title: string };
  /** Markdown copied by "Copy page". */
  copyText?: string;
  /** Raw source (registry JSON) link. */
  sourceHref?: string;
  labels: { copyPage: string; copied: string; source: string };
}) {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <header className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <span className="font-site-mono text-[12px] text-site-subtle">{crumb}</span>
        <div className="flex items-center gap-1.5">
          <NavSquare href={prev?.href} label={prev?.title ?? ""} dir="prev" />
          <NavSquare href={next?.href} label={next?.title ?? ""} dir="next" />
        </div>
      </div>
      <h1 className="font-display text-[40px] leading-[1.1] tracking-[-0.01em] text-site-fg">{title}</h1>
      <p className="max-w-2xl text-[17px] leading-[1.6] text-site-subtle">{lead}</p>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {copyText && (
          <Chip onClick={copy}>
            {copied ? <Check className="h-3 w-3 text-site-new" /> : <Copy className="h-3 w-3" />}
            {copied ? labels.copied : labels.copyPage}
          </Chip>
        )}
        <Chip href="/llms.txt" external>
          <FileText className="h-3 w-3" />
          llms.txt
        </Chip>
        {sourceHref && (
          <Chip href={sourceHref} external>
            {labels.source}
            <ArrowUpRight className="h-3 w-3" />
          </Chip>
        )}
      </div>
    </header>
  );
}

/** Section heading with an anchor id. */
export function DocSection({
  id,
  title,
  children,
  className,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 space-y-4", className)}>
      <h2 className="font-display text-[24px] leading-tight tracking-[-0.005em] text-site-fg">{title}</h2>
      {children}
    </section>
  );
}

export function PagerLinks({
  prev,
  next,
  labels,
}: {
  prev?: { href: string; title: string };
  next?: { href: string; title: string };
  labels: { previous: string; next: string };
}) {
  const card =
    "group flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl border border-site-border bg-site-surface px-4 py-3 transition-colors hover:border-site-border-strong";
  return (
    <nav className="flex gap-3 border-t border-site-border pt-8" aria-label="Pagination">
      {prev ? (
        <Link href={prev.href} className={card}>
          <span className="flex items-center gap-1 text-[12px] text-site-subtle">
            <ArrowLeft className="h-3 w-3" />
            {labels.previous}
          </span>
          <span className="truncate text-[14px] font-medium text-site-fg">{prev.title}</span>
        </Link>
      ) : (
        <span className="flex-1" />
      )}
      {next ? (
        <Link href={next.href} className={cn(card, "items-end text-right")}>
          <span className="flex items-center gap-1 text-[12px] text-site-subtle">
            {labels.next}
            <ArrowRight className="h-3 w-3" />
          </span>
          <span className="truncate text-[14px] font-medium text-site-fg">{next.title}</span>
        </Link>
      ) : (
        <span className="flex-1" />
      )}
    </nav>
  );
}
