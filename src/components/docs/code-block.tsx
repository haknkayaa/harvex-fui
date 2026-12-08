"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  label?: string;
  copyLabel?: string;
  copiedLabel?: string;
  compact?: boolean;
  className?: string;
}

function CopyButton({
  code,
  copyLabel,
  copiedLabel,
}: {
  code: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in non-secure context
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : copyLabel}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}

export function CodeBlock({
  code,
  label = "tsx",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  compact = false,
  className,
}: CodeBlockProps) {
  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-3.5 pr-1.5",
          className
        )}
      >
        <code className="overflow-x-auto whitespace-nowrap font-mono text-[13px] text-zinc-800">
          <span className="select-none text-zinc-400">$ </span>
          {code}
        </code>
        <CopyButton code={code} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
    );
  }

  return (
    <div className={cn("overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50", className)}>
      <div className="flex items-center justify-between border-b border-zinc-200 py-1 pl-4 pr-1.5">
        <span className="text-xs font-medium text-zinc-500">{label}</span>
        <CopyButton code={code} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-zinc-800">
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
}
