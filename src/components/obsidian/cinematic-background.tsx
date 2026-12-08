"use client";

import * as React from "react";
import { useObsReducedMotion } from "./motion";

export type BackgroundVariant = "grid" | "orbital" | "signal";
export interface CinematicBackgroundProps { variant?: BackgroundVariant; animate?: boolean; speed?: number; intensity?: number; className?: string }

/** Locally scoped, deterministic SVG artwork; no canvas timer or global styles. */
export function CinematicBackground({ variant = "grid", animate = true, speed = 1, intensity = .65, className }: CinematicBackgroundProps) {
  const reduced = useObsReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g,"");
  React.useEffect(() => {
    if (!ref.current) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const motion = animate && !reduced && visible;
  const seconds = 16 / Math.max(.25, Math.min(3, Number.isFinite(speed) ? speed : 1));
  const opacity = Math.max(0, Math.min(1, Number.isFinite(intensity) ? intensity : .65));
  const routes = ["M0 80H260L330 150H660L760 250H1200","M0 390H400L470 320H800L900 420H1200","M0 230H180L250 300H530L620 210H1200"];
  return <div ref={ref} aria-hidden="true" data-harvex-background={variant} className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`} style={{opacity}}>
    <svg viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none">
      <defs><pattern id={id+"grid"} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" stroke="var(--obs-ink)" strokeOpacity=".08" strokeWidth="1"/></pattern></defs>
      <rect width="1200" height="500" fill={`url(#${id}grid)`}/>
      {variant === "grid" && <><g stroke="var(--obs-accent)" strokeOpacity=".26">{routes.map((d,i)=><path key={d} d={d} strokeDasharray={i===1?"5 8":undefined}/>)}</g>
        {routes.map((d,i)=><circle key={d} cx={motion?0:[260,400,180][i]} cy={motion?0:[80,390,230][i]} r="3.5" fill="var(--obs-accent)">{motion && <animateMotion dur={`${seconds+i*2}s`} path={d} repeatCount="indefinite" begin={`-${i*3}s`}/>}</circle>)}
        <path d="M934 36h196v108l-52 52H882V88Z" fill="var(--obs-accent)" fillOpacity=".08" stroke="var(--obs-accent)" strokeOpacity=".25"/></>}
      {variant === "orbital" && <g transform="translate(845 245)"><circle r="202" stroke="var(--obs-accent)" strokeOpacity=".3" strokeDasharray="2 9"/><circle r="170" stroke="var(--obs-ink)" strokeOpacity=".16"/><circle r="110" stroke="var(--obs-ink)" strokeOpacity=".16"/><path d="M0 0H170A170 170 0 0 0 85-147Z" fill="var(--obs-accent)" fillOpacity=".1"/><g><ellipse rx="205" ry="75" stroke="var(--obs-accent)" strokeOpacity=".6" transform="rotate(-34)"/><ellipse rx="205" ry="75" stroke="var(--obs-accent)" strokeOpacity=".3" transform="rotate(42)"/><circle cx="170" r="4" fill="var(--obs-accent)"/>{motion&&<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur={`${seconds*2}s`} repeatCount="indefinite"/>}</g></g>}
      {variant === "signal" && <><g transform="translate(630 65)" fill="var(--obs-accent)">{Array.from({length:44},(_,i)=><rect key={i} x={i*12} y={280-(Math.sin(i*.61)+1)*62-(i%5)*12} width="7" height={(Math.sin(i*.61)+1)*62+(i%5)*12+30} opacity={i%5===0?.45:.17}>{motion&&<animate attributeName="opacity" values=".15;.5;.15" dur={`${seconds*.65}s`} begin={`-${i*.18}s`} repeatCount="indefinite"/>}</rect>)}</g><path d="M600 350H1180M600 225H1180" stroke="var(--obs-ink)" strokeOpacity=".2"/></>}
      <path d="M12 50V12H50M1150 12h38v38M12 450v38h38M1150 488h38v-38" stroke="var(--obs-accent)" strokeOpacity=".55" strokeWidth="2"/>
    </svg>
  </div>;
}
