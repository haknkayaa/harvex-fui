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
  {
    slug: "scientific-analysis",
    code: "SHW-01",
    title: {
      tr: "Bilimsel Analiz",
      en: "Scientific Analysis"
    },
    summary: {
      tr: "Sinyal, spektrum ve spektrogram verilerini ortak analiz ekranında inceleyin.",
      en: "Inspect signals, spectra and spectrogram data in a shared analysis view."
    },
    uses: ["Spectrogram", "ContourPlot", "ScatterPlot", "CorrelationMatrix"],
  },
  {
    slug: "network-operations",
    code: "SHW-02",
    title: {
      tr: "Ağ Operasyonları",
      en: "Network Operations"
    },
    summary: {
      tr: "Coğrafi ağ bağlantıları, trafik ve düğüm durumlarını izleyin.",
      en: "Monitor geographic network links, traffic and node status."
    },
    uses: ["FlatWorldMap", "DotMatrixGlobe", "GeographicConnection", "MultiLayerTimeline"],
  },
  {
    slug: "embedded-diagnostics",
    code: "SHW-03",
    title: {
      tr: "Gömülü Sistem Tanılama",
      en: "Embedded Diagnostics"
    },
    summary: {
      tr: "Veri yolu yakalamaları, mantık sinyalleri ve donanım telemetrisini inceleyin.",
      en: "Inspect bus captures, logic signals and hardware telemetry."
    },
    uses: ["MultiChannelWaveform", "Oscilloscope", "SystemHealth", "MultiLayerTimeline"],
  },
  {
    slug: "engineering-console",
    code: "SHW-05",
    title: { tr: "Mühendislik Enstrüman Konsolu", en: "Engineering Instrumentation Console" },
    summary: {
      tr: "Teknik resim paftası kurgusu: bölge referanslı kenarlık, datumlara yerleştirilmiş enstrümanlar, ölçü hatları ve antet.",
      en: "Composed as an engineering drawing sheet: zone-referenced border, instruments on datums, dimension rails and a title block.",
    },
    uses: ["RotationalPosition", "CalibrationInstrument", "ComparativeGauge", "DiagnosticRings", "PrecisionAngularScale", "MeasurementLine"],
  },
  {
    slug: "spatial-exploration",
    code: "SHW-04",
    title: { tr: "Mekânsal Veri Keşfi", en: "Spatial Data Exploration" },
    summary: {
      tr: "Tek bir 3B arazi görüş alanı: LiDAR nokta bulutu, kontur, kesit düzlemi ve GPR hacmi; tek bir kesit konumu profil, harita ve hacmi birlikte sürer.",
      en: "One full-bleed 3D survey viewport: LiDAR cloud, contours, section plane and GPR volume, with one slice position driving profile, minimap and volume together.",
    },
    uses: ["SpatialView", "TerrainMesh", "PointCloud", "ContourSurface", "VolumetricSlice", "DepthScan"],
  },
];

export function getDashboardBySlug(slug: string) {
  return dashboardExamples.find((d) => d.slug === slug);
}
