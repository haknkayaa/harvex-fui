"use client";

import * as React from "react";
import { Copy, Download, Folder, Share2, Trash2 } from "lucide-react";
import { TacticalAccordion, TacticalActionButton, TacticalBadge, TacticalButton, TacticalButtonGroup, TacticalCard, TacticalCheckbox, TacticalDateReel, TacticalDialog, TacticalDropdownMenu, TacticalInput, TacticalMenu, TacticalPopover, TacticalSearch, TacticalSelect, TacticalSlider, TacticalSweep, TacticalSwitch, TacticalTabs, TacticalToast, SlideToAuthorize, tacticalSweepPage } from "@/components/obsidian";
import { referenceVariants } from "@/lib/reference-variants";

const layers = [
  { id: "files", label: "Files", items: [{ id: "brief", label: "Project brief", description: "Design / project-brief.pdf", keywords: ["document"] }, { id: "report", label: "Weekly report", description: "Reports / weekly.csv" }] },
  { id: "people", label: "People", items: [{ id: "ada", label: "Ada Kaya", description: "Designer" }, { id: "can", label: "Can Demir", description: "Engineer" }] },
  { id: "actions", label: "Actions", search: async (query: string, signal: AbortSignal) => {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 220);
      signal.addEventListener("abort", () => { clearTimeout(timer); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
    });
    return [{ id: "create", label: "Create project" }, { id: "invite", label: "Invite teammate" }].filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));
  } },
];
const options = [{ value: "standard", label: "Standard", code: "01" }, { value: "priority", label: "Priority", code: "02" }, { value: "express", label: "Express", code: "03" }];

