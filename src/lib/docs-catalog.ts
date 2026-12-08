import { cinematicComponents } from "./cinematic-components";
import { referenceComponentCatalog } from "./reference-components";
export type ComponentCategory = "core" | "form" | "overlay" | "hud" | "charts";

export interface PropDoc {
  name: string;
  type: string;
  defaultValue: string;
  description: {
    tr: string;
    en: string;
  };
}

export interface ComponentDocItem {
  slug: string;
  name: string;
  category: ComponentCategory;
  code: string;
  verb: { tr: string; en: string };
  summary: { tr: string; en: string };
  description: { tr: string; en: string };
  usageCode: string;
  props: PropDoc[];
}

export const componentCatalog: ComponentDocItem[] = [
  ...cinematicComponents,
  ...referenceComponentCatalog,
  // CORE CONTROLS
  {
    slug: "button",
    name: "TacticalButton",
    category: "core",
    code: "CMD-01",
    verb: { tr: "Bas", en: "Press" },
    summary: {
      tr: "Köşe kilitlenmeli ve 45° pah opsiyonlu temel komut butonu.",
      en: "Primary command button with corner reticle lock-on and optional 45° chamfer.",
    },
    description: {
      tr: "Mat yüzeyli, sıfır neon parlamalı komut butonu. Üzerine gelindiğinde köşe hedef kancaları sessizce kilitlenir; isteğe bağlı indeks kodu ve 45° kesik köşe geometrisi sunar.",
      en: "Matte-surface command control with zero neon glow. Corner registration brackets lock in cleanly on hover, with optional tactical index codes and 45-degree chamfered geometry.",
    },
    usageCode: `import { TacticalButton } from "@/components/obsidian";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <TacticalButton variant="primary" code="01">
        DEPLOY SECTOR
      </TacticalButton>
      <TacticalButton variant="tactical" code="02">
        SCAN PERIMETER
      </TacticalButton>
      <TacticalButton variant="tactical" chamfer>
        CHAMFER MODE
      </TacticalButton>
      <TacticalButton variant="danger" code="99">
        PURGE CACHE
      </TacticalButton>
    </div>
  );
}`,
    props: [
      {"name": "loading", "type": "boolean", "defaultValue": "false", "description": {"tr": "Tekrar tıklamayı engeller ve yüklenme göstergesini açar.", "en": "Disables repeat actions and shows a busy indicator."}},
      {"name": "loadingLabel", "type": "string", "defaultValue": "\"WORKING\"", "description": {"tr": "Yüklenirken gösterilen metin.", "en": "Label displayed while busy."}},
      {"name": "motion", "type": "\"press\" | \"sweep\" | \"lift\"", "defaultValue": "\"press\"", "description": {"tr": "Basış, ışık geçişi veya yükselme hareketi.", "en": "Press, sweep or lift feedback; respects reduced motion."}},

      {
        name: "variant",
        type: '"primary" | "tactical" | "outline" | "ghost" | "danger" | "soft"',
        defaultValue: '"tactical"',
        description: {
          tr: "Butonun görsel hiyerarşi ve yüzey tonu.",
          en: "Visual hierarchy and matte surface variant.",
        },
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "icon"',
        defaultValue: '"md"',
        description: {
          tr: "Buton yüksekliği ve yatay iç boşluğu.",
          en: "Control height and horizontal padding.",
        },
      },
      {
        name: "code",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Sol kanalda gösterilen 2-3 karakterli teknik indeks kodu.",
          en: "Optional 2-3 character tactical index code in the left channel.",
        },
      },
      {
        name: "chamfer",
        type: "boolean",
        defaultValue: "false",
        description: {
          tr: "45° teknik köşe kesimini (clip-path) etkinleştirir.",
          en: "Enables 45-degree chamfered corner geometry.",
        },
      },
    ],
  },
  {
    slug: "action-button",
    name: "TacticalActionButton",
    category: "core",
    code: "CMD-02",
    verb: { tr: "Yürüt", en: "Execute" },
    summary: {
      tr: "Asenkron komut yürütme sırasında mekanik olarak kilitlenen eylem butonu.",
      en: "Async execution button whose detached module couples into the chassis during processing.",
    },
    description: {
      tr: "Bağımsız yan aksiyon modülü tetiklendiğinde ana gövdeye kenetlenir ve doğrusal çelik ilerleme çizgisiyle (IDLE → EXECUTING → CONFIRMED) süreci raporlar.",
      en: "A split action control whose side trigger module locks mechanically onto the chassis while executing async directives with a hairline progress readout.",
    },
    usageCode: `import { TacticalActionButton } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalActionButton
      code="UPL"
      label="SYNC SATELLITE"
      executingLabel="TRANSMITTING"
      confirmedLabel="UPLINK VERIFIED"
      durationMs={1500}
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"module\" | \"joined\" | \"compact\"", "defaultValue": "\"module\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "label",
        type: "string",
        defaultValue: "required",
        description: {
          tr: "Bekleme durumundaki ana komut etiketi.",
          en: "Idle state command label.",
        },
      },
      {
        name: "executingLabel",
        type: "string",
        defaultValue: '"EXECUTING..."',
        description: {
          tr: "İşlem sürerken gösterilen durum metni.",
          en: "Label displayed while the async task runs.",
        },
      },
      {
        name: "confirmedLabel",
        type: "string",
        defaultValue: '"CONFIRMED"',
        description: {
          tr: "İşlem başarıyla tamamlandığında gösterilen onay metni.",
          en: "Confirmation text displayed upon completion.",
        },
      },
      {
        name: "durationMs",
        type: "number",
        defaultValue: "1400",
        description: {
          tr: "Minimum yürütme ilerleme süresi (ms).",
          en: "Minimum linear sweep duration in milliseconds.",
        },
      },
      {
        name: "onExecute",
        type: "() => Promise<void> | void",
        defaultValue: "undefined",
        description: {
          tr: "Tetiklendiğinde çalışan asenkron geri çağırım fonksiyonu.",
          en: "Async callback triggered when executed.",
        },
      },
    ],
  },
  {
    slug: "tabs",
    name: "TacticalTabs",
    category: "core",
    code: "CMD-03",
    verb: { tr: "Geçiş", en: "Switch" },
    summary: {
      tr: "Çelik üst kılavuz çizgili segmentli veya raylı sekme kontrolü.",
      en: "Segmented or rail tab switcher with precision steel hairline indicator.",
    },
    description: {
      tr: "Görünümler arası hızlı ve net geçiş sağlayan sekme bileşeni. Numaralı indeksler, segmentli mod ve alt-ray modu ile teknik panellere doğrudan uyum sağlar.",
      en: "Crisp view switcher offering both segmented chassis and horizontal rail variants, complete with tabular index numbers and accessible tab roles.",
    },
    usageCode: `import { TacticalTabs } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalTabs
      items={[
        { id: "sonar", code: "01", label: "SONAR", content: "Acoustic array active." },
        { id: "optic", code: "02", label: "OPTICAL", content: "Thermal overlay nominal." },
        { id: "rf", code: "03", label: "RF SCAN", content: "Encrypted bands clear." },
      ]}
    />
  );
}`,
    props: [
      {
        name: "items",
        type: "TacticalTabItem[]",
        defaultValue: "required",
        description: {
          tr: "Her biri id, label, isteğe bağlı code ve content içeren sekme dizisi.",
          en: "Array of tab definitions containing id, label, optional code, and content.",
        },
      },
      {
        name: "variant",
        type: '"segmented" | "rail" | "pill"',
        defaultValue: '"segmented"',
        description: {
          tr: "Segmentli kutu veya yatay ray görünüm modu.",
          en: "Segmented frame or horizontal underline rail style.",
        },
      },
      {
        name: "value / defaultValue",
        type: "string",
        defaultValue: "items[0].id",
        description: {
          tr: "Kontrollü veya kontrolsüz aktif sekme kimliği.",
          en: "Controlled or uncontrolled active tab identifier.",
        },
      },
    ],
  },
  {
    slug: "badge",
    name: "TacticalBadge",
    category: "core",
    code: "CMD-04",
    verb: { tr: "Sinyal", en: "Signal" },
    summary: {
      tr: "Telemetri durum göstergesi ve sınıflandırma mikro rozeti.",
      en: "Telemetry status signal and classification micro-badge.",
    },
    description: {
      tr: "Sistem durumlarını yüksek gürültü yaratmadan iletmek için tasarlanmış monospaced durum etiketleri. Soğuk çelik, nominal adaçayı, mat kehribar ve kızıl durum tonlarını destekler.",
      en: "Monospaced classification tags built to communicate status with quiet precision across steel, nominal, matte amber, and crimson levels.",
    },
    usageCode: `import { TacticalBadge } from "@/components/obsidian";

