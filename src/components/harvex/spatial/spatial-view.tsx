"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useInView, useObsReducedMotion } from "../../obsidian/motion";
import {
  DEFAULT_CAMERA,
  DEFAULT_PALETTE,
  renderScene,
  resolvePalette,
  type CameraState,
  type Palette,
  type Projection,
  type SpatialScene,
} from "./engine";

export interface SpatialViewProps {
  /** Scene to draw. Keep it referentially stable (useMemo). */
  scene: SpatialScene;
  /** Height in px; width is fluid. */
  height?: number;
  /** Initial camera. */
  camera?: Partial<Omit<CameraState, "projection">>;
  projection?: Projection;
  /** Continuous orbit in radians per second (0 = off). */
  autoRotate?: number;
  /** Pointer drag / wheel zoom / arrow keys. */
  interactive?: boolean;
  /** Base point size in px. */
  pointSize?: number;
  /** 0 = flat, 1 = strong depth falloff. */
  depthAttenuation?: number;
  /** Render budget across point layers. */
  maxPoints?: number;
  monochrome?: boolean;
  /** Accent override (any CSS colour). */
  accent?: string;
  /** Enable simulation / orbit motion (still gated by reduced motion + FX toggle). */
  animate?: boolean;
  /** Corner readout of camera and point count; a string adds a title. */
  hud?: boolean | string;
  /** Accessible description; when omitted the canvas is decorative. */
  description?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Absolutely-positioned overlay (SVG/HTML annotations). */
  children?: React.ReactNode;
}

const MAX_DPR = 2;

/**
 * Transparent, frameless canvas viewport for spatial scenes. Drawing happens
 * only in effects (no hydration mismatch); the loop runs only while there is
 * motion, the view is on screen, and the tab is visible.
 */
