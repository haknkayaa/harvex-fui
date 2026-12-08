"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CodeBlock } from "./code-block";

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
        "obs-stage relative flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-xl p-8 sm:p-10",
        className
      )}
    >
      <div className="relative z-10 flex w-full items-center justify-center">{children}</div>
    </div>
  );
}

export function ComponentPreview({
  children,
  code,
  codeLabel = "tsx",
  previewLabel = "Preview",
  sourceLabel = "Code",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  className,
}: ComponentPreviewProps) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");

  return (
    <div className={cn("space-y-3", className)}>
      <div className="inline-flex rounded-lg bg-zinc-100 p-1">
        {(["preview", "code"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors",
              tab === t ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
            )}
          >
            {t === "preview" ? previewLabel : sourceLabel}
          </button>
        ))}
      </div>

      {tab === "preview" ? (
        <PreviewStage>{children}</PreviewStage>
      ) : (
        <CodeBlock code={code} label={codeLabel} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      )}
    </div>
  );
}
