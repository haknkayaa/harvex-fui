"use client";

import * as React from "react";
import { tone, useDefId, useStroke, type Tone } from "./graphic";

/**
 * Diagonal hatch pattern. Hatching (not colour) marks warning/limit zones so
 * graphics keep their meaning in monochrome. Returns the `url(#id)` paint.
 */
export function useHatch({
  tone: t = "ink-3",
  spacing = 3,
  angle = 45,
  weight = 0.5,
}: { tone?: Tone; spacing?: number; angle?: number; weight?: number } = {}) {
  const id = useDefId("hatch");
  const sw = useStroke();
  const def = (
    <defs>
      <pattern id={id} width={spacing} height={spacing} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
        <line x1={0} y1={0} x2={0} y2={spacing} stroke={tone(t)} strokeWidth={sw(weight)} />
      </pattern>
    </defs>
  );
  return { def, fill: `url(#${id})`, id };
}

/** Dot screen pattern (half-tone fill for areas). */
export function useDotScreen({ tone: t = "ink-3", spacing = 3, r = 0.45 }: { tone?: Tone; spacing?: number; r?: number } = {}) {
  const id = useDefId("dots");
  const def = (
    <defs>
      <pattern id={id} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
        <circle cx={spacing / 2} cy={spacing / 2} r={r} fill={tone(t)} />
      </pattern>
    </defs>
  );
  return { def, fill: `url(#${id})`, id };
}