export function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <TacticalBadge variant="steel" pulse>SYS.ONLINE</TacticalBadge>
      <TacticalBadge variant="nominal" brackets>VERIFIED</TacticalBadge>
      <TacticalBadge variant="amber" pulse>STANDBY</TacticalBadge>
      <TacticalBadge variant="crimson">OVERRIDE</TacticalBadge>
    </div>
  );
}`,
    props: [
      {
        name: "variant",
        type: '"default" | "steel" | "nominal" | "amber" | "crimson" | "outline"',
        defaultValue: '"default"',
        description: {
          tr: "Rozetin anlamsal telemetri tonu.",
          en: "Semantic matte telemetry palette.",
        },
      },
      {
        name: "pulse",
        type: "boolean",
        defaultValue: "false",
        description: {
          tr: "Yavaş nabız atan mat durum noktasını gösterir.",
          en: "Displays a calm, non-glowing pulsing status square.",
        },
      },
      {
        name: "brackets",
        type: "boolean",
        defaultValue: "false",
        description: {
          tr: "Etiketi köşeli ayraçlar [ ] içine alır.",
          en: "Frames the label inside subtle square brackets.",
        },
      },
    ],
  },
  {
    slug: "slide-to-confirm",
    name: "SlideToAuthorize",
    category: "core",
    code: "CMD-05",
    verb: { tr: "Onayla", en: "Authorize" },
    summary: {
      tr: "Kritik protokoller için kalibreli kaydırarak yetkilendirme mekanizması.",
      en: "Calibrated drag-to-authorize security track for deliberate critical actions.",
    },
    description: {
      tr: "Yanlışlıkla tetiklenmemesi gereken yüksek yetkili işlemler için tasarlandı. Kullanıcı sürgüyü cetvel çentikleri boyunca sonuna kadar çekmezse mekanizma otomatik olarak başa döner.",
      en: "Designed for high-consequence directives. Drag the mechanical handle across the calibrated tick ruler to lock authorization; releasing early returns smoothly to zero.",
    },
    usageCode: `import { SlideToAuthorize } from "@/components/obsidian";

