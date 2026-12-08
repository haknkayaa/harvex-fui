export type ThemeConfig = {
  mode: "light" | "dark";
  accent: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  radius: number;
  motion: boolean;
};

export const THEME_PRESETS: Record<string, ThemeConfig> = {
  steel: { mode:"dark", accent:"#8A9DB0", background:"#090D13", surface:"#141C25", text:"#E4EDF5", muted:"#A7B4C0", border:"#34414E", radius:4, motion:true },
  cobalt: { mode:"dark", accent:"#75A9E1", background:"#081321", surface:"#111F31", text:"#E4EFFC", muted:"#A6BDD5", border:"#304C6D", radius:6, motion:true },
  amber: { mode:"dark", accent:"#D3AE6E", background:"#16120B", surface:"#262117", text:"#F1E9D9", muted:"#C4B495", border:"#52462F", radius:2, motion:true },
  jade: { mode:"dark", accent:"#81B6A2", background:"#091613", surface:"#14241F", text:"#E1F0E9", muted:"#A2BDB0", border:"#35574D", radius:4, motion:true },
  paper: { mode:"light", accent:"#3D7199", background:"#E9EFF4", surface:"#FFFFFF", text:"#1E3042", muted:"#516477", border:"#C3D0DB", radius:6, motion:true },
};
const colorKeys = ["accent","background","surface","text","muted","border"] as const;
const keys = ["mode",...colorKeys,"radius","motion"] as const;
export type ThemeFormat = "json" | "yaml";

/** The YAML format is intentionally a flat configuration mapping, not arbitrary YAML. */
export function parseThemeConfig(input: string, format: ThemeFormat): ThemeConfig {
  if (input.length > 16000) throw new Error("Configuration is too large.");
  let value: unknown;
  if (format === "json") value = JSON.parse(input);
  else {
    const fields: Record<string,unknown> = Object.create(null);
    for (const [i,line] of input.split(/\r?\n/).entries()) {
      const trimmed=line.trim();
      if (!trimmed || trimmed.startsWith("#") || trimmed==="---" || trimmed==="...") continue;
      const match=/^([a-zA-Z]+):\s*(.+?)\s*$/.exec(trimmed);
      if (!match) throw new Error(`Invalid YAML mapping at line ${i+1}.`);
      const [,key,raw]=match;
      if (Object.hasOwn(fields,key)) throw new Error(`Duplicate key: ${key}.`);
      let scalar=raw.trim();
      if (scalar.startsWith('"')) {
        const quoted=/^("(?:[^"\\]|\\.)*")(?:\s+#.*)?$/.exec(scalar);
        if (!quoted) throw new Error(`Invalid quoted value: ${key}.`);
        fields[key]=JSON.parse(quoted[1]); continue;
      }
      if (scalar.startsWith("'")) {
        const quoted=/^'([^']*)'(?:\s+#.*)?$/.exec(scalar);
        if(!quoted) throw new Error(`Invalid quoted value: ${key}.`);
        fields[key]=quoted[1]; continue;
      }
      scalar=scalar.replace(/\s+#.*$/, "").trim();
      fields[key]=scalar==="true"?true:scalar==="false"?false:/^-?\d+(\.\d+)?$/.test(scalar)?Number(scalar):scalar;
    }
    value=fields;
  }
  if (!value || typeof value!=="object" || Array.isArray(value)) throw new Error("Expected a configuration object.");
  const obj=value as Record<string,unknown>;
  for(const key of Object.keys(obj)) if (!(keys as readonly string[]).includes(key)) throw new Error(`Unknown key: ${key}.`);
  if(obj.mode!=="light" && obj.mode!=="dark") throw new Error("mode must be light or dark.");
  for(const key of colorKeys) if(typeof obj[key]!=="string" || !/^#[0-9a-fA-F]{6}$/.test(obj[key] as string)) throw new Error(`${key} must be a six-digit hex color.`);
  if(typeof obj.radius!=="number" || !Number.isFinite(obj.radius) || obj.radius<0 || obj.radius>24) throw new Error("radius must be between 0 and 24.");
  if(typeof obj.motion!=="boolean") throw new Error("motion must be true or false.");
  return Object.fromEntries(keys.map(key=>[key,obj[key]])) as ThemeConfig;
}

export function serializeThemeConfig(config:ThemeConfig,format:ThemeFormat):string {
  if(format==="json") return JSON.stringify(config,null,2);
  return keys.map(key=>`${key}: ${typeof config[key]==="string"?JSON.stringify(config[key]):config[key]}`).join("\n")+"\n";
}
export function themeVariables(config: ThemeConfig):Record<string,string> {
  const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(" ");
  return {
    "--obs-accent":config.accent,"--obs-accent-rgb":rgb(config.accent),"--obs-steel":config.accent,
    "--obs-steel-soft":`rgb(${rgb(config.accent)} / .16)`,"--obs-border-active":config.accent,
    "--obs-bg":config.background,"--obs-surface":config.surface,"--obs-surface-elevated":`color-mix(in srgb, ${config.surface} 90%, ${config.text})`,
    "--obs-surface-hover":`color-mix(in srgb, ${config.surface} 85%, ${config.accent})`,
    "--obs-text":config.text,"--obs-text-muted":config.muted,"--obs-text-dim":config.muted,
    "--obs-border":config.border,"--obs-border-strong":config.border,"--obs-ink-rgb":rgb(config.text),
    "--obs-ink":config.text,"--hx-ink":config.text,"--hx-accent":config.accent,"--hx-bg":config.background,
    "--obs-theme-scheme":config.mode,"--hx-radius":`${config.radius}px`,
    "--obs-amber":config.mode==="dark"?"#D6B26B":"#895B16",
    "--obs-crimson":config.mode==="dark"?"#D88383":"#A3343B",
    "--obs-nominal":config.mode==="dark"?"#83BFA2":"#276A4B",
    "--hx-warn":config.mode==="dark"?"#D6B26B":"#895B16",
    "--hx-alert":config.mode==="dark"?"#D88383":"#A3343B",
    "--hx-ok":config.mode==="dark"?"#83BFA2":"#276A4B",
    "--obs-nominal-soft":config.mode==="dark"?"rgb(131 191 162 / .14)":"rgb(39 106 75 / .14)",
  };
}
export function themeCSS(config:ThemeConfig):string {
  return ":root {\n  color-scheme: "+config.mode+";\n"+Object.entries(themeVariables(config)).map(([key,value])=>`  ${key}: ${value};`).join("\n")+"\n}\n";
}
export function contrastRatio(fg:string,bg:string):number {
  const luminance=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const a=luminance(fg),b=luminance(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
