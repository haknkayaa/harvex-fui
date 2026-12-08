import type { ComponentDocItem } from "./docs-catalog";

export const referenceComponentCatalog: ComponentDocItem[] = [
  {
    "slug": "checkbox",
    "name": "TacticalCheckbox",
    "category": "form",
    "code": "EXT-01",
    "verb": {
      "tr": "Check",
      "en": "Check"
    },
    "summary": {
      "tr": "Çoklu seçim ve form onayı için kare, daire ve kart biçimleri.",
      "en": "Square, circle and card controls for multiple selection and consent."
    },
    "description": {
      "tr": "Çoklu seçim ve form onayı için kare, daire ve kart biçimleri. Açık/koyu tema, klavye ve azaltılmış hareket tercihi desteklenir. Varyasyonları aşağıda ayrı ayrı deneyebilirsiniz.",
      "en": "Square, circle and card controls for multiple selection and consent. Supports light/dark themes, keyboard use and reduced motion. Compare the variations below."
    },
    "usageCode": "\"use client\";\n\nimport { TacticalCheckbox } from \"@/components/obsidian/tactical-checkbox\";\n\nexport function Example() {\n  return (\n    <TacticalCheckbox label=\"Remember this device\" variant=\"circle\" defaultChecked name=\"remember\" />\n  );\n}",
    "props": [
      {
        "name": "checked / defaultChecked",
        "type": "boolean",
        "defaultValue": "false",
        "description": {
          "tr": "Bileşenin checked / defaultChecked ayarı.",
          "en": "Configures checked / defaultChecked."
        }
      },
      {
        "name": "onCheckedChange",
        "type": "(checked: boolean) => void",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin onCheckedChange ayarı.",
          "en": "Configures onCheckedChange."
        }
      },
      {
        "name": "variant",
        "type": "\"square\" | \"circle\" | \"card\"",
        "defaultValue": "\"square\"",
        "description": {
          "tr": "Bileşenin variant ayarı.",
          "en": "Configures variant."
        }
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "defaultValue": "\"md\"",
        "description": {
          "tr": "Bileşenin size ayarı.",
          "en": "Configures size."
        }
      },
      {
        "name": "indeterminate",
        "type": "boolean",
        "defaultValue": "false",
        "description": {
          "tr": "Bileşenin indeterminate ayarı.",
          "en": "Configures indeterminate."
        }
      },
      {
        "name": "name / disabled",
        "type": "string / boolean",
        "defaultValue": "— / false",
        "description": {
          "tr": "Bileşenin name / disabled ayarı.",
          "en": "Configures name / disabled."
        }
      }
    ]
  },
  {
    "slug": "dropdown-menu",
    "name": "TacticalDropdownMenu",
    "category": "overlay",
    "code": "EXT-02",
    "verb": {
      "tr": "Open",
      "en": "Open"
    },
    "summary": {
      "tr": "Tek bir kontrolün eylemlerini panel, kompakt veya komut yüzeyinde açar.",
      "en": "Opens contextual actions in panel, compact or command surfaces."
    },
    "description": {
      "tr": "Tek bir kontrolün eylemlerini panel, kompakt veya komut yüzeyinde açar. Açık/koyu tema, klavye ve azaltılmış hareket tercihi desteklenir. Varyasyonları aşağıda ayrı ayrı deneyebilirsiniz.",
      "en": "Opens contextual actions in panel, compact or command surfaces. Supports light/dark themes, keyboard use and reduced motion. Compare the variations below."
    },
    "usageCode": "\"use client\";\n\nimport { TacticalDropdownMenu } from \"@/components/obsidian/tactical-dropdown-menu\";\n\nexport function Example() {\n  return (\n    <TacticalDropdownMenu label=\"File actions\" variant=\"compact\" items={[{ id: \"save\", label: \"Save\", onSelect: () => console.log(\"saved\") }, { id: \"delete\", label: \"Delete\", destructive: true }]} />\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "TacticalMenuItem[]",
        "defaultValue": "required",
        "description": {
          "tr": "Bileşenin items ayarı.",
          "en": "Configures items."
        }
      },
      {
        "name": "variant",
        "type": "\"panel\" | \"compact\" | \"command\"",
        "defaultValue": "\"panel\"",
        "description": {
          "tr": "Bileşenin variant ayarı.",
          "en": "Configures variant."
        }
      },
      {
        "name": "side / align",
        "type": "SurfaceSide / \"start\" | \"center\" | \"end\"",
        "defaultValue": "\"bottom\" / \"start\"",
        "description": {
          "tr": "Bileşenin side / align ayarı.",
          "en": "Configures side / align."
        }
      },
      {
        "name": "open / defaultOpen",
        "type": "boolean",
        "defaultValue": "false",
        "description": {
          "tr": "Bileşenin open / defaultOpen ayarı.",
          "en": "Configures open / defaultOpen."
        }
      },
      {
        "name": "onOpenChange",
        "type": "(open: boolean) => void",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin onOpenChange ayarı.",
          "en": "Configures onOpenChange."
        }
      }
    ]
  },
  {
    "slug": "popover",
    "name": "TacticalPopover",
    "category": "overlay",
    "code": "EXT-03",
    "verb": {
      "tr": "Open",
      "en": "Open"
    },
    "summary": {
      "tr": "Bir kontrole bağlı kısa form ve ayar yüzeyi; üç yüzey varyasyonu.",
      "en": "Anchored settings and forms with three surface variants."
    },
    "description": {
      "tr": "Bir kontrole bağlı kısa form ve ayar yüzeyi; üç yüzey varyasyonu. Açık/koyu tema, klavye ve azaltılmış hareket tercihi desteklenir. Varyasyonları aşağıda ayrı ayrı deneyebilirsiniz.",
      "en": "Anchored settings and forms with three surface variants. Supports light/dark themes, keyboard use and reduced motion. Compare the variations below."
    },
    "usageCode": "\"use client\";\n\nimport { TacticalPopover } from \"@/components/obsidian/tactical-popover\";\n\nexport function Example() {\n  return (\n    <TacticalPopover label=\"Settings\" title=\"Workspace\" variant=\"command\">{(close) => <button onClick={close}>Done</button>}</TacticalPopover>\n  );\n}",
    "props": [
      {
        "name": "label / title",
        "type": "string",
        "defaultValue": "required",
        "description": {
          "tr": "Bileşenin label / title ayarı.",
          "en": "Configures label / title."
        }
      },
      {
        "name": "children",
        "type": "ReactNode | ((close: () => void) => ReactNode)",
        "defaultValue": "required",
        "description": {
          "tr": "Bileşenin children ayarı.",
          "en": "Configures children."
        }
      },
      {
        "name": "variant",
        "type": "\"panel\" | \"compact\" | \"command\"",
        "defaultValue": "\"panel\"",
        "description": {
          "tr": "Bileşenin variant ayarı.",
          "en": "Configures variant."
        }
      },
      {
        "name": "side / align",
        "type": "SurfaceSide / \"start\" | \"center\" | \"end\"",
        "defaultValue": "\"bottom\" / \"start\"",
        "description": {
          "tr": "Bileşenin side / align ayarı.",
          "en": "Configures side / align."
        }
      },
      {
        "name": "open / onOpenChange",
        "type": "boolean / (open: boolean) => void",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin open / onOpenChange ayarı.",
          "en": "Configures open / onOpenChange."
        }
      }
    ]
  },
  {
    "slug": "menu",
    "name": "TacticalMenu",
    "category": "overlay",
    "code": "EXT-04",
    "verb": {
      "tr": "Navigate",
      "en": "Navigate"
    },
    "summary": {
      "tr": "Alt menü, işaretli seçenek ve kısayolları olan yönlü eylem menüsü.",
      "en": "Directional action menu with nested items, checked choices and shortcuts."
    },
    "description": {
      "tr": "Alt menü, işaretli seçenek ve kısayolları olan yönlü eylem menüsü. Açık/koyu tema, klavye ve azaltılmış hareket tercihi desteklenir. Varyasyonları aşağıda ayrı ayrı deneyebilirsiniz.",
      "en": "Directional action menu with nested items, checked choices and shortcuts. Supports light/dark themes, keyboard use and reduced motion. Compare the variations below."
    },
    "usageCode": "\"use client\";\n\nimport { TacticalMenu } from \"@/components/obsidian/tactical-menu\";\n\nexport function Example() {\n  return (\n    <TacticalMenu label=\"Workspace\" variant=\"panel\" items={[{ id: \"save\", label: \"Save\", shortcut: \"⌘S\" }, { id: \"share\", label: \"Share\", children: [{ id: \"team\", label: \"With team\" }] }]} />\n  );\n}",
    "props": [
      {
        "name": "items",
        "type": "TacticalMenuItem[]",
        "defaultValue": "required",
        "description": {
          "tr": "Bileşenin items ayarı.",
          "en": "Configures items."
        }
      },
      {
        "name": "variant",
        "type": "\"panel\" | \"compact\" | \"command\"",
        "defaultValue": "\"panel\"",
        "description": {
          "tr": "Bileşenin variant ayarı.",
          "en": "Configures variant."
        }
      },
      {
        "name": "side",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
        "defaultValue": "\"bottom\"",
        "description": {
          "tr": "Bileşenin side ayarı.",
          "en": "Configures side."
        }
      },
      {
        "name": "items[].type",
        "type": "\"action\" | \"checkbox\" | \"radio\"",
        "defaultValue": "\"action\"",
        "description": {
          "tr": "Bileşenin items[].type ayarı.",
          "en": "Configures items[].type."
        }
      },
      {
        "name": "items[].children",
        "type": "TacticalMenuItem[]",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin items[].children ayarı.",
          "en": "Configures items[].children."
        }
      },
      {
        "name": "items[].onCheckedChange",
        "type": "(checked: boolean) => void",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin items[].onCheckedChange ayarı.",
          "en": "Configures items[].onCheckedChange."
        }
      }
    ]
  },
  {
    "slug": "search",
    "name": "TacticalSearch",
    "category": "form",
    "code": "EXT-05",
    "verb": {
      "tr": "Search",
      "en": "Search"
    },
    "summary": {
      "tr": "Dosya, kişi ve eylem katmanlarında klavye ile arama; satır, komut ve kompakt görünümler.",
      "en": "Keyboard search across file, people and action layers, in inline, command and compact layouts."
    },
    "description": {
      "tr": "Dosya, kişi ve eylem katmanlarında klavye ile arama; satır, komut ve kompakt görünümler. Açık/koyu tema, klavye ve azaltılmış hareket tercihi desteklenir. Varyasyonları aşağıda ayrı ayrı deneyebilirsiniz.",
      "en": "Keyboard search across file, people and action layers, in inline, command and compact layouts. Supports light/dark themes, keyboard use and reduced motion. Compare the variations below."
    },
    "usageCode": "\"use client\";\n\nimport { TacticalSearch } from \"@/components/obsidian/tactical-search\";\n\nexport function Example() {\n  return (\n    <TacticalSearch label=\"Search\" variant=\"command\" layers={[{ id: \"files\", label: \"Files\", items: [{ id: \"brief\", label: \"Project brief\" }] }]} onAction={(item) => console.log(item.id)} />\n  );\n}",
    "props": [
      {
        "name": "layers",
        "type": "TacticalSearchLayer[]",
        "defaultValue": "required",
        "description": {
          "tr": "Bileşenin layers ayarı.",
          "en": "Configures layers."
        }
      },
      {
        "name": "variant",
        "type": "\"inline\" | \"command\" | \"compact\"",
        "defaultValue": "\"inline\"",
        "description": {
          "tr": "Bileşenin variant ayarı.",
          "en": "Configures variant."
        }
      },
      {
        "name": "onAction",
        "type": "(item, layer) => void",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin onAction ayarı.",
          "en": "Configures onAction."
        }
      },
      {
        "name": "layers[].search",
        "type": "(query: string, signal: AbortSignal) => Promise<TacticalSearchItem[]>",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin layers[].search ayarı.",
          "en": "Configures layers[].search."
        }
      },
      {
        "name": "debounceMs",
        "type": "number",
        "defaultValue": "180",
        "description": {
          "tr": "Bileşenin debounceMs ayarı.",
          "en": "Configures debounceMs."
        }
      }
    ]
  },
  {
    "slug": "date-reel",
    "name": "TacticalDateReel",
    "category": "form",
    "code": "EXT-06",
    "verb": {
      "tr": "Schedule",
      "en": "Schedule"
    },
    "summary": {
      "tr": "Tarih ve saat için klavye, tekerlek ve segment düğmeleri; üç görünüm.",
      "en": "Keyboard, wheel and segment controls for dates and time, with three layouts."
    },
    "description": {
      "tr": "Tarih ve saat için klavye, tekerlek ve segment düğmeleri; üç görünüm. Açık/koyu tema, klavye ve azaltılmış hareket tercihi desteklenir. Varyasyonları aşağıda ayrı ayrı deneyebilirsiniz.",
      "en": "Keyboard, wheel and segment controls for dates and time, with three layouts. Supports light/dark themes, keyboard use and reduced motion. Compare the variations below."
    },
    "usageCode": "\"use client\";\n\nimport { TacticalDateReel } from \"@/components/obsidian/tactical-date-reel\";\n\nexport function Example() {\n  return (\n    <TacticalDateReel label=\"Send at\" name=\"sendAt\" defaultValue=\"2026-12-10T09:00\" mode=\"datetime\" variant=\"instrument\" minuteStep={5} onValueChange={(value) => console.log(value)} />\n  );\n}",
    "props": [
      {
        "name": "value / defaultValue",
        "type": "ISO local string",
        "defaultValue": "\"2026-01-01T09:00\"",
        "description": {
          "tr": "Bileşenin value / defaultValue ayarı.",
          "en": "Configures value / defaultValue."
        }
      },
      {
        "name": "onValueChange",
        "type": "(value: string) => void",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin onValueChange ayarı.",
          "en": "Configures onValueChange."
        }
      },
      {
        "name": "mode",
        "type": "\"date\" | \"time\" | \"datetime\"",
        "defaultValue": "\"datetime\"",
        "description": {
          "tr": "Bileşenin mode ayarı.",
          "en": "Configures mode."
        }
      },
      {
        "name": "variant",
        "type": "\"reel\" | \"compact\" | \"instrument\"",
        "defaultValue": "\"reel\"",
        "description": {
          "tr": "Bileşenin variant ayarı.",
          "en": "Configures variant."
        }
      },
      {
        "name": "min / max",
        "type": "ISO local string",
        "defaultValue": "—",
        "description": {
          "tr": "Bileşenin min / max ayarı.",
          "en": "Configures min / max."
        }
      },
      {
        "name": "minuteStep",
        "type": "number",
        "defaultValue": "5",
        "description": {
          "tr": "Bileşenin minuteStep ayarı.",
          "en": "Configures minuteStep."
        }
      },
      {
        "name": "name / locale / disabled",
        "type": "string / string / boolean",
        "defaultValue": "— / \"en\" / false",
        "description": {
          "tr": "Bileşenin name / locale / disabled ayarı.",
          "en": "Configures name / locale / disabled."
        }
      }
    ]
  },
  {
    "slug": "sweep",
    "name": "TacticalSweep",
    "category": "overlay",
    "code": "EXT-07",
    "verb": {
      "tr": "Transition",
      "en": "Transition"
    },
    "summary": {
      "tr": "Yerel görünüm geçişleri için tarama, perde ve solma animasyonları.",
      "en": "Scan, shutter and fade transitions between local views."
    },
    "description": {
      "tr": "Yerel görünüm geçişleri için tarama, perde ve solma animasyonları. Açık/koyu tema, klavye ve azaltılmış hareket tercihi desteklenir. Varyasyonları aşağıda ayrı ayrı deneyebilirsiniz.",
      "en": "Scan, shutter and fade transitions between local views. Supports light/dark themes, keyboard use and reduced motion. Compare the variations below."
    },
    "usageCode": "\"use client\";\n\nimport { useState } from \"react\";\nimport { TacticalSweep } from \"@/components/obsidian/tactical-sweep\";\n\nexport function Example() {\n  const [view, setView] = useState(\"Overview\");\n  return (\n    <div>\n      <button onClick={() => setView(view === \"Overview\" ? \"Activity\" : \"Overview\")}>Change view</button>\n      <TacticalSweep value={view} variant=\"scan\"><div>{view}</div></TacticalSweep>\n    </div>\n  );\n}",
    "props": [
      {
        "name": "value",
        "type": "string",
        "defaultValue": "required",
        "description": {
          "tr": "Bileşenin value ayarı.",
          "en": "Configures value."
        }
      },
      {
        "name": "children",
        "type": "ReactNode",
        "defaultValue": "required",
        "description": {
          "tr": "Bileşenin children ayarı.",
          "en": "Configures children."
        }
      },
      {
        "name": "variant",
        "type": "\"scan\" | \"shutter\" | \"fade\"",
        "defaultValue": "\"scan\"",
        "description": {
          "tr": "Bileşenin variant ayarı.",
          "en": "Configures variant."
        }
      },
      {
        "name": "direction",
        "type": "\"horizontal\" | \"vertical\"",
        "defaultValue": "\"horizontal\"",
        "description": {
          "tr": "Bileşenin direction ayarı.",
          "en": "Configures direction."
        }
      }
    ]
  }
];
