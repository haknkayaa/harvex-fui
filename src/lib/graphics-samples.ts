/**
 * Deterministic synthetic data for the graphics atlas and showcases. Every
 * generator is seeded so server and client renders agree.
 */
import { fbm2, gauss, noise1, rng } from "@/components/harvex/core/math";

export const series = (n: number, seed: number, base: number, amp: number, freq = 6) =>
  Array.from({ length: n }, (_, i) => base + amp * noise1(i / freq, seed) + amp * 0.3 * noise1(i / 1.7, seed + 9));

export function spectrum(n = 72, seed = 3) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => -62 + 40 * Math.exp(-((i - n * 0.25) ** 2) / (n * 0.6)) + 24 * Math.exp(-((i - n * 0.61) ** 2) / (n * 0.16)) + 14 * Math.exp(-((i - n * 0.82) ** 2) / (n * 0.05)) + r() * 9);
}

export function latencySamples(n = 900, seed = 5) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const base = r() < 0.82 ? gauss(r, 38, 7) : gauss(r, 66, 11);
    return Math.max(4, base);
  });
}

export function contacts(n = 140, seed = 8) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const cluster = r() < 0.32;
    return {
      bearing: cluster ? gauss(r, 128, 6) : r() * 360,
      range: cluster ? gauss(r, 31, 5) : 6 + r() * 42,
      weight: r(),
    };
  });
}

export const channelsSample = [
  { label: "BUS VOLT", values: series(90, 1, 28, 2), unit: "V", min: 22, max: 32, limit: 30.5 },
  { label: "CURRENT", values: series(90, 2, 4, 1.5), unit: "A", min: 0, max: 8 },
  { label: "TEMP", values: series(90, 3, 41, 6), unit: "°C", min: 20, max: 60 },
  { label: "SPEED", values: series(90, 4, 3.2, 0.6), unit: "krpm", min: 0, max: 5 },
];

export const diagnosticsSample = [
  { label: "COOLANT", value: 72.4, max: 110, unit: "°C", warn: 85, alarm: 98 },
  { label: "BUS LOAD", value: 61, unit: "%", warn: 80, alarm: 92 },
  { label: "VIBRATION", value: 4.6, max: 8, unit: "mm/s", warn: 4.5, alarm: 7.1 },
  { label: "PRESSURE", value: 2.1, max: 4, unit: "bar", warn: 3.2, alarm: 3.6 },
  { label: "HUMIDITY", value: 38, unit: "%RH", warn: 70, alarm: 85, digits: 0 },
];

export const subsystemsSample = [
  { label: "PWR", status: "ok" as const, load: 0.62 },
  { label: "COMMS", status: "ok" as const, load: 0.41 },
  { label: "NAV", status: "warn" as const, load: 0.86 },
  { label: "THRM", status: "ok" as const, load: 0.55 },
  { label: "STOR", status: "ok" as const, load: 0.73 },
  { label: "SENS", status: "fault" as const, load: 0.2 },
  { label: "CTRL", status: "ok" as const, load: 0.48 },
  { label: "AUX", status: "off" as const, load: 0 },
];

export const allocationsSample = [
  { label: "ARCHIVE", value: 38.2 },
  { label: "TELEMETRY", value: 21.6 },
  { label: "MODELS", value: 17.4 },
  { label: "RESERVED", value: 12, reserved: true },
];

export const orbitsSample = [
  { id: "s1", label: "LEO-14", a: 0.34, flatten: 0.5, tilt: -12, phase: 64, period: "94.6 MIN", range: "412 KM" },
  { id: "s2", label: "MEO-03", a: 0.58, flatten: 0.36, tilt: 18, phase: 212, period: "12.0 H", range: "20 180 KM" },
  { id: "s3", label: "HEO-07", a: 0.82, flatten: 0.3, tilt: -26, phase: 318, period: "11.9 H", range: "39 360 KM" },
  { id: "s4", label: "GEO-21", a: 0.97, flatten: 0.22, tilt: 4, phase: 140, period: "23.9 H", range: "35 786 KM" },
];

/** Smooth 2D scalar field (e.g. potential, elevation), row-major. */
export function field(cols: number, rows: number, seed = 2, scale = 3) {
  const out = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i / cols;
      const y = j / rows;
      out[j * cols + i] =
        fbm2(x * scale, y * scale, 4, seed) +
        0.9 * Math.exp(-((x - 0.32) ** 2 + (y - 0.4) ** 2) / 0.02) -
        0.7 * Math.exp(-((x - 0.7) ** 2 + (y - 0.62) ** 2) / 0.03);
    }
  return out;
}

