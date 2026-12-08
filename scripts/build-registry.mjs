import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const componentsDir = path.join(root, "src/components/obsidian");
const outDir = path.join(root, "public/r");

fs.mkdirSync(outDir, { recursive: true });

const mapping = [
  { slug: "theme-config", file: "theme-scope.tsx", deps: [] },
  { slug: "navigation", file: "tactical-navigation.tsx", deps: [] },
  { slug: "cinematic-background", file: "cinematic-background.tsx", deps: [] },
  { slug: "hero", file: "tactical-hero.tsx", deps: [] },
  { slug: "checkbox", file: "tactical-checkbox.tsx", deps: [] },
  { slug: "dropdown-menu", file: "tactical-dropdown-menu.tsx", deps: [] },
  { slug: "popover", file: "tactical-popover.tsx", deps: [] },
  { slug: "menu", file: "tactical-menu.tsx", deps: [] },
  { slug: "search", file: "tactical-search.tsx", deps: [] },
  { slug: "date-reel", file: "tactical-date-reel.tsx", deps: [] },
  { slug: "sweep", file: "tactical-sweep.tsx", deps: [] },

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
const srcRoot = path.join(root, "src");

for (const item of mapping) {
  const resolved = closure(path.join(componentsDir, item.file));
  for (const extra of item.extra ?? []) {
    const dependencies = closure(path.join(componentsDir, extra));
    resolved.files.push(...dependencies.files);
    resolved.npm.push(...dependencies.npm);
  }
  const files = [...new Set(resolved.files)].map((file) => ({
    path: path.relative(srcRoot, file).split(path.sep).join("/"),
    type: file.includes("/lib/") ? "registry:lib" : "registry:ui",
    content: fs.readFileSync(file, "utf8"),
  }));

  const payload = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `harvex-${item.slug}`,
    type: "registry:ui",
    dependencies: [...new Set(["clsx", "tailwind-merge", ...item.deps, ...resolved.npm])],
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

/* -------------------------------------------------------------------------- */
/*  Harvex graphics layer: one item per graphics file, with the transitive    */
/*  closure of its local imports, so every item installs standalone.          */
/* -------------------------------------------------------------------------- */

const harvexDir = path.join(srcRoot, "components/harvex");

function resolveLocal(fromFile, spec) {
  let base;
  if (spec.startsWith("@/")) base = path.join(srcRoot, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec);
  else return null;
  for (const ext of ["", ".tsx", ".ts", "/index.ts", "/index.tsx"]) {
    const f = base + ext;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

function closure(entry) {
  const seen = new Set();
  const npm = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const code = fs.readFileSync(file, "utf8");
    for (const m of code.matchAll(/(?:import|export)[^"']*?from\s+["']([^"']+)["']/g)) {
      const spec = m[1];
      const local = resolveLocal(file, spec);
      if (local) visit(local);
      else if (!spec.startsWith(".") && !spec.startsWith("@/") && !["react", "react-dom"].includes(spec)) {
        npm.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      }
    }
  };
  visit(entry);
  return { files: [...seen], npm: [...npm] };
}

const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
    : [];

const graphicsItems = [];
for (const file of walk(harvexDir)) {
  if (!/\.(tsx|ts)$/.test(file)) continue;
  const rel = path.relative(harvexDir, file);
  const name = path.basename(file).replace(/\.(tsx|ts)$/, "");
  if (name === "index" || name === "base" || name === "types" || rel.startsWith("geo/data/")) continue;
  if (rel.startsWith("core/") && name !== "motion") continue; // core/motion pulls in the whole core
  const family = rel.split(path.sep)[0];
  const slug = family === "core" ? "graphics-core" : `graphics-${family === name ? family : `${family}-${name}`}`;
  const { files, npm } = closure(file);
  const payload = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `harvex-${slug}`,
    type: "registry:ui",
    dependencies: [...new Set(["clsx", "tailwind-merge", ...npm])],
    files: files.map((f) => ({
      path: path.relative(srcRoot, f).split(path.sep).join("/"),
      type: f.includes("/lib/") ? "registry:lib" : "registry:ui",
      content: fs.readFileSync(f, "utf8"),
    })),
  };
  fs.writeFileSync(path.join(outDir, `${slug}.json`), JSON.stringify(payload, null, 2) + "\n");
  graphicsItems.push(slug);
  for (const f of payload.files) if (!allFiles.some((e) => e.path === f.path)) allFiles.push(f);
}
fs.writeFileSync(path.join(outDir, "graphics-index.json"), JSON.stringify(graphicsItems.sort(), null, 2) + "\n");

const bundle = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "harvex-fui",
  type: "registry:ui",
  dependencies: ["clsx", "tailwind-merge", "lucide-react"],
  files: allFiles,
};

fs.writeFileSync(
  path.join(outDir, "harvex-fui.json"),
  JSON.stringify(bundle, null, 2) + "\n"
);

console.log(`Generated ${mapping.length + 1} UI + ${graphicsItems.length} graphics registry files in public/r/`);
