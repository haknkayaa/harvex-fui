import * as React from "react";
import { DotMatrixGlobe, GeographicGlobe, WireframeGlobe } from "@/components/harvex/geo/globes";
import { FlatWorldMap, LandLayer, LatitudeLongitudeGrid, OrthographicMap } from "@/components/harvex/geo/geo-map";
import { ElevationContour } from "@/components/harvex/geo/elevation-contour";
import type { AtlasEntry } from "../types";

export const geoEntries: AtlasEntry[] = [
  ...([
    ["wireframe-globe", "WireframeGlobe", WireframeGlobe],
    ["dot-matrix-globe", "DotMatrixGlobe", DotMatrixGlobe],
    ["geographic-globe", "GeographicGlobe", GeographicGlobe],
  ] as const).map(([slug, name, Component]): AtlasEntry => ({
    slug, name, category: "geo", registry: "graphics-geo-globes", size: 400,
    summary: { tr: "Gerçek kıyı verileriyle ortografik küre.", en: "Orthographic globe with real coastline data." },
    params: [
      { key: "lat", label: "Latitude", type: "number", min: -90, max: 90, default: 25 },
      { key: "lon", label: "Longitude", type: "number", min: -180, max: 180, default: 30 },
    ],
    render: (p, c) => <Component {...c} center={{ lat: Number(p.lat), lon: Number(p.lon) }} />,
    code: (p) => `import { ${name} } from "@/components/harvex/geo/globes";\n\nexport function Example() {\n  return <${name} size={400} center={{ lat: ${p.lat}, lon: ${p.lon} }} />;\n}`,
  })),
  {
    slug: "flat-world-map", name: "FlatWorldMap", category: "geo", registry: "graphics-geo-geo-map", size: 600, wide: true,
    summary: { tr: "Üç projeksiyonla dünya haritası.", en: "World map with three projections." },
    params: [{ key: "projection", label: "Projection", type: "select", options: ["equal-earth", "equirectangular", "mercator"], default: "equal-earth" }],
    render: (p, c) => <FlatWorldMap {...c} projection={p.projection as "equal-earth" | "equirectangular" | "mercator"}><LatitudeLongitudeGrid step={30} /><LandLayer variant="fill" /></FlatWorldMap>,
    code: (p) => `import { FlatWorldMap, LatitudeLongitudeGrid, LandLayer } from "@/components/harvex/geo/geo-map";\n\nexport function Example() {\n  return (\n    <FlatWorldMap size={600} projection="${p.projection}">\n      <LatitudeLongitudeGrid step={30} />\n      <LandLayer variant="fill" />\n    </FlatWorldMap>\n  );\n}`,
  },
  {
    slug: "elevation-contour", name: "ElevationContour", category: "geo", registry: "graphics-geo-elevation-contour", size: 400,
    summary: { tr: "Gerçek yükseklik verilerinden izohipsler.", en: "Contours derived from real elevation data." },
    render: (_p, c) => <OrthographicMap {...c} center={{ lat: 30, lon: 85 }}><LandLayer variant="outline" tone="ink-4" /><ElevationContour levels={[500, 1000, 2000, 3000, 4000, 5000]} /></OrthographicMap>,
    code: () => `import { OrthographicMap } from "@/components/harvex/geo/geo-map";\nimport { ElevationContour } from "@/components/harvex/geo/elevation-contour";\n\nexport function Example() {\n  return (\n    <OrthographicMap size={400} center={{ lat: 30, lon: 85 }}>\n      <ElevationContour levels={[500, 1000, 2000, 3000, 4000, 5000]} />\n    </OrthographicMap>\n  );\n}`,
  },
];
