# HARVEX FUI

Cinematic Batman / Tactical Steel Sci-Fi UI Kit for **React 19** and **Tailwind CSS v4**.

Matte obsidian surfaces, hairline 1px architectural framing, 45° chamfer geometry, user-selectable matte tactical accent colors (Steel, Crimson, Cobalt, Emerald, Amber, Custom Hex), geometric SVG motion primitives, and zero neon or arcade game UI clichés.

## Features

- **25+ Tactical FUI Components**
  - **Core Controls:** `TacticalButton`, `TacticalActionButton`, `TacticalTabs`, `TacticalBadge`, `SlideToAuthorize`, `TacticalCard`, `TacticalButtonGroup`, `TacticalProgress`
  - **Form & Input:** `TacticalInput`, `TacticalSwitch`, `TacticalSlider`, `TacticalSelect`
  - **Overlay & Disclosure:** `TacticalDialog`, `TacticalAccordion`, `TacticalToast`
  - **Tactical HUD & Telemetry:** `RadialReticle`, `TelemetryMeter`, `TacticalGlobe`, `SystemLog`, `VectorSchematic`, `SchematicDivider`, `TacticalBackdrop`, `TacticalPointCloud`
  - **Tactical Charts:** `TacticalLineChart`, `TacticalBarChart`, `TacticalRadarChart`, `TacticalSparkline`, `TacticalHeatmap`
- **User-Selectable Matte Accents & Motion Toggle:** Live theme switcher (`Steel`, `Crimson`, `Cobalt`, `Emerald`, `Amber`, or custom hex) powered by `--obs-accent` / `--obs-accent-rgb` CSS tokens plus `FX: ON/OFF` motion control.
- **Bilingual Documentation (`/tr/docs` & `/en/docs`):** Interactive live previews, copyable code tabs, prop tables, dashboard examples, and `⌘K` search.
- **Shadcn Registry & AI Ready:** Static registry JSONs in `public/r/` and `/llms.txt`.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` or `http://localhost:3000/tr/docs`.

## Build & Registry

```bash
node scripts/build-registry.mjs
npm run typecheck
npm run build
```
