"use client";

import * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInView, useObsReducedMotion } from "./motion";

export type PointCloudShape = "sphere" | "torus" | "terrain" | "helix" | "galaxy";
export type PointCloudAnimation = "none" | "rotate" | "scan";

export interface TacticalPointCloudProps {
  /** Geometry. Changing it morphs points from their current positions. */
  shape?: PointCloudShape;
  /**
   * Behaviour, independent of geometry:
   * - `scan`: one lidar-style acquisition sweep that settles (default)
   * - `rotate`: continuous slow orbit with a pause control
   * - `none`: static
   */
  animation?: PointCloudAnimation;
  /** Repeat the scan sweep continuously (shows a pause control). */
  loop?: boolean;
  /** Number of points. ~2–4k is a desktop budget. Ignored when `points` is set. */
  count?: number;
  /**
   * External point data: flat xyz Float32Array or [x, y, z] tuples. Points are
   * centred and scaled into view. Replaces `shape`; a new array of the same
   * length morphs from the current positions.
   */
  points?: Float32Array | [number, number, number][];
  /** Perspective (default) or orthographic projection. */
  projection?: "perspective" | "orthographic";
  /** Point size in px (default 1.4; near points grow in perspective). */
  pointSize?: number;
  /** 0 = flat alpha, 1 = strong depth falloff (default 0.8). */
  depthAttenuation?: number;
  height?: number;
  /** Allow pointer drag / arrow keys to orbit the camera. */
  interactive?: boolean;
  /** Text alternative; when omitted the canvas is treated as decorative. */
  description?: string;
  title?: string;
  code?: string;
  className?: string;
}

const TAU = Math.PI * 2;
const MORPH_MS = 900;
const SCAN_MS = 2200;
const MAX_DPR = 2;

/* -------------------------------------------------------------------------- */
/*  Geometry: every shape maps the same seeded (u, v, w) triple to xyz, so    */
/*  point i keeps a stable identity across shapes and morphs read cleanly.    */
/* -------------------------------------------------------------------------- */

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSeeds(count: number) {
  const rnd = seeded(0x0b5d1a);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = rnd();
  return seeds;
}

/** Centre and uniformly scale external points into the view volume. */
function fitPoints(src: Float32Array | [number, number, number][]): Float32Array {
  let flat: Float32Array;
  if (src instanceof Float32Array) flat = src;
  else {
    flat = new Float32Array(src.length * 3);
    src.forEach((p, i) => flat.set([p[0], p[1], p[2]], i * 3));
  }
  const n = flat.length / 3;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++) {
      const v = flat[i * 3 + k];
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
  const span = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1;
  const s = 1.84 / span;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = (flat[i * 3 + k] - (min[k] + max[k]) / 2) * s;
  return out;
}

