"use client";

import * as React from "react";

/**
 * True when motion should be suppressed: the OS asks for reduced motion, or
 * the kit's motion toggle (`<html data-obs-motion="off">`) is off.
 * One policy for CSS and JS animation alike.
 */
const motionListeners = new Set<() => void>();
let stopMotionWatch: (() => void) | undefined;
function motionSnapshot() {
  return typeof window !== "undefined" &&
    (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.obsMotion === "off");
}
function subscribeMotion(listener: () => void) {
  motionListeners.add(listener);
  if (!stopMotionWatch) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const notify = () => motionListeners.forEach((fn) => fn());
    mq.addEventListener("change", notify);
    const observer = new MutationObserver(notify);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-obs-motion"] });
    stopMotionWatch = () => { mq.removeEventListener("change", notify); observer.disconnect(); };
  }
  return () => {
    motionListeners.delete(listener);
    if (!motionListeners.size) { stopMotionWatch?.(); stopMotionWatch = undefined; }
  };
}
/** A local override; a nested scope cannot re-enable an ancestor's disabled motion. */
const ScopedMotionOff = React.createContext(false);
export function ScopedMotion({enabled,children}:{enabled:boolean;children:React.ReactNode}) {
  const parent = React.useContext(ScopedMotionOff);
  return <ScopedMotionOff.Provider value={parent || !enabled}>{children}</ScopedMotionOff.Provider>;
}
export function useObsReducedMotion() {
  const localOff = React.useContext(ScopedMotionOff);
  const globalOff = React.useSyncExternalStore(subscribeMotion, motionSnapshot, () => false);
  return localOff || globalOff;
}

/** Tracks whether an element is on screen (used to pause ambient work offscreen). */
export function useInView<T extends Element>(options?: IntersectionObserverInit) {
  const ref = React.useRef<T>(null);
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [ref, inView] as const;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Interpolates a number toward `target`. Interruptible: a new target starts
 * from the currently displayed value. Snaps instantly under reduced motion.
 */
export function useAnimatedNumber(target: number, duration = 240, { enabled = true, fromZero = false } = {}) {
  const reduced = useObsReducedMotion();
  const active = enabled && !reduced;
  const [display, setDisplay] = React.useState(() => fromZero && enabled ? 0 : target);
  const current = React.useRef(display);
  React.useEffect(() => {
    if (!active || duration <= 0 || !Number.isFinite(target) || !Number.isFinite(current.current) || Object.is(current.current, target)) {
      current.current = target;
      setDisplay(target);
      return;
    }
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const v = t === 1 ? target : from + (target - from) * easeOut(t);
      current.current = v;
      setDisplay(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, active]);
  return active ? display : target;
}

export function useCountUp(target: number, duration = 240, enabled = true) {
  return useAnimatedNumber(target, duration, { enabled });
}

/** Counts from zero once, then interpolates value changes. */
export function useMountCountUp(target: number, duration = 600, enabled = true) {
  return useAnimatedNumber(target, duration, { enabled, fromZero: true });
}

/**
 * Inline readout that counts up once on mount and then eases between values.
 * Use where a hook can't be called (inside a list map).
 */
export function CountUp({
  value,
  duration = 600,
  format = (v: number) => String(Math.round(v)),
}: {
  value: number;
  duration?: number;
  format?: (v: number) => string;
}) {
  const v = useMountCountUp(value, duration);
  return <>{format(v)}</>;
}
