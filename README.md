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
- **Harvex Graphics Engine (`src/components/harvex/`):** a programmable SVG/canvas layer for cinematic FUI graphics.
  - `core/`: the `<Graphic>` coordinate space (nestable, transparent, monochrome-safe tone system, stroke weights), math and scales, and a motion layer (`useTween`, `Sequence`, `ScanSweep`, `DataFlow`…) that respects `prefers-reduced-motion` and the FX toggle.
  - `radial/`: 20 radial primitives (scales, arcs, rings, pointers, readouts, polar grids). `geometry/`: 19 technical primitives (frames, callouts, rulers, measurement lines, grids, connectors). `symbols/`: 60+ original technical glyphs.
  - `instruments/`: 12 composite radial instruments with typed data (PrecisionAngularScale, DiagnosticRings, CapacityIndicator, OrbitalDataView…).
  - `scientific/`: 15 visualizations (oscilloscope, spectrum analyzer, waterfall, spectrogram, contour, vector field, correlation matrix, timelines…).
  - `spatial/`: 14 3D point/particle/mesh components on a shared projection engine; `TacticalPointCloud` accepts external point data.
  - `geo/`: orthographic, Equal Earth, equirectangular and Mercator maps, globes, great-circle routes, coverage caps and elevation contours on real data.
  - `composition/`: `Surface` modes (transparent, frameless, instrument, panel, overlay, dense) and `GraphicStack` annotations.
- **Graphics Atlas (`/tr/atlas`, `/en/atlas`):** a contact sheet of every graphic plus per-entry playgrounds (colour, mono, stroke scale, size, motion, parameters, code and registry install).
- **Showcases (`/[locale]/examples/*`):** Scientific Analysis, Network Operations, Embedded Diagnostics, Spatial Exploration, Engineering Console.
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
npm run test:visual          # Playwright visual + behaviour tests (system Chrome)
npm run test:visual:update   # refresh snapshots
npm run geo:data             # regenerate geo datasets
```

## Data attribution

- Land, coastlines and borders: [Natural Earth](https://www.naturalearthdata.com/) 1:110m (public domain), via the `world-atlas` TopoJSON package (ISC).
- Elevation grid (1°): derived from [Mapzen Terrarium terrain tiles](https://registry.opendata.aws/terrain-tiles/) on AWS Open Data (sources include ETOPO1 and SRTM; see the tiles' attribution notes).
- All other sample data is synthetic and deterministic.

## Colour themes

Use the header's System / Light / Dark selector. The selection persists across navigation and reloads; System follows the device preference. Interface controls, SVG graphics and canvas visualizations share the same semantic palette.

When using the kit in another app, set `data-theme="light"` or `data-theme="dark"` on the root element and include the theme tokens from `src/app/globals.css`. `useObsidianTheme()` exposes `colorTheme` and `setColorTheme("system" | "light" | "dark")` inside `ObsidianThemeProvider`.