/** Time × frequency power matrix (rows = time, cols = frequency), dB-ish 0–1. */
export function spectrogram(rows = 64, cols = 128, seed = 11) {
  const r = rng(seed);
  const out = new Float32Array(rows * cols);
  for (let t = 0; t < rows; t++) {
    const chirp = 0.15 + 0.6 * (t / rows) + 0.05 * Math.sin(t / 5);
    for (let f = 0; f < cols; f++) {
      const x = f / cols;
      let v = 0.08 + r() * 0.12;
      v += 0.75 * Math.exp(-((x - chirp) ** 2) / 0.0006);
      v += 0.45 * Math.exp(-((x - 0.28) ** 2) / 0.0002) * (0.6 + 0.4 * Math.sin(t / 3));
      v += 0.35 * Math.exp(-((x - 0.72) ** 2) / 0.004) * (t % 16 < 6 ? 1 : 0.1);
      out[t * cols + f] = Math.min(1, v);
    }
  }
  return out;
}

export function waveform(n: number, seed: number, harmonics: [number, number, number][] = [[1, 1, 0]], noise = 0.05) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const t = i / n;
    let v = 0;
    for (const [f, a, ph] of harmonics) v += a * Math.sin(2 * Math.PI * f * t + ph);
    return v + (r() - 0.5) * noise * 2;
  });
}

/* -------------------------------------------------------------------------- */
/*  Scientific visualization samples                                          */
/* -------------------------------------------------------------------------- */

/** Log-spaced analyzer sweep: freq (Hz) and level (dB). */
export function analyzerSweep(n = 240, seed = 21, range: [number, number] = [20, 20000]) {
  const r = rng(seed);
  const freq = Array.from({ length: n }, (_, i) => range[0] * Math.pow(range[1] / range[0], i / (n - 1)));
  const db = freq.map((f) => {
    const lf = Math.log10(f);
    return (
      -78 +
      r() * 6 +
      48 * Math.exp(-((lf - Math.log10(1000)) ** 2) / 0.0012) +
      30 * Math.exp(-((lf - Math.log10(2000)) ** 2) / 0.0012) +
      18 * Math.exp(-((lf - Math.log10(3000)) ** 2) / 0.0012) +
      22 * Math.exp(-((lf - 2.0) ** 2) / 0.08) -
      8 * (lf - 1.3)
    );
  });
  const peak = db.map((d, i) => Math.max(d, d + 3 + r() * 4 - (i % 7 === 0 ? 0 : 1)));
  return { freq, db, peak };
}

/** Successive spectra for a waterfall, newest last, values in dB. */
export function waterfallFrames(frames = 28, bins = 96, seed = 31) {
  const r = rng(seed);
  return Array.from({ length: frames }, (_, t) =>
    Array.from({ length: bins }, (_, i) => {
      const x = i / bins;
      const drift = 0.3 + 0.25 * Math.sin(t / 6);
      return -76 + r() * 7 + 52 * Math.exp(-((x - drift) ** 2) / 0.0009) + 34 * Math.exp(-((x - 0.68) ** 2) / 0.002) * (t % 9 < 5 ? 1 : 0.25) + 20 * Math.exp(-((x - 0.12) ** 2) / 0.004);
    })
  );
}

/** Calibration-style scatter with errors and a few outliers. */
export function scatterSample(n = 46, seed = 41) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const x = 2 + (i / n) * 36 + r() * 1.2;
    const out = i === 11 || i === 33;
    return { x, y: 4.2 + 0.86 * x + gauss(r, 0, 1.6) + (out ? (i === 11 ? 9 : -8) : 0), ey: 0.8 + r() * 1.4 };
  });
}

