"use client";

import * as React from "react";

/**
 * True when motion should be suppressed: the OS asks for reduced motion, or
 * the kit's motion toggle (`<html data-obs-motion="off">`) is off.
 * One policy for CSS and JS animation alike.
 */
export function useObsReducedMotion() {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () =>
      setReduced(mq.matches || document.documentElement.dataset.obsMotion === "off");
    read();
    mq.addEventListener("change", read);
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-obs-motion"] });
    return () => {
      mq.removeEventListener("change", read);
      mo.disconnect();
    };
  }, []);

  return reduced;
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
export function useCountUp(target: number, duration = 240) {
  const reduced = useObsReducedMotion();
  const [display, setDisplay] = React.useState(target);
  const fromRef = React.useRef(target);
  const displayRef = React.useRef(target);

  React.useEffect(() => {
    if (reduced || !Number.isFinite(target)) {
      displayRef.current = target;
      setDisplay(target);
      return;
    }
    fromRef.current = displayRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      // rAF timestamps can precede `start`; clamp so easing never extrapolates.
      const t = duration > 0 ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      const v = fromRef.current + (target - fromRef.current) * easeOut(t);
      displayRef.current = v;
      setDisplay(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduced]);

  return display;
}

/**
 * Counts up from zero once on mount (for headline readouts), then follows
 * the value with short interpolations.
 */
export function useMountCountUp(target: number, duration = 600) {
  const [started, setStarted] = React.useState(false);
  React.useEffect(() => setStarted(true), []);
  return useCountUp(started ? target : 0, started ? duration : 0);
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
