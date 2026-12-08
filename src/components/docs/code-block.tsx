"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Tiny TSX highlighter: keywords, strings, JSX tags, attributes, comments.  */
/* -------------------------------------------------------------------------- */

const KEYWORDS = new Set([
  "import", "from", "export", "default", "function", "return", "const", "let", "var",
  "if", "else", "for", "while", "new", "await", "async", "type", "interface", "extends",
  "true", "false", "null", "undefined", "typeof", "as",
]);

type Tok = { t: "kw" | "str" | "tag" | "attr" | "com" | "plain"; v: string };

function tokenize(code: string): Tok[] {
  const out: Tok[] = [];
  const re =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?)([A-Za-z][\w.]*)|([A-Za-z_][\w-]*)(?==)|([A-Za-z_$][\w$]*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push({ t: "plain", v: code.slice(last, m.index) });
    if (m[1]) out.push({ t: "com", v: m[1] });
    else if (m[2]) out.push({ t: "str", v: m[2] });
    else if (m[3]) {
      out.push({ t: "plain", v: m[3] });
      out.push({ t: "tag", v: m[4] });
    } else if (m[5]) out.push({ t: "attr", v: m[5] });
    else if (m[6]) out.push({ t: KEYWORDS.has(m[6]) ? "kw" : "plain", v: m[6] });
    last = re.lastIndex;
  }
  if (last < code.length) out.push({ t: "plain", v: code.slice(last) });
  return out;
}

const tokClass: Record<Tok["t"], string> = {
  kw: "text-tok-keyword",
  str: "text-tok-string",
  tag: "text-tok-tag",
  attr: "text-tok-attr",
  com: "text-tok-comment italic",
  plain: "",
};

export function Highlighted({ code }: { code: string }) {
  const toks = React.useMemo(() => tokenize(code), [code]);
  return (
    <>
      {toks.map((tk, i) =>
        tk.t === "plain" ? (
          <React.Fragment key={i}>{tk.v}</React.Fragment>
        ) : (
          <span key={i} className={tokClass[tk.t]}>
            {tk.v}
          </span>
        )
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */

export function CopyButton({
  text,
  copyLabel = "Copy",
  copiedLabel = "Copied",
  className,
}: {
  text: string;
  copyLabel?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in non-secure context
    }
  };
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? copiedLabel : copyLabel}
      title={copied ? copiedLabel : copyLabel}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-md text-site-faint transition-colors hover:bg-site-muted hover:text-site-fg",
        className
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-site-new" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

export interface CodeBlockProps {
  code: string;
  /** File name or language shown in the header. */
  label?: string;
  copyLabel?: string;
  copiedLabel?: string;
  /** Single-line shell command style. */
  compact?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  label = "app.tsx",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  compact = false,
  className,
}: CodeBlockProps) {
  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border border-site-border bg-site-code py-1.5 pl-4 pr-1.5",
          className
        )}
      >
        <code className="overflow-x-auto whitespace-nowrap font-site-mono text-[13px] text-site-fg">
          <span className="select-none text-site-faint">$ </span>
          {code}
        </code>
        <CopyButton text={code} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
    );
  }

  return (
    <div className={cn("overflow-hidden rounded-xl border border-site-border bg-site-code", className)}>
      <div className="flex h-10 items-center justify-between border-b border-site-border pl-4 pr-1.5">
        <span className="font-site-mono text-[12px] text-site-subtle">{label}</span>
        <CopyButton text={code} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
      <pre className="overflow-x-auto p-4 font-site-mono text-[13px] leading-[1.7] text-site-fg">
        <code>
          <Highlighted code={code.trim()} />
        </code>
      </pre>
    </div>
  );
}

const MANAGERS = [
  { id: "pnpm", cmd: (url: string) => `pnpm dlx shadcn@latest add ${url}` },
  { id: "npm", cmd: (url: string) => `npx shadcn@latest add ${url}` },
  { id: "yarn", cmd: (url: string) => `yarn dlx shadcn@latest add ${url}` },
  { id: "bun", cmd: (url: string) => `bunx --bun shadcn@latest add ${url}` },
] as const;

/** Install command with package-manager tabs, remembered across pages. */
export function InstallCommand({
  url,
  copyLabel,
  copiedLabel,
}: {
  url: string;
  copyLabel?: string;
  copiedLabel?: string;
}) {
  const [pm, setPm] = React.useState<(typeof MANAGERS)[number]["id"]>("npm");
  React.useEffect(() => {
    const saved = window.localStorage.getItem("obsidian-docs-pm");
    if (saved && MANAGERS.some((m) => m.id === saved)) setPm(saved as typeof pm);
  }, []);
  const choose = (id: typeof pm) => {
    setPm(id);
    window.localStorage.setItem("obsidian-docs-pm", id);
  };
  const cmd = MANAGERS.find((m) => m.id === pm)!.cmd(url);

  return (
    <div className="overflow-hidden rounded-xl border border-site-border bg-site-code">
      <div className="flex h-10 items-center justify-between border-b border-site-border pl-2 pr-1.5">
        <div className="flex items-center gap-0.5" role="tablist" aria-label="Package manager">
          {MANAGERS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={pm === m.id}
              onClick={() => choose(m.id)}
              className={cn(
                "rounded-md px-2 py-1 font-site-mono text-[12px] transition-colors",
                pm === m.id ? "bg-site-surface text-site-fg shadow-[0_0_0_1px_var(--color-site-border)]" : "text-site-subtle hover:text-site-fg"
              )}
            >
              {m.id}
            </button>
          ))}
        </div>
        <CopyButton text={cmd} copyLabel={copyLabel} copiedLabel={copiedLabel} />
      </div>
      <div className="overflow-x-auto px-4 py-3 font-site-mono text-[13px] text-site-fg">
        <span className="select-none text-site-faint">$ </span>
        {cmd}
      </div>
    </div>
  );
}