/** Symmetric correlation matrix derived from synthetic channels. */
export function correlationSample(labels = ["TEMP", "PRESS", "FLOW", "VIB", "CURR", "RPM", "HUM"], seed = 51) {
  const r = rng(seed);
  const n = 200;
  const base = Array.from({ length: n }, () => gauss(r));
  const base2 = Array.from({ length: n }, () => gauss(r));
  const mix: [number, number][] = [[0.9, 0.1], [0.7, -0.4], [-0.6, 0.5], [0.2, 0.9], [0.8, 0.3], [0.75, 0.2], [-0.5, -0.3]];
  const ch = mix.slice(0, labels.length).map(([a, b]) => base.map((v, i) => a * v + b * base2[i] + gauss(r, 0, 0.45)));
  const corr = ch.map((x) =>
    ch.map((y) => {
      const mx = x.reduce((s, v) => s + v, 0) / n;
      const my = y.reduce((s, v) => s + v, 0) / n;
      let sxy = 0, sxx = 0, syy = 0;
      for (let i = 0; i < n; i++) {
        sxy += (x[i] - mx) * (y[i] - my);
        sxx += (x[i] - mx) ** 2;
        syy += (y[i] - my) ** 2;
      }
      return sxy / Math.sqrt(sxx * syy);
    })
  );
  return { labels, matrix: corr };
}

/** Wind-rose style stacked shares (16 sectors). */
export function roseSample(seed = 61) {
  const r = rng(seed);
  const shape = (i: number) => 0.4 + Math.exp(-((((i - 10 + 16) % 16) - 0) ** 2) / 6) * 2.2 + Math.exp(-((((i - 3 + 16) % 16)) ** 2) / 3) * 0.9;
  const classes = ["0–2 m/s", "2–5 m/s", "5–8 m/s", "8–12 m/s", ">12 m/s"];
  const split = [0.3, 0.32, 0.2, 0.12, 0.06];
  return classes.map((label, k) => ({ label, values: Array.from({ length: 16 }, (_, i) => Math.round(shape(i) * split[k] * (2.6 + r()) * 10) / 10) }));
}

/* ---- Showcase generators (fork E) ------------------------------------- */

/**
 * One spectrogram row (0–1 power per frequency bin) at time step `t`:
 * a sweeping chirp, a steady tone with AM, a gated burst band and a noise floor.
 * Deterministic per (t, seed), so a rolling buffer renders identically on SSR.
 */
export function spectrogramRow(t: number, cols = 128, seed = 11) {
  const r = rng(seed * 7919 + t * 104729);
  const row = new Float32Array(cols);
  const phase = (t % 120) / 120;
  const chirp = 0.18 + 0.56 * phase + 0.03 * Math.sin(t / 5);
  const harmonic = Math.min(0.97, chirp * 1.62);
  for (let f = 0; f < cols; f++) {
    const x = f / cols;
    let v = 0.07 + r() * 0.12 + 0.05 * Math.exp(-x * 4);
    v += 0.78 * Math.exp(-((x - chirp) ** 2) / 0.00045);
    v += 0.3 * Math.exp(-((x - harmonic) ** 2) / 0.0004);
    v += 0.5 * Math.exp(-((x - 0.28) ** 2) / 0.00012) * (0.62 + 0.38 * Math.sin(t / 3));
    v += 0.36 * Math.exp(-((x - 0.73) ** 2) / 0.004) * (t % 18 < 6 ? 1 : 0.08);
    row[f] = Math.min(1, v);
  }
  return row;
}

/** Rolling spectrogram buffer: row 0 = newest (t), last row = oldest. */
export function spectrogramWindow(t: number, rows = 72, cols = 128, seed = 11) {
  const out = new Float32Array(rows * cols);
  for (let i = 0; i < rows; i++) out.set(spectrogramRow(t - i, cols, seed), i * cols);
  return out;
}

/** Clock / data / chip-select logic traces for a bus capture (0 or 1 levels). */
export function busCapture(n = 240, seed = 71) {
  const r = rng(seed);
  const bits = Array.from({ length: 32 }, () => (r() > 0.5 ? 1 : 0));
  const cs = Array.from({ length: n }, (_, i) => (i > 18 && i < n - 24 ? 0 : 1));
  const sck = Array.from({ length: n }, (_, i) => (cs[i] === 0 ? (Math.floor(i / 3) % 2) : 0));
  const mosi = Array.from({ length: n }, (_, i) => (cs[i] === 0 ? bits[Math.floor((i - 19) / 6) % 32] : 1));
  const miso = Array.from({ length: n }, (_, i) => (cs[i] === 0 ? bits[(Math.floor((i - 19) / 6) + 7) % 32] : 0));
  return { cs, sck, mosi, miso };
}
