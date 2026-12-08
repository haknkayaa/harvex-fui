"use client";

import * as React from "react";
import {
  DotMatrixGlobe,
  ElevationContour,
  FlatWorldMap,
  GeographicConnection,
  GeographicCoverage,
  GeographicGlobe,
  GeographicMarker,
  LandLayer,
  LatitudeLongitudeGrid,
  BorderLayer,
  OrthographicMap,
  SAMPLE_SITES,
  WireframeGlobe,
} from "@/components/harvex/geo";

const site = (id: string) => SAMPLE_SITES.find((s) => s.id === id)!;
const ROUTES = [
  { from: "ist", to: "lon" },
  { from: "ist", to: "sin", flow: true },
  { from: "lon", to: "nyc" },
  { from: "nyc", to: "sao" },
  { from: "sin", to: "syd" },
  { from: "ist", to: "nbo" },
  { from: "sin", to: "tyo" },
];

export default function GeoLab() {
  const [q, setQ] = React.useState("");
  React.useEffect(() => setQ(window.location.search), []);
  const mono = q.includes("mono");
  const animate = q.includes("anim");
  const common = { animate, monochrome: mono };
  return (
    <div className="obs-stage min-h-screen space-y-6 p-6">
      <div className="grid grid-cols-4 items-center gap-4">
        <WireframeGlobe {...common} size={320} center={{ lat: 25, lon: 30 }} spin={animate ? 6 : 0} />
        <DotMatrixGlobe {...common} size={320} center={{ lat: 15, lon: -60 }} />
        <GeographicGlobe {...common} size={320} center={{ lat: 35, lon: 40 }} markers={SAMPLE_SITES} routes={ROUTES} />
        <OrthographicMap {...common} size={320} center={{ lat: -60, lon: 150 }}>
          <LatitudeLongitudeGrid step={15} />
          <LandLayer variant="hatch" tone="ink-2" />
          <GeographicCoverage lat={site("syd").lat} lon={site("syd").lon} radiusKm={2500} rings={2} label="COVERAGE 2500 KM" />
          <GeographicMarker {...site("syd")} pulse />
        </OrthographicMap>
        <OrthographicMap {...common} size={320} center={{ lat: 0, lon: -150 }}>
          <LatitudeLongitudeGrid step={20} />
          <LandLayer variant="fill" fill="ink-4" tone="ink-2" />
          <GeographicMarker {...site("tyo")} />
        </OrthographicMap>
        <OrthographicMap {...common} size={320} center={{ lat: 30, lon: 85 }}>
          <LandLayer variant="outline" tone="ink-4" />
          <ElevationContour levels={[500, 1000, 2000, 3000, 4000, 5000]} />
        </OrthographicMap>
        <OrthographicMap {...common} size={320} center={{ lat: 89, lon: 0 }}>
          <LatitudeLongitudeGrid step={10} />
          <LandLayer variant="fill" tone="ink-2" />
        </OrthographicMap>
        <OrthographicMap {...common} size={320} center={{ lat: 45, lon: 10 }} roll={20}>
          <LatitudeLongitudeGrid step={10} />
          <LandLayer variant="outline" />
          <BorderLayer />
          <GeographicConnection from={site("ist")} to={site("nyc")} lift={0.25} flow />
          <GeographicMarker {...site("ist")} />
          <GeographicMarker {...site("nyc")} labelSide="left" />
        </OrthographicMap>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <FlatWorldMap {...common} size={660} projection="equal-earth">
          <LatitudeLongitudeGrid step={30} labels />
          <LandLayer variant="fill" tone="ink-3" fill="ink-5" />
          <BorderLayer />
          {ROUTES.map((r, i) => <GeographicConnection key={i} from={site(r.from)} to={site(r.to)} flow={r.flow} lift={0.15} />)}
          <GeographicConnection from={site("tyo")} to={site("nyc")} lift={0.08} tone="ink-2" dash="2 2" />
          {SAMPLE_SITES.map((s) => <GeographicMarker key={s.id} {...s} />)}
          <GeographicCoverage {...site("nbo")} radiusKm={1800} rings={1} />
          <GeographicCoverage lat={-75} lon={0} radiusKm={1500} variant="outline" tone="ink-2" />
        </FlatWorldMap>
        <FlatWorldMap {...common} size={660} projection="equirectangular">
          <LatitudeLongitudeGrid step={30} labels />
          <LandLayer variant="outline" tone="ink-4" />
          <ElevationContour levels={[500, 1000, 2000, 3000, 4000, 5000, -2000, -4000]} bathymetry />
        </FlatWorldMap>
        <FlatWorldMap {...common} size={660} projection="mercator">
          <LatitudeLongitudeGrid step={20} />
          <LandLayer variant="dots" density={1.6} dotSize={0.9} tone="ink-2" />
          <GeographicCoverage {...site("lon")} radiusKm={3000} variant="outline" rings={2} />
        </FlatWorldMap>
        <FlatWorldMap {...common} size={660} projection="equal-earth">
          <LandLayer variant="dots" density={2.2} dotSize={1} tone="ink-3" />
          {SAMPLE_SITES.map((s) => <GeographicMarker key={s.id} {...s} symbol="state.nominal" label={undefined} />)}
        </FlatWorldMap>
      </div>
    </div>
  );
}