export function Example() {
  return (
    <SlideToAuthorize
      code="AUTH-09"
      label="SLIDE TO ENGAGE PROTOCOL"
      authorizedLabel="PROTOCOL AUTHORIZED"
      onAuthorize={() => console.log("Authorized")}
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"rail\" | \"rounded\" | \"boxed\"", "defaultValue": "\"rail\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "label",
        type: "string",
        defaultValue: '"SLIDE TO AUTHORIZE OVERRIDE"',
        description: {
          tr: "Ray üzerinde gösterilen yönlendirme metni.",
          en: "Directive text shown along the track.",
        },
      },
      {
        name: "authorizedLabel",
        type: "string",
        defaultValue: '"AUTHORIZATION CONFIRMED"',
        description: {
          tr: "Yetkilendirme kilitlendiğinde gösterilen metin.",
          en: "Text displayed once authorization locks.",
        },
      },
      {
        name: "code",
        type: "string",
        defaultValue: '"AUTH-09"',
        description: {
          tr: "Üst sol teknik protokol kodu.",
          en: "Top-left protocol classification code.",
        },
      },
      {
        name: "onAuthorize",
        type: "() => void",
        defaultValue: "undefined",
        description: {
          tr: "Kaydırma eşiği (%88+) geçildiğinde tetiklenir.",
          en: "Callback fired when drag crosses the lock threshold.",
        },
      },
    ],
  },
  {
    slug: "card",
    name: "TacticalCard",
    category: "core",
    code: "CMD-06",
    verb: { tr: "Kapsa", en: "Contain" },
    summary: {
      tr: "Sınıflandırma üst şeritli ve köşe kancalı yapısal dosya paneli.",
      en: "Architectural dossier container with classification strip and corner brackets.",
    },
    description: {
      tr: "Veri bloklarını ve kontrol kümelerini düzenli bir teknik çerçevede toplar. İsteğe bağlı 28px teknik çizim ızgarası, köşe hizalama kancaları veya 45° pahlı çerçeve desteği içerir.",
      en: "Frames telemetry modules and control groups inside an obsidian chassis with optional classification bar, corner L-brackets, 45° chamfers, and drafting grid backdrop.",
    },
    usageCode: `import { TacticalCard } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalCard classification="DOSSIER // SECTOR 04" code="01/04" grid>
      <h4 className="font-mono text-xs uppercase tracking-[0.14em]">
        PERIMETER STATUS
      </h4>
      <p className="mt-2 text-sm text-[#8E98A6]">
        All optical nodes reporting nominal latency across Sector 04.
      </p>
    </TacticalCard>
  );
}`,
    props: [
      {"name": "variant", "type": "\"default\" | \"elevated\" | \"outline\" | \"interactive\"", "defaultValue": "\"default\"", "description": {"tr": "Kart yüzeyi ve etkileşim biçimi.", "en": "Card surface and interaction treatment."}},

      {
        name: "classification",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Üst şeritte yer alan teknik sınıflandırma başlığı.",
          en: "Header strip classification label.",
        },
      },
      {
        name: "code",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Üst sağ indeks numarası.",
          en: "Top-right coordinate or index tag.",
        },
      },
      {
        name: "brackets",
        type: "boolean",
        defaultValue: "true",
        description: {
          tr: "Dört köşede hizalama kancalarını gösterir.",
          en: "Renders 4-corner L-bracket registration marks.",
        },
      },
      {
        name: "chamfer",
        type: "boolean",
        defaultValue: "false",
        description: {
          tr: "45° pahlı köşe kesimini uygular.",
          en: "Applies 45-degree chamfered corners.",
        },
      },
      {
        name: "grid",
        type: "boolean",
        defaultValue: "false",
        description: {
          tr: "Arka plana ince teknik çizim ızgarası ekler.",
          en: "Adds a subtle 28px drafting grid background.",
        },
      },
    ],
  },
  {
    slug: "button-group",
    name: "TacticalButtonGroup",
    category: "core",
    code: "CMD-07",
    verb: { tr: "Grupla", en: "Group" },
    summary: {
      tr: "İlişkili eylemleri 1px kılcal ayırıcılarla birleştiren komut çubuğu.",
      en: "Unified command toolbar joining related actions with 1px hairline dividers.",
    },
    description: {
      tr: "Harita modları, sensör filtreleri veya görünüm anahtarları gibi birbiriyle ilişkili seçenekleri tek bir keskin çerçeve içinde birleştirir.",
      en: "Combines related commands or sensor mode switches inside one crisp horizontal chassis separated by hairline rules.",
    },
    usageCode: `import { TacticalButtonGroup } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalButtonGroup
      items={[
        { id: "map", label: "VECTOR", code: "F1" },
        { id: "sat", label: "ORBITAL", code: "F2" },
        { id: "sonar", label: "SONAR", code: "F3" },
      ]}
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"segmented\" | \"toolbar\" | \"pills\"", "defaultValue": "\"segmented\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "items",
        type: "TacticalButtonGroupItem[]",
        defaultValue: "required",
        description: {
          tr: "Grup içi buton öğeleri (id, label, icon, code).",
          en: "Toolbar items with id, label, optional icon, and code.",
        },
      },
      {
        name: "value / defaultValue",
        type: "string",
        defaultValue: "items[0].id",
        description: {
          tr: "Seçili komut kimliği.",
          en: "Active item id.",
        },
      },
      {
        name: "onValueChange",
        type: "(id: string) => void",
        defaultValue: "undefined",
        description: {
          tr: "Aktif seçim değiştiğinde çağrılır.",
          en: "Triggered when the active selection changes.",
        },
      },
    ],
  },

  // FORM & INPUT
  {
    slug: "input",
    name: "TacticalInput",
    category: "form",
    code: "FRM-01",
    verb: { tr: "Giriş", en: "Input" },
    summary: {
      tr: "Ön ek kanallı ve odak kilitlenmeli monospace komut girişi.",
      en: "Monospace command input with prefix channel and focus corner lock-on.",
    },
    description: {
      tr: "Koordinat, frekans veya sorgu girişleri için yüksek okunabilirlikli form alanı. Odaklandığında köşe hedef kancaları sessizce belirir.",
      en: "Precision monospace text input built for coordinates, identifiers, and tactical queries, with subtle corner brackets that activate on focus.",
    },
    usageCode: `import { TacticalInput } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalInput
      label="TARGET DESIGNATION"
      code="REQ-01"
      prefixTag="ID://"
      placeholder="WAYNE-SAT-04"
      hint="Alphanumeric callsign format"
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"outline\" | \"filled\" | \"underline\"", "defaultValue": "\"outline\"", "description": {"tr": "Çerçeveli, dolgulu veya alt çizgili giriş.", "en": "Outlined, filled or underlined field."}},

      {
        name: "label",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Giriş alanının üst mikro etiketi.",
          en: "Uppercase monospace field label.",
        },
      },
      {
        name: "prefixTag",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Sol kanalda sabit teknik ön ek etiketi.",
          en: "Fixed technical prefix displayed in the left channel.",
        },
      },
      {
        name: "code",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Üst sağ alan referans kodu.",
          en: "Top-right reference code.",
        },
      },
      {
        name: "error / hint",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Alt yardımcı not veya mat kızıl hata mesajı.",
          en: "Helper note or matte crimson validation message.",
        },
      },
    ],
  },
  {
    slug: "switch",
    name: "TacticalSwitch",
    category: "form",
    code: "FRM-02",
    verb: { tr: "Anahtar", en: "Toggle" },
    summary: {
      tr: "Mekanik kademeli (ENGAGED / STANDBY) donanım anahtarı.",
      en: "Mechanical hardware-style toggle switch with engaged/standby readout.",
    },
    description: {
      tr: "Yuvarlak tüketici pill anahtarları yerine fiziksel kokpit anahtarlarını andıran keskin köşeli, merkez kademe çizgili kontrol.",
      en: "Replaces bubbly rounded toggles with a sharp architectural detent switch and explicit status text.",
    },
    usageCode: `import { TacticalSwitch } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalSwitch
      defaultChecked
      label="STEALTH TRANSPONDER"
      description="Suppress outbound telemetry beacons"
      onLabel="ENGAGED"
      offLabel="STANDBY"
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"square\" | \"pill\" | \"compact\"", "defaultValue": "\"square\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "checked / defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: {
          tr: "Anahtarın açık/kapalı durumu.",
          en: "Controlled or uncontrolled switch state.",
        },
      },
      {
        name: "onLabel / offLabel",
        type: "string",
        defaultValue: '"ENGAGED" / "STANDBY"',
        description: {
          tr: "Durum göstergesi metinleri.",
          en: "Status indicator text for on/off states.",
        },
      },
      {
        name: "label / description",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Anahtar başlığı ve açıklaması.",
          en: "Primary label and supporting description.",
        },
      },
    ],
  },
  {
    slug: "slider",
    name: "TacticalSlider",
    category: "form",
    code: "FRM-03",
    verb: { tr: "Kalibre", en: "Calibrate" },
    summary: {
      tr: "Alt cetvel çentikli ve anlık sayısal okumalı kalibrasyon sürgüsü.",
      en: "Calibrated range slider with tick ruler scale and tabular live readout.",
    },
    description: {
      tr: "Hassas sinyal kazancı, radar menzili veya eşik değerleri için mekanik tutamaçlı ve cetvel göstergeli sürgü bileşeni.",
      en: "Precision range control with a vertical mechanical thumb, live tabular value badge, and calibrated bottom tick scale.",
    },
    usageCode: `import { TacticalSlider } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalSlider
      label="ACOUSTIC GAIN"
      defaultValue={72}
      min={0}
      max={100}
      unit=" dB"
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"ruler\" | \"minimal\" | \"stepped\"", "defaultValue": "\"ruler\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "value / defaultValue",
        type: "number",
        defaultValue: "64",
        description: {
          tr: "Sürgünün mevcut sayısal değeri.",
          en: "Current numeric value.",
        },
      },
      {
        name: "min / max / step",
        type: "number",
        defaultValue: "0 / 100 / 1",
        description: {
          tr: "Ölçek sınırları ve artış adımı.",
          en: "Range boundaries and increment step.",
        },
      },
      {
        name: "unit",
        type: "string",
        defaultValue: '"%"',
        description: {
          tr: "Okuma kutusunda gösterilen ölçü birimi.",
          en: "Measurement unit suffix.",
        },
      },
    ],
  },
  {
    slug: "select",
    name: "TacticalSelect",
    category: "form",
    code: "FRM-04",
    verb: { tr: "Seç", en: "Select" },
    summary: {
      tr: "İndeks kodlu ve klavye/ESC destekli taktik açılır seçici.",
      en: "Sharp-framed dropdown selector with index codes and ESC dismissal.",
    },
    description: {
      tr: "Operasyonel protokoller veya veri kaynakları arasında seçim yapmak için keskin kenarlı, yüksek kontrastlı açılır menü.",
      en: "High-contrast matte dropdown menu built for selecting directives, channels, or tactical presets.",
    },
    usageCode: `import { TacticalSelect } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalSelect
      label="ENCRYPTION CIPHER"
      options={[
        { value: "aes", code: "01", label: "AES-256-GCM" },
        { value: "chacha", code: "02", label: "CHACHA20-POLY" },
        { value: "pq", code: "03", label: "KYBER-1024" },
      ]}
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"outline\" | \"filled\" | \"compact\"", "defaultValue": "\"outline\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "options",
        type: "TacticalSelectOption[]",
        defaultValue: "required",
        description: {
          tr: "Seçenek listesi (value, label, isteğe bağlı code).",
          en: "Array of selectable options.",
        },
      },
      {
        name: "value / defaultValue",
        type: "string",
        defaultValue: "options[0].value",
        description: {
          tr: "Aktif seçili değer.",
          en: "Selected option value.",
        },
      },
      {
        name: "label",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Üst alan etiketi.",
          en: "Field label above the trigger.",
        },
      },
    ],
  },

  // OVERLAY & DISCLOSURE
  {
    slug: "dialog",
    name: "TacticalDialog",
    category: "overlay",
    code: "OVL-01",
    verb: { tr: "Pencere", en: "Intercept" },
    summary: {
      tr: "Köşe hizalama kancalı ve sınıflandırma şeritli brifing penceresi.",
      en: "Modal briefing dialog with steel corner brackets and classification bar.",
    },
    description: {
      tr: "Kritik onaylar ve sistem brifingleri için odaklanmış modal katman. ESC tuşu ve arka plan tıklamasıyla temiz şekilde kapanır.",
      en: "Focused modal layer for briefings and critical confirmations, framed with steel corner marks and full ESC / backdrop dismissal.",
    },
    usageCode: `import { useState } from "react";
import { TacticalButton, TacticalDialog } from "@/components/obsidian";

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TacticalButton onClick={() => setOpen(true)}>OPEN BRIEFING</TacticalButton>
      <TacticalDialog
        open={open}
        onOpenChange={setOpen}
        title="Initiate Blackout Protocol"
        classification="DIRECTIVE // LEVEL 05"
        description="All external telemetry uplinks will enter silent standby."
        footer={
          <TacticalButton variant="primary" onClick={() => setOpen(false)}>
            CONFIRM
          </TacticalButton>
        }
      />
    </>
  );
}`,
    props: [
      {"name": "variant", "type": "\"center\" | \"sheet\" | \"fullscreen\"", "defaultValue": "\"center\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "open",
        type: "boolean",
        defaultValue: "required",
        description: {
          tr: "Modal görünürlük durumu.",
          en: "Controls dialog visibility.",
        },
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        defaultValue: "required",
        description: {
          tr: "Kapatma veya açma durumunda çağrılır.",
          en: "State setter called on close.",
        },
      },
      {
        name: "classification / code",
        type: "string",
        defaultValue: '"BRIEFING // INTERCEPT"',
        description: {
          tr: "Üst şerit sınıflandırma metni ve kodu.",
          en: "Top strip classification header and code.",
        },
      },
    ],
  },
  {
    slug: "accordion",
    name: "TacticalAccordion",
    category: "overlay",
    code: "OVL-02",
    verb: { tr: "Genişlet", en: "Expand" },
    summary: {
      tr: "Numaralandırılmış teknik dosya ve şartname akordeonu.",
      en: "Indexed collapsible dossier panels for technical specifications.",
    },
    description: {
      tr: "Uzun teknik brifingleri veya sistem parametrelerini temiz bir kılcal ızgara içinde katlayıp açar.",
      en: "Organizes dense specifications and dossier records inside clean hairline-divided expandable rows.",
    },
    usageCode: `import { TacticalAccordion } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalAccordion
      items={[
        { id: "01", code: "SEC-01", title: "ACOUSTIC MAPPING", content: "High-frequency sonar mesh active." },
        { id: "02", code: "SEC-02", title: "THERMAL ISOLATION", content: "Signature suppressed below 2.4K." },
      ]}
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"panel\" | \"separated\" | \"minimal\"", "defaultValue": "\"panel\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "items",
        type: "TacticalAccordionItem[]",
        defaultValue: "required",
        description: {
          tr: "Başlık, kod ve içerikten oluşan akordeon öğeleri.",
          en: "Array of accordion entries.",
        },
      },
      {
        name: "allowMultiple",
        type: "boolean",
        defaultValue: "false",
        description: {
          tr: "Birden fazla bölümün aynı anda açık kalmasına izin verir.",
          en: "Allows multiple panels to stay open simultaneously.",
        },
      },
    ],
  },
  {
    slug: "toast",
    name: "TacticalToast",
    category: "overlay",
    code: "OVL-03",
    verb: { tr: "Bildirim", en: "Alert" },
    summary: {
      tr: "Dikey durum şeritli müdahalesiz telemetri bildirimi.",
      en: "Non-intrusive telemetry notification with vertical status bar.",
    },
    description: {
      tr: "Nominal, çelik bilgi, mat kehribar uyarı ve kızıl alarm seviyelerinde sessiz, yüksek okunabilirlikli bildirim kartları.",
      en: "Restrained diagnostic toast notifications supporting nominal, steel, matte amber, and crimson severities.",
    },
    usageCode: `import { TacticalToast } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalToast
      item={{
        id: "t-1",
        code: "UPLINK // 04",
        title: "KEY ROTATION COMPLETE",
        message: "Relay cluster synchronized with zero packet loss.",
        severity: "nominal",
      }}
    />
  );
}`,
    props: [
      {"name": "variant", "type": "\"panel\" | \"compact\" | \"outline\"", "defaultValue": "\"panel\"", "description": {"tr": "Aynı davranış için farklı yüzey ve yerleşim seçenekleri.", "en": "Surface and layout choices for the same interaction."}},

      {
        name: "item",
        type: "TacticalToastItem",
        defaultValue: "required",
        description: {
          tr: "id, code, title, message ve severity içeren bildirim nesnesi.",
          en: "Notification payload object.",
        },
      },
      {
        name: "onDismiss",
        type: "(id: string) => void",
        defaultValue: "undefined",
        description: {
          tr: "Kapatma butonuna tıklandığında tetiklenir.",
          en: "Called when the dismiss button is clicked.",
        },
      },
    ],
  },

  // TACTICAL HUD & TELEMETRY (Figma FUI Inspired)
  {
    slug: "radial-reticle",
    name: "RadialReticle",
    category: "hud",
    code: "HUD-01",
    verb: { tr: "Hedef", en: "Track" },
    summary: {
      tr: "36 çentikli azimut kadranlı ve karşıt dönen vektör hedef göstergesi.",
      en: "Precision SVG circular HUD reticle with 36 azimuth ticks and counter-rotating rings.",
    },
    description: {
      tr: "Figma Futuristic UI Kit dairesel FUI elementlerinden esinlenerek saf SVG ile üretildi. Sıfır neon glow ile keskin 1px vektör çizgileri ve canlı metrik okuma sunar.",
      en: "Inspired by precision vector circular FUI instruments. Pure SVG 1px geometry with 36 calibrated degree marks, segmented rotating tracks, and live tabular readout.",
    },
    usageCode: `import { RadialReticle } from "@/components/obsidian";

export function Example() {
  return (
    <RadialReticle
      value={84}
      label="SONAR LOCK"
      heading="AZM 241.8°"
      animated
    />
  );
}`,
    props: [
      {
        name: "value",
        type: "number (0-100)",
        defaultValue: "78",
        description: {
          tr: "Çelik ilerleme yayının yüzdelik değeri.",
          en: "Percentage value rendered on the steel arc.",
        },
      },
      {
        name: "label / heading",
        type: "string",
        defaultValue: '"SONAR LOCK" / "AZM 241.8°"',
        description: {
          tr: "Merkez alt ve üst teknik mikro etiketler.",
          en: "Center telemetry caption and azimuth header.",
        },
      },
      {
        name: "size",
        type: "number",
        defaultValue: "216",
        description: {
          tr: "Vektör kadranın piksel boyutu.",
          en: "Viewport width and height in pixels.",
        },
      },
      {
        name: "animated",
        type: "boolean",
        defaultValue: "true",
        description: {
          tr: "İç ve dış halka dönüş animasyonunu kontrol eder.",
          en: "Toggles slow counter-rotating technical rings.",
        },
      },
    ],
  },
  {
    slug: "telemetry-meter",
    name: "TelemetryMeter",
    category: "hud",
    code: "HUD-02",
    verb: { tr: "Ölçüm", en: "Monitor" },
    summary: {
      tr: "Çok kanallı segmentli sinyal ve sensör ölçüm barı.",
      en: "Multi-channel segmented signal and sensor telemetry bar graph.",
    },
    description: {
      tr: "Donanım yükü, sinyal gücü veya frekans yoğunluğunu 20 segmentli keskin hücrelerle görselleştirir; yüksek eşiklerde mat kehribar ve kızıl uyarı hücrelerine geçer.",
      en: "Visualizes signal gain, load, or sensor channels across crisp segmented cells, stepping cleanly from steel to matte amber and crimson at high thresholds.",
    },
    usageCode: `import { TelemetryMeter } from "@/components/obsidian";

export function Example() {
  return (
    <TelemetryMeter
      title="SENSOR ARRAY // TELEMETRY"
      code="CH-04"
      channels={[
        { id: "c1", label: "ACOUSTIC MESH", value: 64 },
        { id: "c2", label: "ORBITAL RELAY", value: 82 },
        { id: "c3", label: "THERMAL LOAD", value: 91 },
      ]}
    />
  );
}`,
    props: [
      {
        name: "channels",
        type: "TelemetryChannel[]",
        defaultValue: "required",
        description: {
          tr: "Kanal listesi (id, label, value 0-100, unit).",
          en: "Array of telemetry channels.",
        },
      },
      {
        name: "segments",
        type: "number",
        defaultValue: "20",
        description: {
          tr: "Her satırdaki ayrık ölçüm hücresi sayısı.",
          en: "Number of discrete meter segments per channel.",
        },
      },
    ],
  },
  {
    slug: "tactical-globe",
    name: "TacticalGlobe",
    category: "hud",
    code: "HUD-03",
    verb: { tr: "Konum", en: "Locate" },
    summary: {
      tr: "Vektör tel kafes dünya küresi ve etkileşimli koordinat düğümleri.",
      en: "Minimalist SVG wireframe Earth globe with interactive coordinate nodes.",
    },
    description: {
      tr: "Figma kitindeki vektör Dünya kürelerinden esinlenildi. Paralel/meridyen tel kafesi, eğimli uydu yörüngesi ve tıklanabilir hedef düğümleriyle tam duyarlı SVG modülüdür.",
      en: "Inspired by the wireframe Earth globes in classic FUI kits. Renders meridians, parallels, orbital trajectory, and clickable target nodes in crisp zero-dependency SVG.",
    },
    usageCode: `import { TacticalGlobe } from "@/components/obsidian";

export function Example() {
  return <TacticalGlobe title="ORBITAL VECTOR // GRID-03" />;
}`,
    props: [
      {
        name: "markers",
        type: "GlobeMarker[]",
        defaultValue: "3 default nodes",
        description: {
          tr: "Küre üzerinde işaretlenecek koordinat ve düğüm listesi.",
          en: "Interactive coordinate nodes plotted on the sphere.",
        },
      },
      {
        name: "title",
        type: "string",
        defaultValue: '"ORBITAL VECTOR // GRID-03"',
        description: {
          tr: "Üst şerit başlığı.",
          en: "Header bar label.",
        },
      },
    ],
  },
  {
    slug: "system-log",
    name: "SystemLog",
    category: "hud",
    code: "HUD-04",
    verb: { tr: "Akış", en: "Stream" },
    summary: {
      tr: "Filtrelenebilir Batcomputer tanılama ve telemetri olay günlüğü.",
      en: "Filterable Batcomputer diagnostic stream and telemetry event log.",
    },
    description: {
      tr: "Zaman damgası, alt sistem kodu ve önem derecesi sütunlarına sahip yüksek yoğunluklu monospace günlük konsolu.",
      en: "High-density monospace telemetry log panel with tabular timestamps, subsystem identifiers, and inline severity filtering.",
    },
    usageCode: `import { SystemLog } from "@/components/obsidian";

export function Example() {
  return (
    <SystemLog
      entries={[
        { id: "1", timestamp: "23:14:02", module: "SONAR", level: "SYNC", message: "Grid sector 04 calibrated." },
        { id: "2", timestamp: "23:14:09", module: "CRYPTO", level: "INFO", message: "Session key rotated (AES-256)." },
        { id: "3", timestamp: "23:14:15", module: "SAT-04", level: "WARN", message: "Signal attenuation detected at 14°E." },
      ]}
    />
  );
}`,
    props: [
      {
        name: "entries",
        type: "SystemLogEntry[]",
        defaultValue: "required",
        description: {
          tr: "Zaman damgalı olay kayıtları.",
          en: "Timestamped telemetry log entries.",
        },
      },
      {
        name: "filterable",
        type: "boolean",
        defaultValue: "true",
        description: {
          tr: "Üst şeritte seviye filtre butonlarını (ALL/INFO/SYNC/WARN/ALERT) gösterir.",
          en: "Enables inline severity filter tabs.",
        },
      },
    ],
  },
  {
    slug: "vector-schematic",
    name: "VectorSchematic",
    category: "hud",
    code: "HUD-05",
    verb: { tr: "Sentezle", en: "Synthesize" },
    summary: {
      tr: "Animasyonlu çokgen tel kafes, dalga formu ve kilitlenme ızgarası vektör enstrümanı.",
      en: "Animated geometric polyhedron wireframe, live waveform, and grid-lock vector instrument.",
    },
    description: {
      tr: "Kullanıcının seçtiği yardımcı renge canlı tepki veren saf SVG geometrik animasyon modülü. Dönen çokgen halkalar, 45° teknik kılavuz çizgileri, canlı akustik dalga formu ve duraklatma kontrolü içerir.",
      en: "Pure SVG geometric motion instrument reacting live to the user's active accent color. Features rotating polyhedron frames, 45° callout vectors, live oscilloscope waveform, and play/pause control.",
    },
    usageCode: `import { VectorSchematic } from "@/components/obsidian";

export function Example() {
  return (
    <VectorSchematic
      defaultMode="polyhedron"
      title="VECTOR SCHEMATIC // GEOMETRY"
      code="HUD-05"
    />
  );
}`,
    props: [
      {
        name: "defaultMode",
        type: '"polyhedron" | "waveform" | "grid-lock"',
        defaultValue: '"polyhedron"',
        description: {
          tr: "Başlangıç geometrik görselleştirme modu.",
          en: "Initial geometric visualization mode.",
        },
      },
      {
        name: "title / code",
        type: "string",
        defaultValue: '"VECTOR SCHEMATIC // GEOMETRY" / "HUD-05"',
        description: {
          tr: "Üst şerit başlığı ve teknik indeks kodu.",
          en: "Header strip label and index code.",
        },
      },
    ],
  },
  {
    slug: "schematic-divider",
    name: "SchematicDivider",
    category: "hud",
    code: "HUD-06",
    verb: { tr: "Ayır", en: "Trace" },
    summary: {
      tr: "Üzerinde sade renk izi akan 1px teknik kılcal bölüm ayırıcısı.",
      en: "1px architectural hairline section divider with animated accent trace and registration notches.",
    },
    description: {
      tr: "Sayfa bölümlerini elmas/kare hizalama çentikleri ve seçili yardımcı renkte kayan sakin bir çizgi iziyle ayırır.",
      en: "Separates command modules with diamond and square registration marks plus a quiet animated accent trace along the 1px rail.",
    },
    usageCode: `import { SchematicDivider } from "@/components/obsidian";

export function Example() {
  return (
    <SchematicDivider
      label="SECTOR 04 // TELEMETRY"
      code="DIV-01"
      animated
    />
  );
}`,
    props: [
      {
        name: "label",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Sol tarafta gösterilen teknik bölüm etiketi.",
          en: "Optional left-aligned technical section label.",
        },
      },
      {
        name: "code",
        type: "string",
        defaultValue: "undefined",
        description: {
          tr: "Sağ tarafta yer alan indeks kodu.",
          en: "Optional right-aligned reference code.",
        },
      },
      {
        name: "animated",
        type: "boolean",
        defaultValue: "true",
        description: {
          tr: "Çizgi boyunca akan yardımcı renk izini açar/kapatır.",
          en: "Toggles the sweeping hairline accent trace.",
        },
      },
    ],
  },
  // LOADING & 3D
  {
    slug: "progress",
    name: "TacticalProgress",
    category: "hud",
    code: "HUD-07",
    verb: { tr: "Yükle", en: "Load" },
    summary: {
      tr: "6 varyantlı yükleme çubuğu: segmentli, pahlı, tarama, cetvel, boot ve dairesel.",
      en: "Loading bar in 6 variants: segmented, chamfer, scan, ruler, boot log and radial.",
    },
    description: {
      tr: "Belirli (value/max) ve belirsiz (indeterminate) ilerlemeyi aynı API ile gösterir. Durum (running, paused, success, error), kalan süre (T-mm:ss) ve boot varyantında aşama listesi destekler. Değer değişimleri 320ms'lik kesintisiz geçişle sayılır; ekran okuyucular için doğru progressbar rolü ve değer metni üretir.",
      en: "One API for determinate (value/max) and indeterminate progress. Supports status (running, paused, success, error), ETA (T-mm:ss), and a staged step list in the boot variant. Value changes interpolate over an interruptible 320ms; emits a correct progressbar role and value text for screen readers.",
    },
    usageCode: `import { TacticalProgress } from "@/components/obsidian";

export function Example() {
  return (
    <>
      <TacticalProgress variant="segmented" label="UPLINK TRANSFER" value={64} etaSeconds={42} />
      <TacticalProgress variant="scan" label="DEEP SCAN" indeterminate />
      <TacticalProgress
        variant="boot"
        label="SYSTEM BOOT"
        value={58}
        steps={[
          { id: "1", label: "POWER BUS" },
          { id: "2", label: "SENSOR ARRAY" },
          { id: "3", label: "CRYPTO ENCLAVE" },
          { id: "4", label: "UPLINK HANDSHAKE" },
        ]}
      />
    </>
  );
}`,
    props: [
      { name: "variant", type: '"segmented" | "chamfer" | "scan" | "ruler" | "boot" | "radial"', defaultValue: '"chamfer"', description: { tr: "Görsel varyant.", en: "Visual variant." } },
      { name: "value / max", type: "number", defaultValue: "0 / 100", description: { tr: "Mevcut ilerleme ve üst sınır.", en: "Current progress and upper bound." } },
      { name: "indeterminate", type: "boolean", defaultValue: "false", description: { tr: "Süresi bilinmeyen işlemler için tarama bloğu.", en: "Travelling scan block for unknown durations." } },
      { name: "status", type: '"running" | "paused" | "success" | "error"', defaultValue: '"running"', description: { tr: "İşlem durumu; renk ve etiket değişir.", en: "Lifecycle state; changes color and label." } },
      { name: "label / code / etaSeconds", type: "string / string / number", defaultValue: "undefined", description: { tr: "Başlık, sağ kod ve kalan süre.", en: "Label, right-side code, and ETA." } },
      { name: "steps", type: "ProgressBootStep[]", defaultValue: "undefined", description: { tr: "Boot varyantında aşama listesi.", en: "Stage list for the boot variant." } },
      { name: "getValueText", type: "(value, max) => string", defaultValue: '"NN%"', description: { tr: "Görünen ve erişilebilir değer metni.", en: "Visible and accessible value text." } },
    ],
  },
  {
    slug: "point-cloud",
    name: "TacticalPointCloud",
    category: "hud",
    code: "HUD-08",
    verb: { tr: "Tara", en: "Scan" },
    summary: {
      tr: "Canvas tabanlı animasyonlu nokta bulutu: LIDAR taraması, yörünge ve şekil morph'u.",
      en: "Animated canvas point cloud: lidar acquisition sweep, orbit, and shape morphing.",
    },
    description: {
      tr: "Küre, torus, arazi, sarmal ve galaksi geometrilerini 1–2px kare noktalarla çizer. Varsayılan davranış tek seferlik bir tarama düzlemiyle noktaları 'elde edip' durmaktır; sürekli dönme için duraklatma kontrolü sunar. Şekil değişince noktalar bulundukları yerden yeni şekle morph olur. Ekran dışındayken ve sekme gizliyken durur, DPR 2 ile sınırlıdır, hareket kapalıyken statik kare çizer.",
      en: "Renders sphere, torus, terrain, helix, and galaxy geometry as 1–2px square points. By default a single scan plane 'acquires' the points and settles; continuous rotation ships with a pause control. Changing shape morphs points from wherever they are. Pauses offscreen and in hidden tabs, caps DPR at 2, and draws a static frame when motion is off.",
    },
    usageCode: `import { TacticalPointCloud } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalPointCloud
      shape="terrain"
      animation="scan"
      description="Lidar scan of sector 04 terrain"
    />
  );
}`,
    props: [
      { name: "shape", type: '"sphere" | "torus" | "terrain" | "helix" | "galaxy"', defaultValue: '"sphere"', description: { tr: "Geometri; değişince morph olur.", en: "Geometry; morphs on change." } },
      { name: "animation", type: '"none" | "rotate" | "scan"', defaultValue: '"scan"', description: { tr: "Davranış; geometriden bağımsız.", en: "Behaviour, independent of geometry." } },
      { name: "loop", type: "boolean", defaultValue: "false", description: { tr: "Taramayı sürekli tekrarlar (duraklatma kontrolü çıkar).", en: "Repeats the sweep (adds a pause control)." } },
      { name: "count / height", type: "number", defaultValue: "2600 / 320", description: { tr: "Nokta sayısı ve yükseklik.", en: "Point count and height." } },
      { name: "interactive", type: "boolean", defaultValue: "true", description: { tr: "Sürükleme ve ok tuşlarıyla yörünge.", en: "Drag and arrow-key orbit." } },
      { name: "description", type: "string", defaultValue: "undefined", description: { tr: "Metin alternatifi; yoksa dekoratif sayılır.", en: "Text alternative; decorative when omitted." } },
    ],
  },

  // CHARTS & DATA VISUALIZATION
  {
    slug: "line-chart",
    name: "TacticalLineChart",
    category: "charts",
    code: "CHT-01",
    verb: { tr: "İzle", en: "Trace" },
    summary: {
      tr: "Çok serili çizgi / alan grafiği; artı imleç, eşik çizgisi ve tooltip.",
      en: "Multi-series line / area chart with crosshair, threshold rule, and tooltip.",
    },
    description: {
      tr: "Zaman içindeki değişimi 2px vektör çizgilerle gösterir. İsteğe bağlı alan dolgusu, kesik kehribar eşik çizgisi, imleç takipli tooltip ve ekran okuyucu için gizli veri tablosu içerir. Tek seride kit vurgu rengini, çoklu seride doğrulanmış 4 renkli sabit paleti kullanır.",
      en: "Plots change over time with crisp 2px vector traces. Optional area wash, dashed amber threshold rule, crosshair tooltip, and a hidden data table for screen readers. A single series follows the kit accent; multiple series use the validated fixed-order 4-hue palette.",
    },
    usageCode: `import { TacticalLineChart } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalLineChart
      title="UPLINK THROUGHPUT // 24H"
      labels={["00", "04", "08", "12", "16", "20", "24"]}
      series={[
        { id: "a", label: "PRIMARY", values: [42, 48, 61, 74, 69, 58, 52] },
        { id: "b", label: "BACKUP", values: [18, 22, 30, 35, 41, 33, 26] },
      ]}
      threshold={{ value: 70, label: "SATURATION" }}
      unit=" Gb"
      area
    />
  );
}`,
    props: [
      { name: "labels", type: "string[]", defaultValue: "required", description: { tr: "X ekseni kategori etiketleri.", en: "X-axis category labels." } },
      { name: "series", type: "ChartSeries[]", defaultValue: "required", description: { tr: "En fazla 4 seri (id, label, values, color?).", en: "Up to 4 series (id, label, values, color?)." } },
      { name: "area", type: "boolean", defaultValue: "false", description: { tr: "Çizgi altını soluk dolguyla doldurur.", en: "Fills beneath each line with a faint wash." } },
      { name: "threshold", type: "{ value: number; label: string }", defaultValue: "undefined", description: { tr: "Kesik kehribar referans / alarm çizgisi.", en: "Dashed amber reference / alarm rule." } },
      { name: "unit / height", type: "string / number", defaultValue: '"" / 220', description: { tr: "Değer birimi ve çizim yüksekliği.", en: "Value suffix and plot height." } },
    ],
  },
  {
    slug: "bar-chart",
    name: "TacticalBarChart",
    category: "charts",
    code: "CHT-02",
    verb: { tr: "Karşılaştır", en: "Compare" },
    summary: {
      tr: "Dikey / yatay, gruplu veya yığılmış çubuk grafiği.",
      en: "Vertical / horizontal, grouped or stacked bar chart.",
    },
    description: {
      tr: "Sektör, alt sistem veya kanal büyüklüklerini keskin köşeli çubuklarla karşılaştırır. Çubuklar arasında 2px yüzey boşluğu, kategori bandı boyunca geniş hover alanı ve yığılmış modda TOPLAM satırı olan tooltip içerir.",
      en: "Compares magnitudes across sectors, subsystems, or channels with sharp-edged bars. 2px surface gaps between fills, full-band hover targets, and a TOTAL row in the tooltip when stacked.",
    },
    usageCode: `import { TacticalBarChart } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalBarChart
      title="SECTOR LOAD // CYCLE 42"
      labels={["S-01", "S-02", "S-03", "S-04", "S-05"]}
      series={[{ id: "load", label: "LOAD", values: [62, 81, 47, 93, 58] }]}
      threshold={{ value: 85, label: "LIMIT" }}
      unit="%"
    />
  );
}`,
    props: [
      { name: "labels / series", type: "string[] / ChartSeries[]", defaultValue: "required", description: { tr: "Kategori etiketleri ve en fazla 4 seri.", en: "Category labels and up to 4 series." } },
      { name: "orientation", type: '"vertical" | "horizontal"', defaultValue: '"vertical"', description: { tr: "Çubuk yönü; uzun etiketler için yatay önerilir.", en: "Bar direction; horizontal suits long labels." } },
      { name: "stacked", type: "boolean", defaultValue: "false", description: { tr: "Serileri gruplamak yerine üst üste yığar.", en: "Stacks series instead of grouping them." } },
      { name: "threshold", type: "{ value: number; label: string }", defaultValue: "undefined", description: { tr: "Kesik kehribar limit çizgisi.", en: "Dashed amber limit rule." } },
    ],
  },
  {
    slug: "radar-chart",
    name: "TacticalRadarChart",
    category: "charts",
    code: "CHT-03",
    verb: { tr: "Profil", en: "Profile" },
    summary: {
      tr: "Çokgen halkalı, eksen bazlı hover destekli radar / örümcek grafiği.",
      en: "Polygonal-ring radar / spider chart with per-axis hover.",
    },
    description: {
      tr: "Bir birimin birden çok yetenek ekseni boyunca profilini çıkarır. Çokgen referans halkaları, ölçek etiketleri ve her eksen için kama şeklinde hover alanı içerir.",
      en: "Profiles a unit across several capability axes. Polygonal reference rings, ring scale labels, and wedge-shaped hover targets per axis.",
    },
    usageCode: `import { TacticalRadarChart } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalRadarChart
      axes={["ARMOR", "STEALTH", "SPEED", "SENSORS", "COMMS", "POWER"]}
      series={[
        { id: "mk1", label: "MK-I", values: [72, 54, 81, 60, 70, 66] },
        { id: "mk2", label: "MK-II", values: [84, 78, 64, 88, 74, 59] },
      ]}
    />
  );
}`,
    props: [
      { name: "axes", type: "string[]", defaultValue: "required", description: { tr: "Kadran etrafındaki eksen etiketleri (3-12).", en: "Axis labels around the dial (3-12)." } },
      { name: "series", type: "ChartSeries[]", defaultValue: "required", description: { tr: "En fazla 4 seri; values eksenlerle hizalı.", en: "Up to 4 series aligned with axes." } },
      { name: "max / rings", type: "number", defaultValue: "100 / 4", description: { tr: "Eksen üst sınırı ve referans halka sayısı.", en: "Axis upper bound and number of rings." } },
      { name: "size", type: "number", defaultValue: "280", description: { tr: "Grafiğin piksel boyutu (kapsayıcıya sığar).", en: "Pixel size (shrinks to container)." } },
    ],
  },
  {
    slug: "sparkline",
    name: "TacticalSparkline",
    category: "charts",
    code: "CHT-04",
    verb: { tr: "Özetle", en: "Summarize" },
    summary: {
      tr: "Başlık değeri, değişim oku ve mini trend çizgisi olan KPI kutusu.",
      en: "KPI stat tile with headline value, delta arrow, and mini trend line.",
    },
    description: {
      tr: "Dashboard üst satırları için tek metrik kutusu. Değişim; ok, işaret ve renkle birlikte gösterilir (yalnızca renge dayanmaz). Trend çizgisinin üzerinde gezinince geçmiş değer okunur.",
      en: "Single-metric tile for dashboard header rows. Delta is shown with arrow, sign, and color (never color alone). Hovering the trend scrubs historical values.",
    },
    usageCode: `import { TacticalSparkline } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalSparkline
      label="ACTIVE UPLINKS"
      code="KPI-01"
      data={[112, 118, 121, 117, 126, 131, 129, 138]}
      delta={6.9}
    />
  );
}`,
    props: [
      { name: "label / data", type: "string / number[]", defaultValue: "required", description: { tr: "Metrik etiketi ve trend serisi.", en: "Metric label and trend series." } },
      { name: "value / unit", type: "number | string / string", defaultValue: "last point / \"\"", description: { tr: "Başlık değeri (varsayılan son nokta) ve birim.", en: "Headline value (defaults to last point) and unit." } },
      { name: "delta / deltaUnit", type: "number / string", defaultValue: 'undefined / "%"', description: { tr: "Önceki döneme göre değişim.", en: "Change vs previous period." } },
      { name: "deltaPositiveIs", type: '"good" | "bad"', defaultValue: '"good"', description: { tr: "Artışın iyi mi kötü mü olduğu (renk yönü).", en: "Whether an increase is good or bad." } },
    ],
  },
  {
    slug: "heatmap",
    name: "TacticalHeatmap",
    category: "charts",
    code: "CHT-05",
    verb: { tr: "Yoğunluk", en: "Density" },
    summary: {
      tr: "Tek tonlu kademeli yoğunluk matrisi (gün × saat, sektör × kanal).",
      en: "Single-hue stepped density matrix (day × hour, sector × channel).",
    },
    description: {
      tr: "İki boyutlu yoğunluğu vurgu renginin kademeli tonlarıyla gösterir. Hücreler arası 2px boşluk, hover'da satır/sütun vurgusu ve kademeli renk ölçeği lejantı içerir.",
      en: "Shows two-dimensional intensity using stepped tints of the accent hue. 2px cell gaps, row/column highlight on hover, and a stepped scale legend.",
    },
    usageCode: `import { TacticalHeatmap } from "@/components/obsidian";

export function Example() {
  return (
    <TacticalHeatmap
      title="INTRUSION ATTEMPTS // WEEK"
      rows={["MON", "TUE", "WED", "THU", "FRI"]}
      columns={["00", "04", "08", "12", "16", "20"]}
      values={[
        [2, 1, 4, 9, 6, 3],
        [1, 0, 5, 11, 7, 2],
        [3, 2, 6, 8, 12, 5],
        [0, 1, 3, 7, 9, 4],
        [4, 3, 7, 14, 10, 6],
      ]}
    />
  );
}`,
    props: [
      { name: "rows / columns", type: "string[]", defaultValue: "required", description: { tr: "Satır ve sütun etiketleri.", en: "Row and column labels." } },
      { name: "values", type: "number[][]", defaultValue: "required", description: { tr: "values[satır][sütun] matrisi.", en: "Matrix indexed values[row][column]." } },
      { name: "min / max / steps", type: "number", defaultValue: "data range / 5", description: { tr: "Ölçek sınırları ve kademe sayısı.", en: "Scale bounds and number of steps." } },
      { name: "cellHeight", type: "number", defaultValue: "22", description: { tr: "Hücre yüksekliği (px).", en: "Cell height in px." } },
    ],
  },

];

export function getComponentBySlug(slug: string): ComponentDocItem | undefined {
  return componentCatalog.find((c) => c.slug === slug);
}

export function getComponentsByCategory(category: ComponentCategory) {
  return componentCatalog.filter((c) => c.category === category);
}