function buildShape(shape: PointCloudShape, seeds: Float32Array, out: Float32Array) {
  const n = seeds.length / 3;
  for (let i = 0; i < n; i++) {
    const u = seeds[i * 3];
    const v = seeds[i * 3 + 1];
    const w = seeds[i * 3 + 2];
    let x = 0;
    let y = 0;
    let z = 0;
    switch (shape) {
      case "sphere": {
        const theta = u * TAU;
        const phi = Math.acos(2 * v - 1);
        const r = 0.92 + (w - 0.5) * 0.04;
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi);
        z = r * Math.sin(phi) * Math.sin(theta);
        break;
      }
      case "torus": {
        const a = u * TAU;
        const b = v * TAU;
        const R = 0.68;
        const r = 0.28 + (w - 0.5) * 0.03;
        x = (R + r * Math.cos(b)) * Math.cos(a);
        y = r * Math.sin(b);
        z = (R + r * Math.cos(b)) * Math.sin(a);
        break;
      }
      case "terrain": {
        x = u * 2 - 1;
        z = v * 2 - 1;
        const h =
          Math.sin(x * 3.1) * 0.16 +
          Math.cos(z * 2.4 + x) * 0.14 +
          Math.sin((x + z) * 5.3) * 0.05;
        y = h - 0.15 + (w - 0.5) * 0.015;
        x *= 1.05;
        z *= 1.05;
        break;
      }
      case "helix": {
        const t = u * TAU * 2.25;
        const strand = v < 0.5 ? 0 : Math.PI;
        const r = 0.46 + (w - 0.5) * 0.05;
        x = Math.cos(t + strand) * r;
        z = Math.sin(t + strand) * r;
        y = (u * 2 - 1) * 0.95;
        // Rungs between strands for a fraction of points.
        if (w > 0.86) {
          const k = (w - 0.86) / 0.14;
          x = Math.cos(t) * r * (1 - 2 * k);
          z = Math.sin(t) * r * (1 - 2 * k);
        }
        break;
      }
      case "galaxy": {
        const arm = Math.floor(v * 3);
        const d = Math.pow(u, 0.6);
        const ang = d * 5.2 + (arm * TAU) / 3 + (w - 0.5) * 0.5;
        const spread = 0.08 * (1 - d) + 0.03;
        x = Math.cos(ang) * d + (w - 0.5) * spread;
        z = Math.sin(ang) * d + (v * 3 - arm - 0.5) * spread;
        y = (w - 0.5) * 0.12 * (1 - d);
        break;
      }
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
}

const servo = (t: number) => 1 - Math.pow(1 - t, 3);

function readAccent(el: Element) {
  const v = getComputedStyle(el).getPropertyValue("--obs-accent-rgb").trim();
  const parts = v.split(/[\s,]+/).map(Number);
  return parts.length >= 3 && parts.every((p) => Number.isFinite(p))
    ? (parts.slice(0, 3) as [number, number, number])
    : ([138, 157, 176] as [number, number, number]);
}

export function TacticalPointCloud({
  shape = "sphere",
  animation = "scan",
  loop = false,
  count: countProp = 2600,
  points,
  projection = "perspective",
  pointSize = 1.4,
  depthAttenuation = 0.8,
  height = 320,
  interactive = true,
  description,
  title = "LIDAR ACQUISITION // POINT CLOUD",
  code = "PCL-01",
  className,
}: TacticalPointCloudProps) {
  const [wrapRef, inView] = useInView<HTMLDivElement>({ rootMargin: "80px" });
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useObsReducedMotion();
  const [paused, setPaused] = React.useState(false);
  const [scanPct, setScanPct] = React.useState(animation === "scan" ? 0 : 100);

  const continuous = animation === "rotate" || (animation === "scan" && loop);
  const external = React.useMemo(() => (points ? fitPoints(points) : null), [points]);
  const count = external ? external.length / 3 : countProp;

  // Mutable renderer state lives outside React state.
  const st = React.useRef({
    seeds: null as Float32Array | null,
    from: null as Float32Array | null,
    to: null as Float32Array | null,
    cur: null as Float32Array | null,
    morphStart: -1,
    yaw: 0.6,
    pitch: 0.32,
    scanStart: 0,
    scanDone: false,
    last: 0,
    elapsed: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    accent: [138, 157, 176] as [number, number, number],
    w: 0,
    h: 0,
    dpr: 1,
    dirty: true,
  });

  /* --- (Re)build buffers when the point count changes ------------------- */
  React.useEffect(() => {
    const s = st.current;
    s.seeds = buildSeeds(count);
    s.to = new Float32Array(count * 3);
    s.cur = new Float32Array(count * 3);
    s.from = new Float32Array(count * 3);
    if (external) s.to.set(external);
    else buildShape(shape, s.seeds, s.to);
    s.cur.set(s.to);
    s.morphStart = -1;
    s.dirty = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  /* --- New external data of the same length morphs in place -------------- */
  const firstExternal = React.useRef(true);
  React.useEffect(() => {
    const s = st.current;
    if (firstExternal.current) {
      firstExternal.current = false;
      return;
    }
    if (!external || !s.cur || !s.from || !s.to || s.cur.length !== external.length) return;
    s.from.set(s.cur);
    s.to.set(external);
    s.morphStart = reduced ? -1 : s.elapsed;
    if (reduced) s.cur.set(s.to);
    s.dirty = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [external]);

  /* --- Morph to a new shape from wherever points currently are ---------- */
  const firstShape = React.useRef(true);
  React.useEffect(() => {
    const s = st.current;
    if (!s.seeds || !s.cur || !s.from || !s.to) return;
    if (firstShape.current) {
      firstShape.current = false;
      return;
    }
    if (external) return;
    s.from.set(s.cur);
    buildShape(shape, s.seeds, s.to);
    s.morphStart = reduced ? -1 : s.elapsed;
    if (reduced) s.cur.set(s.to);
    s.dirty = true;
  }, [shape, reduced]);

  /* --- Restart the acquisition sweep when animation changes ------------- */
  React.useEffect(() => {
    const s = st.current;
    s.scanStart = s.elapsed;
    s.scanDone = animation !== "scan" || reduced;
    setScanPct(s.scanDone ? 100 : 0);
    s.dirty = true;
  }, [animation, loop, reduced]);

  /* --- Size, DPR and accent tracking ------------------------------------- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const s = st.current;
    const resize = () => {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      const w = wrap.clientWidth;
      const h = height;
      if (w === s.w && h === s.h && dpr === s.dpr) return;
      s.w = w;
      s.h = h;
      s.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      s.dirty = true;
    };
    resize();
    s.accent = readAccent(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const mo = new MutationObserver(() => {
      s.accent = readAccent(canvas);
      s.dirty = true;
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-theme"] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [height, wrapRef]);

  /* --- Render loop -------------------------------------------------------- */
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const s = st.current;
    let raf = 0;
    let alive = true;

    const draw = () => {
      const { cur, w, h, dpr } = s;
      if (!cur || !w) return;
      const n = cur.length / 3;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cy = Math.cos(s.yaw);
      const sy = Math.sin(s.yaw);
      const cp = Math.cos(s.pitch);
      const sp = Math.sin(s.pitch);
      const scale = Math.min(w, h) * 0.42;
      const cx0 = w / 2;
      const cy0 = h / 2;
      const camD = 3.2;

      // Scan plane in model space (top -> bottom).
      const scanning = animation === "scan" && !s.scanDone;
      const tScan = scanning ? Math.min(1, (s.elapsed - s.scanStart) / SCAN_MS) : 1;
      const planeY = 1.15 - servo(tScan) * 2.3;
      const [ar, ag, ab] = s.accent;

      ctx.fillStyle = `rgb(${ar} ${ag} ${ab})`;
      for (let i = 0; i < n; i++) {
        const x = cur[i * 3];
        const y = cur[i * 3 + 1];
        const z = cur[i * 3 + 2];
        // yaw around Y, then pitch around X
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const persp = projection === "perspective" ? camD / (camD + z2) : 1;
        const px = cx0 + x1 * scale * persp;
        const py = cy0 - y2 * scale * persp;
        const depth = (1 - z2) / 2; // ~0 far .. ~1 near

        let alpha = (1 - depthAttenuation) * 0.8 + depthAttenuation * (0.18 + depth * 0.62);
        if (scanning) {
          const dist = y - planeY;
          if (dist < -0.02) alpha *= 0.22; // not yet acquired: faint ghost
          else if (dist < 0.06) alpha = 1; // on the plane
        }
        const size = projection === "perspective" && persp > 1.05 ? pointSize * 1.43 : pointSize;
        ctx.globalAlpha = alpha;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      if (scanning) {
        // Hairline plane indicator (no glow).
        const yLine = cy0 - planeY * scale * cp;
        ctx.strokeStyle = `rgb(${ar} ${ag} ${ab} / 0.55)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, Math.round(yLine) + 0.5);
        ctx.lineTo(w, Math.round(yLine) + 0.5);
        ctx.stroke();
      }
    };

    const frame = (now: number) => {
      if (!alive) return;
      const dt = s.last ? Math.min(64, now - s.last) : 16;
      s.last = now;
      const running = inView && !document.hidden && !paused && !reduced;

      if (running) {
        s.elapsed += dt;

        // Morph interpolation
        if (s.morphStart >= 0 && s.from && s.to && s.cur) {
          const t = Math.min(1, (s.elapsed - s.morphStart) / MORPH_MS);
          const e = servo(t);
          const { from, to, cur } = s;
          for (let i = 0; i < cur.length; i++) cur[i] = from[i] + (to[i] - from[i]) * e;
          if (t >= 1) s.morphStart = -1;
          s.dirty = true;
        }

        if (animation === "rotate" && !s.dragging) {
          s.yaw += dt * 0.00022;
          s.dirty = true;
        }

        if (animation === "scan" && !s.scanDone) {
          const t = (s.elapsed - s.scanStart) / SCAN_MS;
          if (t >= 1) {
            if (loop) {
              s.scanStart = s.elapsed;
            } else {
              s.scanDone = true;
              setScanPct(100);
            }
          } else if (Math.round(t * 20) !== Math.round(((s.elapsed - dt - s.scanStart) / SCAN_MS) * 20)) {
            setScanPct(Math.round(t * 100));
          }
          s.dirty = true;
        }
      } else if (reduced && s.morphStart >= 0 && s.cur && s.to) {
        s.cur.set(s.to);
        s.morphStart = -1;
        s.dirty = true;
      }

      if (s.dirty) {
        draw();
        s.dirty = false;
      }
      raf = requestAnimationFrame(frame);
    };

    s.last = 0;
    s.dirty = true;
    raf = requestAnimationFrame(frame);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [animation, loop, inView, paused, reduced, projection, pointSize, depthAttenuation]);

  /* --- Orbit controls ------------------------------------------------------ */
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
    s.yaw += (e.clientX - s.lastX) * 0.008;
    if (e.pointerType !== "touch") {
      s.pitch = Math.max(-1.2, Math.min(1.2, s.pitch + (e.clientY - s.lastY) * 0.006));
    }
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.dirty = true;
  };
  const endDrag = () => {
    st.current.dragging = false;
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!interactive) return;
    const s = st.current;
    const step = 0.12;
    if (e.key === "ArrowLeft") s.yaw -= step;
    else if (e.key === "ArrowRight") s.yaw += step;
    else if (e.key === "ArrowUp") s.pitch = Math.max(-1.2, s.pitch - step);
    else if (e.key === "ArrowDown") s.pitch = Math.min(1.2, s.pitch + step);
    else return;
    e.preventDefault();
    s.dirty = true;
  };
  const reset = () => {
    const s = st.current;
    s.yaw = 0.6;
    s.pitch = 0.32;
    if (animation === "scan") {
      s.scanStart = s.elapsed;
      s.scanDone = reduced;
      setScanPct(reduced ? 100 : 0);
    }
    s.dirty = true;
  };

  return (
    <div className={cn("w-full min-w-0 border border-[var(--obs-ink)]/12 bg-[var(--obs-surface)]", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--obs-ink)]/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="text-[var(--obs-text-muted)]">{title}</span>
        <div className="flex items-center gap-2">
          <span className="obs-tabular text-[var(--obs-text-dim)]">
            {animation === "scan" && !loop ? `ACQ ${String(scanPct).padStart(3, "0")}%` : code}
          </span>
          {continuous && !reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume animation" : "Pause animation"}
              aria-pressed={paused}
              className="flex h-6 w-6 items-center justify-center border border-[var(--obs-ink)]/12 text-[var(--obs-text-muted)] transition-colors hover:border-[var(--obs-ink)]/30 hover:text-[var(--obs-text)]"
            >
              {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
          )}
          {interactive && (
            <button
              type="button"
              onClick={reset}
              aria-label="Reset view"
              className="flex h-6 w-6 items-center justify-center border border-[var(--obs-ink)]/12 text-[var(--obs-text-muted)] transition-colors hover:border-[var(--obs-ink)]/30 hover:text-[var(--obs-text)]"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={wrapRef}
        className={cn("relative w-full outline-none focus-visible:ring-1 focus-visible:ring-[var(--obs-accent)]", interactive && "cursor-grab active:cursor-grabbing")}
        style={{ height, touchAction: "pan-y" }}
        tabIndex={interactive ? 0 : undefined}
        role={description ? "img" : undefined}
        aria-label={description}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        {/* Static drafting grid as the deterministic placeholder (no layout shift). */}
        <div className="obs-grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block" />
        <span className="pointer-events-none absolute bottom-2 left-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--obs-text-dim)]">
          {external ? "external" : shape} · {count.toLocaleString("en-US")} PTS{projection === "orthographic" ? " · ORTHO" : ""}
        </span>
      </div>
    </div>
  );
}
