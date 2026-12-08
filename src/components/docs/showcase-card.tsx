import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ComponentDemo } from "./component-demos";

/** Live component card: themed stage on top, neutral caption below. */
export function ShowcaseCard({
  slug,
  href,
  title,
  summary,
  wide = false,
}: {
  slug: string;
  href: string;
  title: string;
  summary: string;
  wide?: boolean;
}) {
  return (
    <div
      className={cn(
        "group overflow-hidden rounded-3xl border border-site-border bg-site-surface transition-shadow hover:shadow-[0_12px_40px_-16px_rgba(0,0,0,0.25)]",
        wide && "sm:col-span-2"
      )}
    >
      <div
        className={cn(
          "obs-stage relative flex items-center justify-center overflow-hidden px-6 py-8",
          wide ? "min-h-[400px]" : "min-h-[340px]"
        )}
      >
        <div className="obs-grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="relative z-10 flex w-full items-center justify-center">
          <ComponentDemo slug={slug} />
        </div>
      </div>
      <Link href={href} className="flex items-end justify-between gap-4 px-6 py-5">
        <div className="min-w-0">
          <div className="font-display text-[19px] leading-tight text-site-fg">{title}</div>
          <p className="mt-1 text-[14px] leading-relaxed text-site-subtle">{summary}</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-site-muted text-site-fg transition-transform group-hover:translate-x-0.5">
          <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}
