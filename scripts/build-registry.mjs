import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const componentsDir = path.join(root, "src/components/obsidian");
const outDir = path.join(root, "public/r");

fs.mkdirSync(outDir, { recursive: true });

const mapping = [
  { slug: "button", file: "tactical-button.tsx", deps: [] },
  { slug: "action-button", file: "tactical-action-button.tsx", deps: ["lucide-react"] },
  { slug: "tabs", file: "tactical-tabs.tsx", deps: [] },
  { slug: "badge", file: "tactical-badge.tsx", deps: [] },
  { slug: "slide-to-confirm", file: "slide-to-authorize.tsx", deps: ["lucide-react"] },
  { slug: "card", file: "tactical-card.tsx", deps: [], extra: ["corner-brackets.tsx"] },
  { slug: "button-group", file: "tactical-button-group.tsx", deps: [] },
  { slug: "input", file: "tactical-input.tsx", deps: [] },
  { slug: "switch", file: "tactical-switch.tsx", deps: [] },
  { slug: "slider", file: "tactical-slider.tsx", deps: [] },
  { slug: "select", file: "tactical-select.tsx", deps: ["lucide-react"] },
  { slug: "dialog", file: "tactical-dialog.tsx", deps: ["lucide-react"], extra: ["corner-brackets.tsx"] },
  { slug: "accordion", file: "tactical-accordion.tsx", deps: ["lucide-react"] },
  { slug: "toast", file: "tactical-toast.tsx", deps: ["lucide-react"] },
  { slug: "radial-reticle", file: "radial-reticle.tsx", deps: [] },
  { slug: "telemetry-meter", file: "telemetry-meter.tsx", deps: [] },
  { slug: "tactical-globe", file: "tactical-globe.tsx", deps: [] },
  { slug: "system-log", file: "system-log.tsx", deps: [] },
  { slug: "line-chart", file: "tactical-line-chart.tsx", deps: [], extra: ["chart-primitives.tsx"] },
  { slug: "bar-chart", file: "tactical-bar-chart.tsx", deps: [], extra: ["chart-primitives.tsx"] },
  { slug: "radar-chart", file: "tactical-radar-chart.tsx", deps: [], extra: ["chart-primitives.tsx"] },
  { slug: "sparkline", file: "tactical-sparkline.tsx", deps: [], extra: ["chart-primitives.tsx"] },
  { slug: "progress", file: "tactical-progress.tsx", deps: [], extra: ["motion.tsx"] },
  { slug: "point-cloud", file: "tactical-point-cloud.tsx", deps: ["lucide-react"], extra: ["motion.tsx"] },
  { slug: "heatmap", file: "tactical-heatmap.tsx", deps: [], extra: ["chart-primitives.tsx"] },
  { slug: "vector-schematic", file: "vector-schematic.tsx", deps: ["lucide-react"], extra: ["corner-brackets.tsx"] },
  { slug: "schematic-divider", file: "schematic-divider.tsx", deps: [] },
  { slug: "tactical-backdrop", file: "tactical-backdrop.tsx", deps: [] },
  { slug: "obsidian-theme", file: "obsidian-theme.tsx", deps: [], extra: ["accent-switcher.tsx"] },
];

const allFiles = [];

for (const item of mapping) {
  const files = [item.file, ...(item.extra ?? [])].map((fileName) => ({
    path: `components/obsidian/${fileName}`,
    type: "registry:ui",
    content: fs.readFileSync(path.join(componentsDir, fileName), "utf8"),
  }));

  const payload = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `obsidian-${item.slug}`,
    type: "registry:ui",
    dependencies: ["clsx", "tailwind-merge", ...item.deps],
    files,
  };

  fs.writeFileSync(
    path.join(outDir, `${item.slug}.json`),
    JSON.stringify(payload, null, 2) + "\n"
  );

  for (const f of files) {
    if (!allFiles.some((existing) => existing.path === f.path)) {
      allFiles.push(f);
    }
  }
}

const bundle = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "obsidian-fui",
  type: "registry:ui",
  dependencies: ["clsx", "tailwind-merge", "lucide-react"],
  files: allFiles,
};

fs.writeFileSync(
  path.join(outDir, "obsidian-fui.json"),
  JSON.stringify(bundle, null, 2) + "\n"
);

console.log(`Generated ${mapping.length + 1} registry files in public/r/`);
