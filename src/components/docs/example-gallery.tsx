"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { dashboardExamples } from "@/lib/dashboard-examples";
import { MacbookPreview } from "./macbook-preview";

export function ExampleGallery() {
  const [category, setCategory] = React.useState<"product" | "technical">("technical");
  const entries = dashboardExamples.filter((entry) => category === "product" ? entry.code.startsWith("DSH") : entry.code.startsWith("SHW"));
  return <div>
    <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Örnek kategorileri">{([{ id: "product", label: "Ürün arayüzleri", count: String(dashboardExamples.filter(e => e.code.startsWith("DSH")).length).padStart(2,"0") }, { id: "technical", label: "Teknik ekranlar", count: String(dashboardExamples.filter(e => e.code.startsWith("SHW")).length).padStart(2,"0") }] as const).map((item) => <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => setCategory(item.id)} className={`flex items-center gap-3 rounded-full border px-4 py-2 text-sm transition-colors ${category === item.id ? "border-site-fg bg-site-fg text-site-bg" : "border-site-border text-site-subtle hover:bg-site-muted"}`}>{item.label}<span className="font-site-mono text-[10px] opacity-60">{item.count}</span></button>)}</div>
    <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">{entries.map((entry) => <Link key={entry.slug} href={`/tr/examples/${entry.slug}`} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-site-ring">
      <div className="rounded-2xl bg-site-muted px-3 pb-5 pt-8 transition-colors group-hover:bg-site-border/30 sm:px-6"><MacbookPreview slug={entry.slug} title={entry.title.tr} /></div>
      <div className="flex items-start justify-between gap-4 px-1 pt-5"><div><span className="font-site-mono text-[10px] tracking-wider text-site-faint">{entry.code} / {category === "product" ? "APPLICATION" : "INSTRUMENTATION"}</span><h3 className="mt-2 font-display text-xl">{entry.title.tr}</h3><p className="mt-2 max-w-md text-sm leading-relaxed text-site-subtle">{entry.summary.tr}</p></div><ArrowUpRight size={18} className="mt-6 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" /></div>
    </Link>)}</div>
  </div>;
}
