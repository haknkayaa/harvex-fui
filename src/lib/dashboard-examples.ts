export interface DashboardExample {
  slug: string;
  code: string;
  title: { tr: string; en: string };
  summary: { tr: string; en: string };
  /** Kit components the dashboard is composed from. */
  uses: string[];
}

export const dashboardExamples: DashboardExample[] = [
  {
    slug: "ops-center",
    code: "DSH-01",
    title: { tr: "Operasyon Merkezi", en: "Operations Center" },
    summary: {
      tr: "KPI kutuları, canlı ağ trafiği, sektör yükü ve tanılama akışıyla genel komuta paneli.",
      en: "Command overview with KPI tiles, live network throughput, sector load, and diagnostic stream.",
    },
    uses: ["TacticalSparkline", "TacticalLineChart", "TacticalBarChart", "TelemetryMeter", "SystemLog", "TacticalTabs"],
  },
  {
    slug: "threat-intel",
    code: "DSH-02",
    title: { tr: "Tehdit İstihbaratı", en: "Threat Intelligence" },
    summary: {
      tr: "Saatlik saldırı yoğunluğu, vektör profili, alt sistem maruziyeti ve olay zaman çizelgesi.",
      en: "Hourly intrusion density, attack-vector profile, subsystem exposure, and incident timeline.",
    },
    uses: ["TacticalHeatmap", "TacticalRadarChart", "TacticalBarChart", "TacticalLineChart", "TacticalBadge", "RadialReticle"],
  },
  {
    slug: "fleet-telemetry",
    code: "DSH-03",
    title: { tr: "Filo Telemetrisi", en: "Fleet Telemetry" },
    summary: {
      tr: "Seçilebilir birim profili, yörünge konumları, güç dağılımı ve sensör kanalları.",
      en: "Selectable unit profiles, orbital positions, power distribution, and sensor channels.",
    },
    uses: ["TacticalRadarChart", "TacticalGlobe", "TacticalBarChart", "TacticalLineChart", "TelemetryMeter", "TacticalSelect"],
  },
];

export function getDashboardBySlug(slug: string) {
  return dashboardExamples.find((d) => d.slug === slug);
}
