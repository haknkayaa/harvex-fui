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

## Everyday components and example previews

The homepage prioritizes interactive buttons, forms, navigation, cards and feedback. `TacticalButton` adds `soft`, `loading`, `loadingLabel`, and `motion="press" | "sweep" | "lift"`; `TacticalInput` supports outline/filled/underline surfaces; cards support default/elevated/outline/interactive surfaces; tabs add a pill variant and arrow/Home/End keyboard navigation. Motion follows the existing FX and reduced-motion controls.

The original three dashboard routes now demonstrate a workspace, access management and cloud resources with local search, filtering, record creation and CSV export. The laptop frames use screenshots of the actual examples in both themes. Refresh them after changing an example:

```bash
npm run dev -- -p 3141
# In another terminal:
npm run previews
# Or: PREVIEW_BASE_URL=http://localhost:3000 npm run previews
```

## Reference component counterparts

The [Liquid Glass component catalogue](https://liquidglass.onemorethink.dev/tr/docs) is mapped to 21 Harvex controls, each with three independently rendered documentation variations. The implementation uses the project’s tactical surfaces and existing light/dark and motion settings.

| Reference | Harvex component | Documented variations |
| --- | --- | --- |
| button | `TacticalButton` | `primary`, `soft`, `outline` |
| action-button | `TacticalActionButton` | `module`, `joined`, `compact` |
| tabs | `TacticalTabs` | `segmented`, `rail`, `pill` |
| badge | `TacticalBadge` | `steel`, `nominal`, `outline` |
| slide-to-confirm | `SlideToAuthorize` | `rail`, `rounded`, `boxed` |
| card | `TacticalCard` | `default`, `elevated`, `interactive` |
| slider | `TacticalSlider` | `ruler`, `minimal`, `stepped` |
| switch | `TacticalSwitch` | `square`, `pill`, `compact` |
| checkbox | `TacticalCheckbox` | `square`, `circle`, `card` |
| select | `TacticalSelect` | `outline`, `filled`, `compact` |
| button-group | `TacticalButtonGroup` | `segmented`, `toolbar`, `pills` |
| dropdown-menu | `TacticalDropdownMenu` | `panel`, `compact`, `command` |
| popover | `TacticalPopover` | `panel`, `compact`, `command` |
| menu | `TacticalMenu` | `panel`, `compact`, `command` |
| search | `TacticalSearch` | `inline`, `command`, `compact` |
| input | `TacticalInput` | `outline`, `filled`, `underline` |
| dialog | `TacticalDialog` | `center`, `sheet`, `fullscreen` |
| accordion | `TacticalAccordion` | `panel`, `separated`, `minimal` |
| toast | `TacticalToast` | `panel`, `compact`, `outline` |
| date-reel | `TacticalDateReel` | `reel`, `compact`, `instrument` |
| sweep | `TacticalSweep` | `scan`, `shutter`, `fade` |

Menu, dropdown, popover and select surfaces render above preview clipping and reposition at viewport edges. Search supports categorized static results and cancellable asynchronous sources. Date Reel accepts local ISO date/time values, keyboard entry and focused-wheel adjustment, with native form submission. `TacticalSweep` animates a local view; `tacticalSweepPage({ change, work, variant, direction })` provides a page cover, waits for optional work, calls `change` once, and skips animation for reduced motion.

## Cinematic graphics and motion icons

The home page now features a live composition of SVG and Canvas graphics, with playback and geometry controls. The example gallery puts the technical showcases first while retaining the existing product examples.

- `/tr/examples/orbital-observatory`: simulated communication links, selectable ground stations and reactive spectrum.
- `/tr/examples/sensor-fusion`: particle reconstruction, manual blending, receiver gain and live waveform.
- `/tr/atlas/particle-morph`: a standalone, configurable morphology component.
- `/tr/icons` and `/en/icons`: 12 state-driven motion icons and 67 existing technical glyphs, with bilingual keyword search, category counts, animated/static collection filters, preview controls, outline/duotone/filled variants, category/theme/monochrome palettes and code copying.

```tsx
import { ParticleMorph } from "@/components/harvex/spatial/particle-morph";
import { RadarIcon } from "@/components/harvex/icons/motion-icons";

<ParticleMorph from="sphere" to="torus" duration={3} height={360} />;
<RadarIcon size={32} state="active" speed={1} />;
```

Motion icons and particle effects follow reduced-motion and the global FX setting. The spatial renderer redraws on demand when idle, rather than keeping a permanent animation loop.

The registry includes `graphics-spatial-particle-morph.json` and `graphics-icons-motion-icons.json`. On Linux or CI, set `CHROME_PATH` to a compatible Chromium executable for browser tests and preview capture.

## Design system configurator

- `/tr/configurator` and `/en/configurator`: five presets, editable accent, background, surface, text, muted and border colors, corner radius and motion controls.
- Import a validated JSON or flat YAML mapping; export JSON, YAML or CSS tokens. Changes stay inside the preview.
- `/tr/docs/components`: searchable UI and graphics in twelve functional categories; Atlas and Icons remain specialized views.
- `TacticalNavigation`: horizontal or vertical, with line, filled and indexed rail variants.
- `CinematicBackground`: grid flow, orbital geometry and signal bars; pauses outside the viewport and respects reduced motion.
- `TacticalHero`: responsive content and action slots with an optional foreground visual.

Install the individual registry items `navigation.json`, `cinematic-background.json`, `hero.json` or `theme-config.json` under `/r/`.

```tsx
import { HarvexThemeScope } from "@/components/obsidian/theme-scope";
import { parseThemeConfig } from "@/lib/theme-config";

const config = parseThemeConfig(themeSource, "yaml");
<HarvexThemeScope config={config}>
  <YourInterface />
</HarvexThemeScope>;
```

Pass `config.motion` to the `animate` / `animated` props of SVG or canvas graphics as appropriate. The scope also suppresses CSS animations and transitions when disabled.
