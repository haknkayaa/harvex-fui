export type Locale = "tr" | "en";

export function isValidLocale(value: string): value is Locale {
  return value === "tr" || value === "en";
}

export const dictionary = {
  tr: {
    brandSub: "TAKTİK FUI SİSTEMİ",
    nav: {
      docs: "Dokümantasyon",
      components: "Bileşenler",
      tokens: "Tokenlar",
      llms: "llms.txt",
      searchPlaceholder: "Bileşen veya sayfa ara...",
      searchShortcut: "⌘K",
      noResults: "Eşleşen bileşen bulunamadı.",
    },
    sidebar: {
      gettingStarted: "Başlarken",
      introduction: "Giriş",
      installation: "Kurulum",
      designTokens: "Tasarım Tokenları",
      core: "Temel Kontroller",
      form: "Form ve Giriş",
      overlay: "Katman ve Akordeon",
      hud: "Taktik HUD ve Telemetri",
      charts: "Grafikler",
    },
    docs: {
      preview: "Önizleme",
      code: "Kod",
      copy: "Kopyala",
      copied: "Kopyalandı",
      installCli: "Shadcn CLI Kurulumu",
      usage: "Kullanım",
      variants: "Varyantlar ve Durumlar",
      apiRef: "Prop Referansı",
      propCol: "Prop",
      typeCol: "Tip",
      defaultCol: "Varsayılan",
      descCol: "Açıklama",
      onThisPage: "Bu Sayfada",
      previous: "Önceki",
      next: "Sonraki",
      overview: "Genel Bakış",
      allComponents: "Tüm Bileşenler",
      exploreDocs: "Dokümantasyona Git",
      viewComponents: "Bileşen Kataloğu",
    },
    hero: {
      badge: "SİSTEM REV 0.1 // SIFIR NEON FUI",
      title: "Sinematik Taktik Arayüz Bileşenleri",
      subtitle:
        "Mat obsidyen yüzeyler, milimetrik 1px teknik çizgiler ve soğuk çelik telemetri vurguları. Oyun UI klişelerinden ve neon parlamalardan uzak, React ve Tailwind CSS için kopyala-yapıştır taktik FUI kiti.",
      primaryCta: "Dokümantasyonu Aç",
      secondaryCta: "Bileşenleri İncele",
      livePreviewLabel: "CANLI TELEMETRİ KONSOLU // BATCOMPUTER MİMARİSİ",
    },
    intro: {
      eyebrow: "BAŞLARKEN // MİMARİ",
      title: "Obsidian FUI",
      lead: "Obsidian FUI; Batman filmlerindeki taktik analiz terminalleri ve endüstriyel vektör FUI sistemlerinden ilham alan, React 19 ve Tailwind CSS v4 tabanlı açık kaynaklı bileşen kütüphanesidir.",
      principlesTitle: "Tasarım İlkeleri",
      principles: [
        {
          code: "01",
          title: "Sıfır Neon, Tam Disiplin",
          desc: "Parlayan cyan/magenta gölgeler veya oyun arayüzü efektleri yoktur. Kontrast yalnızca mat obsidyen katmanlar, 1px kılcal çizgiler ve kemik beyazı tipografiyle kurulur.",
        },
        {
          code: "02",
          title: "Mimari Geometri",
          desc: "45° pahlı köşeler (chamfer), köşe hizalama kancaları, kalibreli cetvel çentikleri ve tabular monospace koordinat indeksleri her bileşende ortak dili korur.",
        },
        {
          code: "03",
          title: "Kopyala-Yapıştır Sahiplik",
          desc: "Ağır harici UI paketlerine bağımlılık yoktur. Her bileşen shadcn CLI veya tek dosya kopyalama ile doğrudan projenizin `components/obsidian/` dizinine eklenir.",
        },
        {
          code: "04",
          title: "Sessiz ve Mekanik Etkileşim",
          desc: "Abartılı yay animasyonları yerine keskin kilitlenme (lock-on), doğrusal mekanik ilerleme ve net durum geçişleri kullanılır.",
        },
      ],
      catalogTitle: "Eylem Odaklı Bileşen Kataloğu",
      catalogDesc:
        "Her çekirdek bileşen tek bir operasyonel fiil etrafında tasarlanır ve taktik HUD modülleriyle kusursuz bütünleşir.",
    },
    install: {
      eyebrow: "BAŞLARKEN // KURULUM",
      title: "Kurulum",
      lead: "Obsidian FUI bileşenlerini shadcn CLI ile tek komutta ekleyebilir veya kaynak dosyalarını doğrudan projenize kopyalayabilirsiniz.",
      reqTitle: "Gereksinimler",
      reqs: [
        "React 19 (Next.js 15+, Vite veya React Router)",
        "Tailwind CSS v4",
        "clsx, tailwind-merge ve lucide-react",
        "@/ import alias yapılandırması",
      ],
      cliTitle: "Shadcn Registry ile Kurulum",
      cliDesc: "Tüm paketi veya yalnızca ihtiyacınız olan bileşeni projenize ekleyin:",
      manualTitle: "Elle Kurulum",
      manualDesc:
        "1. Yardımcı bağımlılıkları kurun, 2. `src/app/globals.css` içindeki Obsidian tokenlarını ekleyin, 3. `src/components/obsidian/` klasöründen dilediğiniz bileşeni kopyalayın.",
      aiTitle: "AI Ajanlar İçin llms.txt",
      aiDesc:
        "Kodlama asistanlarının tüm bileşenleri ve prop yapılarını doğrudan okuyabilmesi için `/llms.txt` dosyasını bağlam olarak verebilirsiniz.",
    },
    tokens: {
      eyebrow: "BAŞLARKEN // SİSTEM",
      title: "Tasarım Tokenları",
      lead: "Batcomputer / Tactical Steel renk paleti, tipografi skalası ve 45° teknik geometri kuralları.",
      paletteTitle: "Mat Taktik Renk Paleti",
      typographyTitle: "Tipografi ve Hiyerarşi",
      geometryTitle: "Köşe Geometrisi ve Çerçeveler",
    },
  },
  en: {
    brandSub: "TACTICAL FUI SYSTEM",
    nav: {
      docs: "Documentation",
      components: "Components",
      tokens: "Tokens",
      llms: "llms.txt",
      searchPlaceholder: "Search components or pages...",
      searchShortcut: "⌘K",
      noResults: "No matching components found.",
    },
    sidebar: {
      gettingStarted: "Getting Started",
      introduction: "Introduction",
      installation: "Installation",
      designTokens: "Design Tokens",
      core: "Core Controls",
      form: "Form & Input",
      overlay: "Overlay & Disclosure",
      hud: "Tactical HUD & Telemetry",
      charts: "Charts",
    },
    docs: {
      preview: "Preview",
      code: "Code",
      copy: "Copy",
      copied: "Copied",
      installCli: "Shadcn CLI Install",
      usage: "Usage",
      variants: "Variants & States",
      apiRef: "Props Reference",
      propCol: "Prop",
      typeCol: "Type",
      defaultCol: "Default",
      descCol: "Description",
      onThisPage: "On This Page",
      previous: "Previous",
      next: "Next",
      overview: "Overview",
      allComponents: "All Components",
      exploreDocs: "Open Documentation",
      viewComponents: "Component Catalog",
    },
    hero: {
      badge: "SYSTEM REV 0.1 // ZERO-NEON FUI",
      title: "Cinematic Tactical Interface Controls",
      subtitle:
        "Matte obsidian surfaces, hairline 1px technical framing, and cold steel telemetry accents. Free of arcade game clichés and neon glow — a copy-paste tactical FUI kit for React and Tailwind CSS.",
      primaryCta: "Read Documentation",
      secondaryCta: "Browse Components",
      livePreviewLabel: "LIVE TELEMETRY CONSOLE // BATCOMPUTER ARCHITECTURE",
    },
    intro: {
      eyebrow: "GETTING STARTED // ARCHITECTURE",
      title: "Obsidian FUI",
      lead: "Obsidian FUI is an open-source React 19 and Tailwind CSS v4 component library inspired by Batman's tactical command interfaces and precision vector FUI drafting systems.",
      principlesTitle: "Design Principles",
      principles: [
        {
          code: "01",
          title: "Zero Neon, Pure Discipline",
          desc: "No glowing cyan or magenta drop-shadows and no game-HUD gimmicks. Hierarchy relies strictly on matte obsidian depth, 1px hairline strokes, and tungsten-white typography.",
        },
        {
          code: "02",
          title: "Architectural Geometry",
          desc: "45-degree chamfered cuts, corner registration brackets, calibrated tick rulers, and tabular monospace indices unify every control.",
        },
        {
          code: "03",
          title: "Copy-Paste Ownership",
          desc: "No opaque runtime package lock-in. Add components via the shadcn registry CLI or copy files directly into `components/obsidian/`.",
        },
        {
          code: "04",
          title: "Quiet Mechanical Precision",
          desc: "Instead of bouncy spring cartoons, interactions snap cleanly with subtle lock-on reticles, linear sweeps, and deliberate state transitions.",
        },
      ],
      catalogTitle: "Verb-Driven Component Catalog",
      catalogDesc:
        "Each core control centers on a single operational verb and composes seamlessly with tactical HUD instrumentation.",
    },
    install: {
      eyebrow: "GETTING STARTED // SETUP",
      title: "Installation",
      lead: "Install Obsidian FUI components with one shadcn CLI command or copy the source files directly into your workspace.",
      reqTitle: "Requirements",
      reqs: [
        "React 19 (Next.js 15+, Vite, or React Router)",
        "Tailwind CSS v4",
        "clsx, tailwind-merge, and lucide-react",
        "Configured @/ import alias",
      ],
      cliTitle: "Install via Shadcn Registry",
      cliDesc: "Install the entire Obsidian FUI set or add individual components on demand:",
      manualTitle: "Manual Setup",
      manualDesc:
        "1. Install helper dependencies, 2. Copy the Obsidian CSS tokens from `src/app/globals.css`, 3. Drop any component file from `src/components/obsidian/` into your project.",
      aiTitle: "AI-Ready llms.txt",
      aiDesc:
        "Point your coding assistant to `/llms.txt` for a concise machine-readable index of every component, prop, and installation snippet.",
    },
    tokens: {
      eyebrow: "GETTING STARTED // SYSTEM",
      title: "Design Tokens",
      lead: "Batcomputer / Tactical Steel color tokens, typography hierarchy, and 45-degree chamfer geometry rules.",
      paletteTitle: "Matte Tactical Color Palette",
      typographyTitle: "Typography & Scale",
      geometryTitle: "Corner Geometry & Structural Frames",
    },
  },
} as const;

export function getDict(locale: Locale) {
  return dictionary[locale];
}
