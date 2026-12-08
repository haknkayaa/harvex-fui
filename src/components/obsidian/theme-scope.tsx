"use client";

import * as React from "react";
import { ScopedMotion } from "./motion";
import { themeVariables, type ThemeConfig } from "@/lib/theme-config";

/** Scope color tokens to a subtree without changing the document theme. */
export function HarvexThemeScope({config,children,className}:{config:ThemeConfig;children:React.ReactNode;className?:string}) {
  return <div data-harvex-theme={config.mode} data-harvex-motion={config.motion?"on":"off"} className={className} style={{...themeVariables(config),colorScheme:config.mode,background:config.background,color:config.text} as React.CSSProperties}><style>{'[data-harvex-motion="off"] *,[data-harvex-motion="off"] *::before,[data-harvex-motion="off"] *::after { animation: none !important; transition: none !important; }'}</style><ScopedMotion enabled={config.motion}>{children}</ScopedMotion></div>;
}
