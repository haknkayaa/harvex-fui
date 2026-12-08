export const discoveryGroups = [
  {id:"actions",title:{tr:"Butonlar ve aksiyonlar",en:"Buttons & actions"}},
  {id:"forms",title:{tr:"Formlar ve girişler",en:"Forms & inputs"}},
  {id:"navigation",title:{tr:"Navigasyon",en:"Navigation"}},
  {id:"layout",title:{tr:"Yerleşim ve yüzeyler",en:"Layout & surfaces"}},
  {id:"feedback",title:{tr:"Geri bildirim ve durum",en:"Feedback & status"}},
  {id:"charts",title:{tr:"Grafikler ve veri",en:"Charts & data"}},
  {id:"instruments",title:{tr:"Göstergeler ve enstrümanlar",en:"Gauges & instruments"}},
  {id:"maps",title:{tr:"Haritalar ve coğrafya",en:"Maps & geography"}},
  {id:"motion",title:{tr:"Hero, arka plan ve hareket",en:"Heroes, backgrounds & motion"}},
  {id:"spatial",title:{tr:"3B ve uzamsal grafikler",en:"3D & spatial graphics"}},
  {id:"symbols",title:{tr:"İkonlar ve semboller",en:"Icons & symbols"}},
  {id:"geometry",title:{tr:"Geometri ve diyagramlar",en:"Geometry & diagrams"}},
] as const;
export type DiscoveryGroup = typeof discoveryGroups[number]["id"];
type Meta={slug:string;name:string;category:string;summary:{tr:string;en:string}};
export type DiscoveryEntry=Meta & {kind:"interface"|"graphic";group:DiscoveryGroup};

const uiGroups:Record<string,DiscoveryGroup>={
  button:"actions","action-button":"actions","button-group":"actions","slide-to-confirm":"actions",
  tabs:"navigation",menu:"navigation","dropdown-menu":"navigation",navigation:"navigation",search:"navigation",
  input:"forms",checkbox:"forms",select:"forms",slider:"forms",switch:"forms","date-reel":"forms",
  card:"layout",accordion:"layout",dialog:"layout",popover:"layout","schematic-divider":"layout",
  badge:"feedback",toast:"feedback","system-log":"feedback",progress:"feedback",
  "radial-reticle":"instruments","telemetry-meter":"instruments","tactical-globe":"maps","vector-schematic":"geometry","point-cloud":"spatial",
  "cinematic-background":"motion",hero:"motion",sweep:"motion",
};
const gfxGroups:Record<string,DiscoveryGroup>={radial:"instruments",symbols:"symbols",frames:"geometry",scientific:"charts",data:"charts",spatial:"spatial",particles:"motion",geo:"maps",composition:"layout",composites:"instruments"};
const gfxOverride:Record<string,DiscoveryGroup>={"system-health":"feedback","capacity-indicator":"feedback",grids:"motion","graphic-stack":"layout","orbital-data-view":"maps","circular-spectrum":"charts","radial-distribution":"charts","polar-distribution-map":"charts","radial-reticle":"instruments"};
export function discoveryEntries(ui:readonly Meta[],graphics:readonly Meta[]):DiscoveryEntry[]{
  return [...ui.map(x=>({...x,kind:"interface" as const,group:uiGroups[x.slug]??(x.category==="charts"?"charts":x.category==="form"?"forms":"layout") as DiscoveryGroup})),...graphics.map(x=>({...x,kind:"graphic" as const,group:gfxOverride[x.slug]??gfxGroups[x.category]??"geometry"}))];
}
export function discoveryHref(locale:"tr"|"en",entry:DiscoveryEntry){return `/${locale}/docs/components/${entry.kind==="graphic"?"graphics/":""}${entry.slug}`;}
export function filterDiscovery(entries:readonly DiscoveryEntry[],query:string,group:DiscoveryGroup|"all"){
  const norm=(str:string)=>str.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ı/g,"i");
  const words=norm(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter(e=>(group==="all"||e.group===group)&&words.every(w=>norm([e.slug,e.name,e.summary.en,e.summary.tr,...Object.values(discoveryGroups.find(g=>g.id===e.group)!.title)].join(" ")).includes(w)));
}
