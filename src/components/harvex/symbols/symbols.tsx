"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke, type PrimitiveBase } from "../core/graphic";

import { SYMBOLS, type SymbolName } from "./glyphs";

/** Glyph data (SYMBOLS, SYMBOL_CATEGORIES) lives in ./glyphs so server code can read it. */
export type { SymbolName, SymbolCategory, SymbolDef } from "./glyphs";

export interface TechSymbolProps extends PrimitiveBase {
  name: SymbolName | string;
  /** Centre position. */
  x: number;
  y: number;
  size?: number;
  label?: string;
  labelPosition?: "right" | "below";
}

/** Place a symbol inside any <Graphic> at (x, y). */
export function TechSymbol({ name, x, y, size = 16, label, labelPosition = "right", tone: t = "ink", weight, opacity = 1, className }: TechSymbolProps) {
  const sw = useStroke();
  const def = SYMBOLS[name];
  if (!def) return null;
  const k = size / 24;
  // Keep symbol strokes visually constant regardless of size.
  const stroke = sw(weight, "light") / k;
  return (
    <g className={className} opacity={opacity}>
      <g
        transform={`translate(${x - size / 2} ${y - size / 2}) scale(${k})`}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="square"
        strokeLinejoin="miter"
        style={{ color: tone(t) }}
      >
        {def.draw()}
      </g>
      {label && (
        <text
          x={labelPosition === "right" ? x + size / 2 + 4 : x}
          y={labelPosition === "right" ? y : y + size / 2 + 7}
          textAnchor={labelPosition === "right" ? "start" : "middle"}
          dominantBaseline="central"
          {...labelProps(6, "ink-2")}
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** Standalone symbol (own SVG), e.g. inline with HTML text. */
export function SymbolGlyph({ name, size = 24, tone: t = "ink", weight, title, className }: { name: SymbolName | string; size?: number; title?: string } & PrimitiveBase) {
  return (
    <Graphic width={24} height={24} size={size} title={title ?? SYMBOLS[name]?.label} className={className} animate={false}>
      <TechSymbol name={name} x={12} y={12} size={24} tone={t} weight={weight} />
    </Graphic>
  );
}