export function SpatialView({
  scene,
  height = 320,
  camera,
  projection = "perspective",
  autoRotate = 0,
  interactive = true,
  pointSize = 1.5,
  depthAttenuation = 0.7,
  maxPoints = 16000,
  monochrome = false,
  accent,
  animate = true,
  hud = false,
  description,
  className,
  style,
  children,
}: SpatialViewProps) {
  const [wrapRef, inView] = useInView<HTMLDivElement>({ rootMargin: "80px" });
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const hudRef = React.useRef<HTMLSpanElement>(null);
  const reduced = useObsReducedMotion();
  const motion = animate && !reduced;

  const st = React.useRef({
    cam: { ...DEFAULT_CAMERA, ...camera, projection } as CameraState,
    palette: DEFAULT_PALETTE as Palette,
    w: 0,
    h: 0,
    dpr: 1,
    dirty: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
    t: 0,
    last: 0,
  });

  const requestDraw = React.useRef<() => void>(() => {});
  const invalidate = React.useCallback(() => { st.current.dirty = true; requestDraw.current(); }, []);

  // Projection can change without resetting the orbit.
  React.useEffect(() => {
    st.current.cam.projection = projection;
    invalidate();
  }, [projection, invalidate]);

  /* --- Size, DPR, palette ------------------------------------------------- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const s = st.current;
    const resize = () => {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      const w = wrap.clientWidth;
      if (w === s.w && height === s.h && dpr === s.dpr) return;
      s.w = w;
      s.h = height;
      s.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${height}px`;
      invalidate();
    };
    resize();
    const readPalette = () => {
      s.palette = resolvePalette(wrap, { accent, monochrome });
      invalidate();
    };
    readPalette();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const mo = new MutationObserver(readPalette);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-theme"] });
    for (let ancestor = wrap.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor.hasAttribute("data-harvex-theme")) mo.observe(ancestor, { attributes: true, attributeFilter: ["style", "data-harvex-theme"] });
    }
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [height, wrapRef, accent, monochrome, invalidate]);

  /* --- Static frame for a new scene when motion is off -------------------- */
  React.useEffect(() => {
    const s = st.current;
    if (!motion) scene.update?.(scene.staticTime ?? 0, 0);
    else scene.update?.(s.t, 0);
    invalidate();
  }, [scene, motion, invalidate]);

  /* --- Render loop -------------------------------------------------------- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const s = st.current;
    let raf = 0;
    let alive = true;
    const opts = { pointSize, depthAttenuation, maxPoints };

    const draw = () => {
      if (!s.w) return;
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      const stats = renderScene(ctx, scene, s.cam, s.w, s.h, { palette: s.palette, ...opts });
      if (hudRef.current) {
        const deg = (r: number) => String(Math.round((((r * 180) / Math.PI) % 360 + 360) % 360)).padStart(3, "0");
        const count = stats.points ? `${stats.points.toLocaleString("en-US")} PTS` : `${stats.segments.toLocaleString("en-US")} SEG`;
        hudRef.current.textContent = `YAW ${deg(s.cam.yaw)}° · PITCH ${deg(s.cam.pitch)}° · ×${s.cam.zoom.toFixed(2)} · ${count}`;
      }
    };

    const running = () => motion && inView && !document.hidden && (Boolean(scene.update) || autoRotate !== 0);
    const schedule = () => {
      if (alive && !raf && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const frame = (now: number) => {
      raf = 0;
      if (!alive || document.hidden) return;
      const dt = s.last ? Math.min(64, now - s.last) : 16;
      s.last = now;
      if (running()) {
        if (scene.update) {
          s.t += dt;
          scene.update(s.t, dt);
          s.dirty = true;
        }
        if (autoRotate && !s.dragging) {
          s.cam.yaw += (autoRotate * dt) / 1000;
          s.dirty = true;
        }
      }
      if (s.dirty) {
        draw();
        s.dirty = false;
      }
      if (running()) schedule();
      else s.last = 0;
    };
    requestDraw.current = schedule;
    const visibility = () => {
      s.last = 0;
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else { s.dirty = true; schedule(); }
    };
    document.addEventListener("visibilitychange", visibility);
    s.last = 0;
    s.dirty = true;
    schedule();
    return () => {
      alive = false;
      requestDraw.current = () => {};
      document.removeEventListener("visibilitychange", visibility);
      cancelAnimationFrame(raf);
    };
  }, [scene, motion, inView, autoRotate, pointSize, depthAttenuation, maxPoints]);

  /* --- Controls ----------------------------------------------------------- */
  React.useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !interactive) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) return; // don't hijack page scroll
      e.preventDefault();
      const s = st.current;
      s.cam.zoom = Math.max(0.4, Math.min(4, s.cam.zoom * Math.exp(-e.deltaY * 0.0015)));
      invalidate();
    };
    wrap.addEventListener("wheel", onWheel, { passive: false });
    return () => wrap.removeEventListener("wheel", onWheel);
  }, [interactive, wrapRef, invalidate]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    const s = st.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.dragging) return;
    s.cam.yaw += (e.clientX - s.lastX) * 0.008;
    if (e.pointerType !== "touch") s.cam.pitch = Math.max(-1.45, Math.min(1.45, s.cam.pitch + (e.clientY - s.lastY) * 0.006));
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    invalidate();
  };
  const endDrag = () => {
    st.current.dragging = false;
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!interactive) return;
    const s = st.current;
    const step = 0.12;
    if (e.key === "ArrowLeft") s.cam.yaw -= step;
    else if (e.key === "ArrowRight") s.cam.yaw += step;
    else if (e.key === "ArrowUp") s.cam.pitch = Math.max(-1.45, s.cam.pitch - step);
    else if (e.key === "ArrowDown") s.cam.pitch = Math.min(1.45, s.cam.pitch + step);
    else if (e.key === "+" || e.key === "=") s.cam.zoom = Math.min(4, s.cam.zoom * 1.12);
    else if (e.key === "-") s.cam.zoom = Math.max(0.4, s.cam.zoom / 1.12);
    else if (e.key === "0") Object.assign(s.cam, DEFAULT_CAMERA, camera, { projection });
    else return;
    e.preventDefault();
    invalidate();
  };

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative w-full min-w-0 outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]",
        interactive && "cursor-grab active:cursor-grabbing",
        className
      )}
      style={{ height, touchAction: "pan-y", ...style }}
      tabIndex={interactive ? 0 : undefined}
      role={description ? "img" : undefined}
      aria-label={description}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block" />
      {children && <div className="pointer-events-none absolute inset-0">{children}</div>}
      {hud && (
        <div className="pointer-events-none absolute inset-x-2 top-1 flex items-start justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[#545E6C]">
          <span>{typeof hud === "string" ? hud : ""}</span>
          <span ref={hudRef} className="obs-tabular" />
        </div>
      )}
    </div>
  );
}