export function ReferenceDemo({ slug, variant: given, compact = false }: { slug: string; variant?: string; compact?: boolean }) {
  const variant = given ?? referenceVariants[slug]?.[0];
  const [message, setMessage] = React.useState("");
  const [checked, setChecked] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState("overview");
  let demo: React.ReactNode;
  switch (slug) {
    case "checkbox": demo = <div className="space-y-5"><TacticalCheckbox variant={variant as "square"} label="Remember this device" description={compact ? undefined : "Keep this workspace available on this computer."} checked={checked} onCheckedChange={setChecked} name="remember" /><TacticalCheckbox variant={variant === "card" ? "square" : variant as "square"} size="sm" label="Read-only option" defaultChecked disabled /></div>; break;
    case "dropdown-menu": demo = <TacticalDropdownMenu label="File actions" variant={variant as "panel"} items={[{ id: "copy", label: "Duplicate", icon: <Copy size={14} />, shortcut: "⌘D", onSelect: () => setMessage("File duplicated") }, { id: "export", label: "Export", icon: <Download size={14} />, onSelect: () => setMessage("Export requested") }, { id: "delete", label: "Delete", icon: <Trash2 size={14} />, separator: true, destructive: true, onSelect: () => setMessage("File deleted") }]} />; break;
    case "menu": demo = <TacticalMenu label="Workspace menu" variant={variant as "panel"} side={variant === "command" ? "right" : "bottom"} items={[{ id: "save", label: "Save to library", icon: <Folder size={14} />, onSelect: () => setMessage("Saved to library") }, { id: "notify", label: "Notifications", type: "checkbox", checked, onCheckedChange: setChecked }, { id: "share", label: "Share", icon: <Share2 size={14} />, children: [{ id: "link", label: "Copy link", onSelect: () => setMessage("Link action selected") }, { id: "team", label: "Share with team", onSelect: () => setMessage("Shared with team") }] }, { id: "remove", label: "Delete workspace", destructive: true, separator: true, onSelect: () => setMessage("Delete action selected") }]} />; break;
    case "popover": demo = <TacticalPopover label="Reminder settings" title="Remind me" variant={variant as "panel"}>{(close) => <div className="space-y-4"><TacticalInput label="NOTE" placeholder="Follow up with the team" /><TacticalCheckbox label="Send a notification" checked={checked} onCheckedChange={setChecked} /><TacticalButton size="sm" variant="soft" onClick={() => { setMessage("Reminder preferences saved"); close(); }}>Save reminder</TacticalButton></div>}</TacticalPopover>; break;
    case "search": demo = <TacticalSearch layers={layers} variant={variant as "inline"} label="Workspace search" placeholder="Try project, Ada, report…" onAction={(item) => setMessage(`Selected: ${item.label}`)} />; break;
    case "date-reel": demo = <TacticalDateReel label="Send at" name="sendAt" defaultValue={variant === "compact" ? "09:00" : "2026-12-10T09:00"} mode={variant === "compact" ? "time" : "datetime"} variant={variant as "reel"} onValueChange={setMessage} />; break;
    case "sweep": demo = <div className="w-full space-y-4"><TacticalSweep value={step} variant={variant as "scan"} direction={variant === "shutter" ? "vertical" : "horizontal"}><div className="border border-[var(--obs-ink)]/15 bg-[var(--obs-surface-elevated)] p-7"><span className="font-mono text-[9px] text-[var(--obs-accent)]">WORKSPACE / {step === "overview" ? "01" : "02"}</span><h4 className="mt-3 text-lg">{step === "overview" ? "Ready to launch" : "Your project is live"}</h4><p className="mt-2 text-xs text-[var(--obs-text-muted)]">{step === "overview" ? "Review the workspace before publishing." : "All changes are available to your team."}</p></div></TacticalSweep><TacticalButton variant="soft" onClick={() => setStep(step === "overview" ? "done" : "overview")}>Play {variant}</TacticalButton><TacticalButton size="sm" variant="ghost" onClick={() => { void tacticalSweepPage({ variant: variant as "scan", change: () => setStep(step === "overview" ? "done" : "overview") }); }}>Page transition</TacticalButton></div>; break;
    case "button": demo = <div className="flex flex-wrap gap-3"><TacticalButton variant={variant as "primary"} motion={variant === "soft" ? "lift" : "sweep"} onClick={() => setMessage("Action completed")}>Deploy project</TacticalButton><TacticalButton variant={variant as "primary"} size="sm" disabled>Disabled</TacticalButton></div>; break;
    case "action-button": demo = <TacticalActionButton variant={variant as "module"} label="Sync workspace" durationMs={700} onExecute={() => setMessage("Workspace synchronized")} />; break;
    case "tabs": demo = <TacticalTabs variant={variant as "pill"} items={[{ id: "overview", label: "Overview", content: "Your team has 12 active projects." }, { id: "activity", label: "Activity", content: "The design system was updated today." }]} />; break;
    case "badge": demo = <div className="flex flex-wrap gap-3"><TacticalBadge variant={variant as "steel"} pulse>Online</TacticalBadge><TacticalBadge variant={variant as "steel"} brackets>Verified</TacticalBadge></div>; break;
    case "slide-to-confirm": demo = <SlideToAuthorize variant={variant as "rail"} label="Slide to publish" authorizedLabel="Project published" onAuthorize={() => setMessage("Project published")} />; break;
    case "card": demo = <TacticalCard variant={variant as "default"} classification="PROJECT / STUDIO" trace brackets={variant !== "interactive"}><h4 className="text-base">Orbital workspace</h4><p className="my-3 text-xs text-[var(--obs-text-muted)]">24 components. One shared design language.</p><TacticalButton size="sm" variant="soft" onClick={() => setMessage("Workspace opened")}>Open workspace</TacticalButton></TacticalCard>; break;
    case "slider": demo = <TacticalSlider variant={variant as "ruler"} label="Brightness" defaultValue={65} step={variant === "stepped" ? 10 : 1} onValueChange={(value) => setMessage(`${value}%`)} />; break;
    case "switch": demo = <TacticalSwitch variant={variant as "square"} label="Notifications" description="Banners and sounds" checked={checked} onCheckedChange={setChecked} />; break;
    case "select": demo = <TacticalSelect variant={variant as "outline"} label="Delivery speed" options={options} onValueChange={setMessage} />; break;
    case "button-group": demo = <TacticalButtonGroup variant={variant as "segmented"} items={[{ id: "day", label: "Day" }, { id: "week", label: "Week" }, { id: "month", label: "Month" }]} onValueChange={setMessage} />; break;
    case "input": demo = <TacticalInput variant={variant as "outline"} label="Email address" type="email" placeholder="you@studio.com" hint="Your team invitation will be sent here." />; break;
    case "dialog": demo = <><TacticalButton variant="soft" onClick={() => setOpen(true)}>Open {variant} dialog</TacticalButton><TacticalDialog open={open} onOpenChange={setOpen} variant={variant as "center"} title="Publish project" description="Review your project before making it available." footer={<TacticalButton onClick={() => { setOpen(false); setMessage("Project published"); }}>Publish</TacticalButton>}><TacticalInput label="PROJECT NAME" defaultValue="Orbital workspace" /><TacticalCheckbox label="Notify the team" defaultChecked /></TacticalDialog></>; break;
    case "accordion": demo = <TacticalAccordion variant={variant as "panel"} allowMultiple items={[{ id: "delivery", title: "Delivery details", content: "Your files are added directly to the project." }, { id: "support", title: "Support and updates", content: "Every component supports light and dark palettes." }]} />; break;
    case "toast": demo = <TacticalToast variant={variant as "panel"} item={{ id: variant, title: "Changes saved", message: "All files are synchronized with your workspace.", severity: "nominal" }} />; break;
    default: return null;
  }
  return <div className="w-full max-w-md space-y-4"><div className={compact ? "flex w-full justify-center" : "w-full"}>{demo}</div>{!compact && message && <p role="status" className="font-mono text-[10px] text-[var(--obs-accent)]">{message}</p>}</div>;
}

export function ReferenceVariations({ slug }: { slug: string }) {
  return <div className="w-full space-y-8">{(referenceVariants[slug] ?? []).map((variant, index) => <section key={variant} data-component-variant={variant} className="space-y-4 border-b border-[var(--obs-ink)]/10 pb-7 last:border-0 last:pb-0"><h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--obs-text-muted)]">{String(index + 1).padStart(2, "0")} / {variant}</h3><ReferenceDemo slug={slug} variant={variant} /></section>)}</div>;
}
