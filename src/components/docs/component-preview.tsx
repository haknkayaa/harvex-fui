"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CopyButton, Highlighted } from "./code-block";

export interface ComponentPreviewProps {
  children: React.ReactNode;
  code: string;
  codeLabel?: string;
  previewLabel?: string;
  sourceLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
  /** Kept for API compatibility; no longer rendered. */
  stageCode?: string;
  /** Stage padding/height preset. */
  size?: "md" | "lg";
  className?: string;
}

/** Dark themed island where Obsidian components render. */
export function PreviewStage({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "obs-stage relative flex min-h-[320px] w-full items-center justify-center overflow-hidden p-8 sm:p-12",
        className
      )}
    >
      <div className="obs-grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="relative z-10 flex w-full items-center justify-center">{children}</div>
    </div>
  );
}

/** Preview/Code card: tab row on top, themed stage or highlighted source below. */
export function ComponentPreview({
  children,
  code,
  codeLabel = "example.tsx",
  previewLabel = "Preview",
  sourceLabel = "Code",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  className,
}: ComponentPreviewProps) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-site-border bg-site-surface", className)}>
      <div className="flex h-11 items-center justify-between border-b border-site-border pl-2 pr-2">
        <div className="flex items-center gap-0.5" role="tablist">
          {(["preview", "code"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[13px] transition-colors",
                tab === t ? "bg-site-muted font-medium text-site-fg" : "text-site-subtle hover:text-site-fg"
              )}
            >
              {t === "preview" ? previewLabel : sourceLabel}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="font-site-mono text-[12px] text-site-faint">{codeLabel}</span>
          {tab === "code" && <CopyButton text={code} copyLabel={copyLabel} copiedLabel={copiedLabel} />}
        </div>
      </div>

      {tab === "preview" ? (
        <PreviewStage>{children}</PreviewStage>
      ) : (
        <pre className="max-h-[520px] overflow-auto bg-site-code p-5 font-site-mono text-[13px] leading-[1.7] text-site-fg">
          <code>
            <Highlighted code={code.trim()} />
          </code>
        </pre>
      )}
    </div>
  );
}
