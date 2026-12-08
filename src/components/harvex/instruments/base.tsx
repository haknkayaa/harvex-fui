"use client";

import * as React from "react";
import { Graphic, type GraphicProps } from "../core/graphic";

/** Props every composite instrument forwards to its <Graphic>. */
export type InstrumentFrameProps = Pick<
  GraphicProps,
  "size" | "fluid" | "x" | "y" | "accent" | "monochrome" | "strokeScale" | "animate" | "title" | "className" | "style"
>;

const FRAME_KEYS = ["size", "fluid", "x", "y", "accent", "monochrome", "strokeScale", "animate", "title", "className", "style"] as const;

/**
 * Builds an instrument component: the body renders *inside* its <Graphic>, so
 * hooks such as useStroke() see the instrument's own strokeScale / motion.
 * Instruments are drawn on a ~300-unit grid with 5–7 unit technical type, so
 * they display at 1.2× by default for legibility.
 */
export function defineInstrument<P extends object>(
  name: string,
  opts: { width: number; height?: number; title?: (p: P) => string },
  Body: (p: P) => React.ReactNode
) {
  function Instrument(props: P & InstrumentFrameProps) {
    const frame: Record<string, unknown> = {};
    const rest: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(props)) {
      if ((FRAME_KEYS as readonly string[]).includes(k)) frame[k] = v;
      else rest[k] = v;
    }
    const f = frame as InstrumentFrameProps;
    const body = rest as P;
    return (
      <Graphic
        width={opts.width}
        height={opts.height ?? opts.width}
        {...f}
        size={f.size ?? (f.fluid ? undefined : Math.round(opts.width * 1.2))}
        title={f.title ?? opts.title?.(body) ?? name}
      >
        <Body {...body} />
      </Graphic>
    );
  }
  Instrument.displayName = name;
  return Instrument;
}
