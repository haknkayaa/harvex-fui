"use client";

import * as React from "react";
import { Graphic, labelProps, tone, useStroke, type PrimitiveBase } from "../core/graphic";

import { SYMBOLS, type SymbolName } from "./glyphs";

/** Glyph data (SYMBOLS, SYMBOL_CATEGORIES) lives in ./glyphs so server code can read it. */
export type { SymbolName, SymbolCategory, SymbolDef } from "./glyphs";

export type SymbolVariant = "outline" | "duotone" | "filled";

// Color only meaningful geometry: explicit solid marks, one closed primary
// contour, or (for open direction/signal paths) one stronger accent stroke.
function styledGlyph(drawing: React.ReactNode, variant: SymbolVariant, accent: string, stroke: number): React.ReactNode {
  if (variant === "outline") return drawing;
  let primary = false;
  const walk = (node: React.ReactNode): React.ReactNode => {
    if (!React.isValidElement<Record<string, unknown>>(node)) return node;
    const props = node.props;
    const solid = props.fill === "currentColor";
    if (solid) return React.cloneElement(node, { fill: accent });
    const closed = ["circle", "ellipse", "rect", "polygon"].includes(String(node.type)) ||
      (node.type === "path" && typeof props.d === "string" && /[zZ]\s*$/.test(props.d));
    if (!primary && closed && props.fill == null && props.strokeDasharray == null) {
      primary = true;
      return React.cloneElement(node, { fill: accent, fillOpacity: variant === "filled" ? .62 : .24 });
    }
    return node;
  };
  // Fragments contain arrays: walk all direct children, not just the first.
  const visit = (nodes: React.ReactNode): React.ReactNode => React.Children.map(nodes, node => {
    if (React.isValidElement<Record<string, unknown>>(node) && (node.type === React.Fragment || node.type === "g")) {
      return React.cloneElement(node, {}, visit(node.props.children as React.ReactNode));
    }
    return walk(node);
  });
  const result = visit(drawing);
  if (primary) return result;
  let marked = false;
  const emphasize = (nodes: React.ReactNode): React.ReactNode => React.Children.map(nodes, node => {
    if (!React.isValidElement<Record<string, unknown>>(node)) return node;
    if (node.type === React.Fragment || node.type === "g") return React.cloneElement(node, {}, emphasize(node.props.children as React.ReactNode));
    if (!marked && node.type === "path" && node.props.stroke !== "none" && node.props.strokeDasharray == null) {
      marked = true;
      return React.cloneElement(node, { stroke: accent, strokeWidth: stroke * (variant === "filled" ? 1.8 : 1.3) });
    }
    return node;
  });
  return emphasize(result);
}

export interface TechSymbolProps extends PrimitiveBase {
  /** Optional filled geometry, with an independent theme-aware accent. */
  variant?: SymbolVariant;
  accent?: string;
  name: SymbolName | string;
  /** Centre position. */
  x: number;
  y: number;
  size?: number;
  label?: string;
  labelPosition?: "right" | "below";
}

/** Place a symbol inside any <Graphic> at (x, y). */
export function TechSymbol({ name, x, y, size = 16, label, labelPosition = "right", tone: t = "ink", weight, opacity = 1, className, variant = "outline", accent }: TechSymbolProps) {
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
        {styledGlyph(def.draw(), variant, accent ?? tone("accent"), stroke)}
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
export function SymbolGlyph({ name, size = 24, tone: t = "ink", weight, title, className, variant = "outline", accent }: { name: SymbolName | string; size?: number; title?: string; variant?: SymbolVariant; accent?: string } & PrimitiveBase) {
  return (
    <Graphic width={24} height={24} size={size} title={title ?? SYMBOLS[name]?.label} className={className} animate={false} data-icon-variant={variant}>
      <TechSymbol name={name} x={12} y={12} size={24} tone={t} weight={weight} variant={variant} accent={accent} />
    </Graphic>
  );
}
