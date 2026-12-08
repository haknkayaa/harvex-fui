export interface DashboardExample {
  slug: string;
  code: string;
  title: { tr: string; en: string };
  summary: { tr: string; en: string };
  /** Kit components the dashboard is composed from. */
  uses: string[];
}

export const dashboardExamples: DashboardExample[] = [
  { slug: "orbital-observatory", code: "SHW-06", title: { tr: "Yörüngesel Haberleşme", en: "Orbital Link Observatory" }, summary: { tr: "Gerçek koordinatlarla uydu haberleşme ağı, istasyon seçimi ve canlı örnek spektrum.", en: "Geographic communications links, station selection and a live simulated spectrum." }, uses: ["GeographicGlobe", "DiagnosticRings", "CircularSpectrum", "SpectrumAnalyzer", "AntennaIcon"] },
  { slug: "sensor-fusion", code: "SHW-07", title: { tr: "Sensör Füzyon İstasyonu", en: "Sensor Fusion Station" }, summary: { tr: "Katmanlı HUD, nokta bulutu dönüşümleri, sinyal kazancı ve canlı dalga formları.", en: "Layered HUD, morphing particle clouds, signal gain and live waveform controls." }, uses: ["ParticleMorph", "Graphic", "ScanSweep", "Oscilloscope", "SpectrumAnalyzer", "RadarIcon"] },
  {
    slug: "ops-center",
    code: "DSH-01",
    title: { tr: "Çalışma Alanı", en: "Workspace Overview" },
    summary: {
      tr: "Proje tablosu, arama, durum filtreleri ve yeni proje akışıyla bir ürün çalışma alanı.",
      en: "A product workspace with project tables, search, status filters and project creation.",
    },
    uses: ["TacticalButton", "TacticalInput", "TacticalTabs", "TacticalCard", "TacticalBadge", "TacticalLineChart", "TacticalToast"],
  },
  {
    slug: "threat-intel",
    code: "DSH-02",
    title: { tr: "Erişim ve Güvenlik", en: "Access & Security" },
    summary: {
      tr: "Üye davetleri, erişim durumları ve oturum etkinliğiyle ekip güvenliği.",
      en: "Team security with member invitations, access states and session activity.",
    },
    uses: ["TacticalButton", "TacticalInput", "TacticalTabs", "TacticalCard", "TacticalBadge", "TacticalLineChart", "TacticalToast"],
  },
  {
    slug: "fleet-telemetry",
    code: "DSH-03",
    title: { tr: "Bulut Kaynakları", en: "Cloud Resources" },
    summary: {
      tr: "Servis durumları, kaynak kullanımı, arama ve dağıtım kayıtlarıyla bulut yönetimi.",
      en: "Cloud management with service status, resource usage, search and deployment records.",
    },
    uses: ["TacticalButton", "TacticalInput", "TacticalTabs", "TacticalCard", "TacticalBadge", "TacticalLineChart", "TacticalToast"],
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
