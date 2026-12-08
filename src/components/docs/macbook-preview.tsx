import Image from "next/image";
import { ShowcaseThumbnail } from "@/components/examples/showcase-next";

/** CSS device frame: the product remains a real, readable screenshot. */
export function MacbookPreview({ slug, title, priority = false }: { slug: string; title: string; priority?: boolean }) {
  return <div className="macbook-preview relative mx-auto w-full pb-[3%]" data-device-preview={slug}>
    <div className="relative mx-auto w-[94%] rounded-t-[clamp(12px,2vw,24px)] rounded-b-lg border border-[#555b65] bg-[#17191e] p-[1.3%] pb-[2%] shadow-[0_24px_60px_-28px_rgb(0_0_0/0.5)]">
      <div className="pointer-events-none absolute left-1/2 top-[1.25%] z-10 flex h-[2.6%] w-[13%] -translate-x-1/2 items-center justify-center rounded-b-md bg-[#17191e]"><span className="h-1 w-1 rounded-full bg-[#2c3440] ring-1 ring-black/40" /></div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-[var(--obs-bg)]">
        {slug === "orbital-observatory" || slug === "sensor-fusion" ? <ShowcaseThumbnail slug={slug}/> : <>
        <Image src={`/previews/${slug}-light.png`} alt={`${title} — açık tema önizlemesi`} width={1440} height={900} priority={priority} className="device-light h-full w-full object-cover object-top" sizes="(max-width: 768px) 94vw, 60vw" />
        <Image src={`/previews/${slug}-dark.png`} alt={`${title} — koyu tema önizlemesi`} width={1440} height={900} priority={priority} className="device-dark h-full w-full object-cover object-top" sizes="(max-width: 768px) 94vw, 60vw" />
        </>}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[0.5%] text-center text-[clamp(3px,0.5vw,7px)] tracking-[0.2em] text-[#81858d]">HARVEX / STUDIO</div>
    </div>
    <div aria-hidden="true" className="absolute inset-x-0 bottom-[1%] h-[4.2%] rounded-t-[2px] rounded-b-[50%_55%] border-t border-white/40 bg-[linear-gradient(90deg,#727781,#c1c5cd_8%,#e0e3e9_50%,#a2a7b0_92%,#60656e)] shadow-[0_12px_16px_-10px_rgb(0_0_0/0.6)]"><div className="mx-auto h-[45%] w-[15%] rounded-b-md bg-[#818690]/45" /></div>
  </div>;
}
