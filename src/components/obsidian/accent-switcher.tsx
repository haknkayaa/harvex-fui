"use client";

import * as React from "react";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCENT_PRESETS, useObsidianTheme } from "./obsidian-theme";
import type { Locale } from "@/lib/i18n";

export interface AccentSwitcherProps {
  locale?: Locale;
  compact?: boolean;
  className?: string;
}

export function AccentSwitcher({
  locale = "tr",
  compact = true,
  className,
}: AccentSwitcherProps) {
  const {
    preset,
    accentHex,
    motionEnabled,
    setPreset,
    setCustomHex,
    setMotionEnabled,
  } = useObsidianTheme();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  if (!compact) {
    return (
      <div
        className={cn(
          "obs-anim-frame border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)] p-4 space-y-4",
          className
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--obs-ink)]/10 pb-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="flex items-center gap-2 text-[var(--obs-text-muted)]">
            <span
              className="h-2 w-2"
              style={{ backgroundColor: accentHex }}
            />
            {locale === "tr"
              ? "YARDIMCI RENK & HAREKET KALİBRASYONU"
              : "ACCENT & MOTION CALIBRATION"}
          </span>
          <span className="obs-tabular text-[var(--obs-accent)]">
            {accentHex.toUpperCase()}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_PRESETS.map((item) => {
            const active = preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPreset(item.id)}
                className={cn(
                  "flex items-center gap-2 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer",
                  active
                    ? "border-[var(--obs-accent)] bg-[var(--obs-surface-hover)] text-[var(--obs-text)]"
                    : "border-[var(--obs-ink)]/12 bg-[var(--obs-bg)] text-[var(--obs-text-muted)] hover:border-[var(--obs-ink)]/25 hover:text-[var(--obs-text)]"
                )}
              >
                <span
                  className="h-2.5 w-2.5 border border-[var(--obs-ink)]/20"
                  style={{ backgroundColor: item.hex }}
                />
                <span>{item.label[locale]}</span>
                <span className="text-[9px] text-[var(--obs-text-dim)]">{item.code}</span>
              </button>
            );
          })}

          <label
            className={cn(
              "flex items-center gap-2 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer",
              preset === "custom"
                ? "border-[var(--obs-accent)] bg-[var(--obs-surface-hover)] text-[var(--obs-text)]"
                : "border-[var(--obs-ink)]/12 bg-[var(--obs-bg)] text-[var(--obs-text-muted)] hover:border-[var(--obs-ink)]/25 hover:text-[var(--obs-text)]"
            )}
          >
            <input
              type="color"
              value={accentHex}
              onChange={(e) => setCustomHex(e.target.value)}
              className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
              aria-label={locale === "tr" ? "Özel renk seç" : "Pick custom color"}
            />
            <span>{locale === "tr" ? "ÖZEL" : "CUSTOM"}</span>
          </label>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--obs-ink)]/8 pt-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--obs-text-muted)]">
            {locale === "tr"
              ? "GEOMETRİK ÇİZGİ & ŞEKİL ANİMASYONLARI"
              : "GEOMETRIC LINE & SHAPE MOTION"}
          </span>
          <button
            type="button"
            onClick={() => setMotionEnabled(!motionEnabled)}
            className={cn(
              "inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer",
              motionEnabled
                ? "border-[var(--obs-accent)] bg-[rgb(var(--obs-accent-rgb)/0.14)] text-[var(--obs-text)]"
                : "border-[var(--obs-ink)]/14 bg-[var(--obs-bg)] text-[var(--obs-text-dim)]"
            )}
          >
            <Sparkles className="h-3 w-3" />
            <span>
              {motionEnabled
                ? locale === "tr"
                  ? "AKTİF"
                  : "ACTIVE"
                : locale === "tr"
                  ? "DURDURULDU"
                  : "STATIC"}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={locale === "tr" ? "Yardımcı renk seçici" : "Accent color selector"}
        className={cn(
          "flex h-8 items-center gap-2 border bg-[var(--obs-surface)] px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer",
          open
            ? "border-[var(--obs-accent)] text-[var(--obs-text)]"
            : "border-[var(--obs-ink)]/14 text-[var(--obs-text-muted)] hover:border-[var(--obs-ink)]/28 hover:text-[var(--obs-text)]"
        )}
      >
        <span
          className="h-2.5 w-2.5 border border-[var(--obs-ink)]/25"
          style={{ backgroundColor: accentHex }}
        />
        <span className="hidden sm:inline">
          {locale === "tr" ? "RENK" : "ACCENT"}
        </span>
        <SlidersHorizontal className="h-3 w-3 text-[var(--obs-text-dim)]" />
      </button>

      {open && (
        <div className="obs-anim-drop absolute right-0 top-full z-50 mt-1.5 w-64 border border-[var(--obs-ink)]/18 bg-[var(--obs-surface)] p-3.5 shadow-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--obs-ink)]/10 pb-2 font-mono text-[10px] uppercase tracking-[0.15em]">
            <span className="text-[var(--obs-text-muted)]">
              {locale === "tr" ? "YARDIMCI RENK" : "ACCENT CHANNEL"}
            </span>
            <span className="obs-tabular text-[var(--obs-accent)]">
              {accentHex.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1">
            {ACCENT_PRESETS.map((item) => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id)}
                  className={cn(
                    "flex items-center justify-between border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.13em] transition-colors cursor-pointer",
                    active
                      ? "border-[var(--obs-accent)] bg-[var(--obs-surface-hover)] text-[var(--obs-text)]"
                      : "border-transparent text-[var(--obs-text-muted)] hover:bg-[var(--obs-ink)]/[0.03] hover:text-[var(--obs-text)]"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 border border-[var(--obs-ink)]/20"
                      style={{ backgroundColor: item.hex }}
                    />
                    <span>{item.label[locale]}</span>
                  </span>
                  <span className="obs-tabular text-[9px] text-[var(--obs-text-dim)]">
                    {item.hex}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom User Color Input */}
          <div className="flex items-center justify-between border-t border-[var(--obs-ink)]/10 pt-2.5">
            <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[var(--obs-text-muted)] cursor-pointer">
              <input
                type="color"
                value={accentHex}
                onChange={(e) => setCustomHex(e.target.value)}
                className="h-4 w-4 cursor-pointer border border-[var(--obs-ink)]/20 bg-transparent p-0"
              />
              <span>{locale === "tr" ? "Özel Renk Seç" : "Custom Hex"}</span>
            </label>
            <button
              type="button"
              onClick={() => setMotionEnabled(!motionEnabled)}
              className={cn(
                "border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] transition-colors cursor-pointer",
                motionEnabled
                  ? "border-[var(--obs-accent)] text-[var(--obs-text)]"
                  : "border-[var(--obs-ink)]/14 text-[var(--obs-text-dim)]"
              )}
            >
              {motionEnabled
                ? locale === "tr"
                  ? "FX: ON"
                  : "FX: ON"
                : "FX: OFF"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
