"use client";

import * as React from "react";

export type AccentPresetId =
  | "cyan"
  | "steel"
  | "crimson"
  | "cobalt"
  | "emerald"
  | "amber"
  | "custom";

export interface AccentPreset {
  id: Exclude<AccentPresetId, "custom">;
  hex: string;
  label: { tr: string; en: string };
  code: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: "cyan", hex: "#67C6DB", label: { tr: "Buz mavisi", en: "Ice Cyan" }, code: "CYN" },
  {
    id: "steel",
    hex: "#8A9DB0",
    label: { tr: "Çelik", en: "Steel" },
    code: "STL",
  },
  {
    id: "crimson",
    hex: "#B85353",
    label: { tr: "Kırmızı", en: "Crimson" },
    code: "RED",
  },
  {
    id: "cobalt",
    hex: "#5A84B5",
    label: { tr: "Mavi", en: "Cobalt" },
    code: "BLU",
  },
  {
    id: "emerald",
    hex: "#5C9479",
    label: { tr: "Yeşil", en: "Emerald" },
    code: "GRN",
  },
  {
    id: "amber",
    hex: "#C2954E",
    label: { tr: "Kehribar", en: "Amber" },
    code: "AMB",
  },
];

const STORAGE_KEY = "obsidian-fui-accent-v1";
export type ColorTheme = "system" | "light" | "dark";
const THEME_KEY = "harvex-color-theme-v1";
const MOTION_KEY = "obsidian-fui-motion-v1";

export function hexToRgbString(hex: string): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return "138 157 176";
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function applyAccentToDocument(hex: string) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (root.dataset.theme === "light") {
    const channels = hexToRgbString(hex).split(" ").map(Number);
    const ratio = hex.toUpperCase() === "#67C6DB" ? 0.50 : 0.65;
    hex = "#" + channels.map((v, i) => Math.round(v * ratio + [24, 36, 52][i] * (1 - ratio)).toString(16).padStart(2, "0")).join("");
  }
  const rgb = hexToRgbString(hex);
  root.style.setProperty("--obs-accent", hex);
  root.style.setProperty("--obs-accent-rgb", rgb);
  root.style.setProperty("--obs-steel", hex);
  root.style.setProperty("--obs-steel-soft", `rgb(${rgb} / 0.12)`);
  root.style.setProperty("--obs-border-active", `rgb(${rgb} / 0.58)`);
}

interface ObsidianThemeContextValue {
  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;
  preset: AccentPresetId;
  accentHex: string;
  motionEnabled: boolean;
  setPreset: (preset: Exclude<AccentPresetId, "custom">) => void;
  setCustomHex: (hex: string) => void;
  setMotionEnabled: (enabled: boolean) => void;
}

const ObsidianThemeContext =
  React.createContext<ObsidianThemeContextValue | null>(null);

export function ObsidianThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [themeReady, setThemeReady] = React.useState(false);
  const [accentHex, setAccentHex] = React.useState<string>("#67C6DB");
  const [colorTheme, setColorThemeState] = React.useState<ColorTheme>("system");
  React.useEffect(() => {
    let preference: ColorTheme = "system";
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") preference = saved;
    } catch { /* Storage can be unavailable. */ }
    setColorThemeState(preference);
    setThemeReady(true);
  }, []);

  React.useEffect(() => {
    if (!themeReady) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme = colorTheme === "system" ? (media.matches ? "dark" : "light") : colorTheme;
      applyAccentToDocument(accentHex);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [colorTheme, themeReady, accentHex]);

  const setColorTheme = React.useCallback((theme: ColorTheme) => {
    setColorThemeState(theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* Keep in-memory preference. */ }
  }, []);

  const [preset, setPresetState] = React.useState<AccentPresetId>("cyan");
  const [motionEnabled, setMotionState] = React.useState<boolean>(true);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          preset?: AccentPresetId;
          hex?: string;
        };
        if (parsed.hex && /^#[0-9a-fA-F]{6}$/.test(parsed.hex)) {
          setPresetState(parsed.preset ?? "custom");
          setAccentHex(parsed.hex);
          applyAccentToDocument(parsed.hex);
        }
      }
      const savedMotion = window.localStorage.getItem(MOTION_KEY);
      if (savedMotion === "off") {
        setMotionState(false);
        document.documentElement.dataset.obsMotion = "off";
      } else {
        document.documentElement.dataset.obsMotion = "on";
      }
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const setPreset = React.useCallback(
    (nextPreset: Exclude<AccentPresetId, "custom">) => {
      const found = ACCENT_PRESETS.find((p) => p.id === nextPreset);
      if (!found) return;
      setPresetState(found.id);
      setAccentHex(found.hex);
      applyAccentToDocument(found.hex);
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ preset: found.id, hex: found.hex })
        );
      } catch {
        // Ignore storage write failures
      }
    },
    []
  );

  const setCustomHex = React.useCallback((hex: string) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    setPresetState("custom");
    setAccentHex(hex);
    applyAccentToDocument(hex);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ preset: "custom", hex })
      );
    } catch {
      // Ignore storage write failures
    }
  }, []);

  const setMotionEnabled = React.useCallback((enabled: boolean) => {
    setMotionState(enabled);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.obsMotion = enabled ? "on" : "off";
    }
    try {
      window.localStorage.setItem(MOTION_KEY, enabled ? "on" : "off");
    } catch {
      // Ignore storage write failures
    }
  }, []);

  const value = React.useMemo(
    () => ({
      colorTheme,
      setColorTheme,
      preset,
      accentHex,
      motionEnabled,
      setPreset,
      setCustomHex,
      setMotionEnabled,
    }),
    [colorTheme, setColorTheme, preset, accentHex, motionEnabled, setPreset, setCustomHex, setMotionEnabled]
  );

  return (
    <ObsidianThemeContext.Provider value={value}>
      {children}
    </ObsidianThemeContext.Provider>
  );
}

export function useObsidianTheme() {
  const ctx = React.useContext(ObsidianThemeContext);
  if (!ctx) {
    return {
      colorTheme: "system" as ColorTheme,
      setColorTheme: (_theme: ColorTheme) => {},
      preset: "cyan" as AccentPresetId,
      accentHex: "#67C6DB",
      motionEnabled: true,
      setPreset: () => {},
      setCustomHex: () => {},
      setMotionEnabled: () => {},
    };
  }
  return ctx;
}
