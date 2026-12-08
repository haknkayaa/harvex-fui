"use client";

import { OrbitalObservatory, SensorFusionStation } from "./showcase-next";
import { ProductDashboard } from "./product-dashboard";
import { ScientificAnalysis } from "./showcase-scientific";
import { NetworkOperations } from "./showcase-network";
import { EmbeddedDiagnostics } from "./showcase-embedded";
import { EngineeringConsole } from "./showcase-engineering";
import { SpatialExploration } from "./showcase-spatial";

export function OpsCenterDashboard() { return <ProductDashboard kind="ops" />; }
export function ThreatIntelDashboard() { return <ProductDashboard kind="security" />; }
export function FleetTelemetryDashboard() { return <ProductDashboard kind="fleet" />; }

export function DashboardBySlug({ slug }: { slug: string }) {
  switch (slug) {
    case "orbital-observatory": return <OrbitalObservatory />;
    case "sensor-fusion": return <SensorFusionStation />;
    case "ops-center": return <OpsCenterDashboard />;
    case "threat-intel": return <ThreatIntelDashboard />;
    case "fleet-telemetry": return <FleetTelemetryDashboard />;
    case "scientific-analysis": return <ScientificAnalysis />;
    case "network-operations": return <NetworkOperations />;
    case "embedded-diagnostics": return <EmbeddedDiagnostics />;
    case "engineering-console": return <EngineeringConsole />;
    case "spatial-exploration": return <SpatialExploration />;
    default: return null;
  }
}
