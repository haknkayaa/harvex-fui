import type { ComponentDocItem } from "./docs-catalog";
export const cinematicComponents:ComponentDocItem[]=[
  {slug:"navigation",name:"TacticalNavigation",category:"core",code:"NAV-01",verb:{tr:"Gezin",en:"Navigate"},summary:{tr:"Dikey sidebar veya yatay navbar; çizgi, dolgulu ve indeksli rail varyasyonları.",en:"Vertical sidebar or horizontal navbar with line, filled and indexed rail variants."},description:{tr:"Link ve kontrollü seçim öğelerini destekleyen semantik navigasyon. Aktif öğe vurgu rengi ve dolgu ile ayırt edilir.",en:"Semantic navigation supporting links and controlled selection. Accent and fill identify the active item."},usageCode:`import { TacticalNavigation } from "@/components/obsidian/tactical-navigation";
<TacticalNavigation orientation="vertical" variant="rail" items={[
 {id:"overview",label:"Overview",href:"/overview"},
 {id:"signals",label:"Signals",href:"/signals",badge:"04"}
]} />`,props:[
    {name:"items",type:"NavigationItem[]",defaultValue:"required",description:{tr:"Link, etiket, ikon ve isteğe bağlı badge.",en:"Link, label, icon and optional badge."}},
    {name:"orientation",type:"horizontal | vertical",defaultValue:"horizontal",description:{tr:"Yerleşim yönü.",en:"Layout direction."}},
    {name:"variant",type:"line | filled | rail",defaultValue:"filled",description:{tr:"Görsel stil.",en:"Visual style."}},
    {name:"value / onValueChange",type:"string / (id: string) => void",defaultValue:"—",description:{tr:"Kontrollü seçim.",en:"Controlled selection."}}]},
  {slug:"cinematic-background",name:"CinematicBackground",category:"hud",code:"FX-01",verb:{tr:"Canlandır",en:"Animate"},summary:{tr:"Grid veri akışı, yörünge ve sinyal arka planları. Neon olmadan renkli dolgu ve hareket.",en:"Grid data flow, orbital and signal backgrounds with selective fill and motion, without neon."},description:{tr:"Dekoratif SVG katmanı. Gösterim dışına çıkınca veya azaltılmış hareket tercihi açıksa hareket durur. Relative kapsayıcı içine yerleştirin.",en:"Decorative SVG layer. Motion stops outside the viewport or with reduced-motion preference. Place in a relative container."},usageCode:`import { CinematicBackground } from "@/components/obsidian/cinematic-background";
<div className="relative h-72 overflow-hidden">
  <CinematicBackground variant="orbital" intensity={0.6} speed={1} />
  <div className="relative">Content</div>
</div>`,props:[
    {name:"variant",type:"grid | orbital | signal",defaultValue:"grid",description:{tr:"Arka plan kompozisyonu.",en:"Background composition."}},
    {name:"animate",type:"boolean",defaultValue:"true",description:{tr:"Hareketi etkinleştir.",en:"Enable animation."}},
    {name:"speed / intensity",type:"number",defaultValue:"1 / 0.65",description:{tr:"Hız ve görünürlük.",en:"Speed and opacity."}}]},
  {slug:"hero",name:"TacticalHero",category:"core",code:"LAY-01",verb:{tr:"Tanıt",en:"Introduce"},summary:{tr:"Animasyonlu teknik arka plan, metin, aksiyonlar ve sağ görsel alanla responsive hero.",en:"Responsive hero with animated technical backdrop, text, actions and optional visual."},description:{tr:"Gerçek ürün sayfaları için mat, katmanlı ve okunabilir hero bileşeni. Dekoratif hareket içerikten bağımsızdır.",en:"Matte, layered and readable hero for real product pages. Decorative motion stays independent of content."},usageCode:`import { TacticalHero } from "@/components/obsidian/tactical-hero";
<TacticalHero title="Signal intelligence"
  description="Observe your network in real time."
  background="orbital" actions={<button>Explore</button>} />`,props:[
    {name:"title / eyebrow / description",type:"string",defaultValue:"title required",description:{tr:"Başlık ve metin.",en:"Heading and description."}},
    {name:"background",type:"grid | orbital | signal",defaultValue:"orbital",description:{tr:"Arka plan stili.",en:"Background style."}},
    {name:"actions / visual",type:"ReactNode",defaultValue:"—",description:{tr:"Etkileşim ve görsel slotları.",en:"Action and visual slots."}},
    {name:"animate",type:"boolean",defaultValue:"true",description:{tr:"Arka plan hareketini aç/kapat.",en:"Enable or disable backdrop motion."}}]},
];
