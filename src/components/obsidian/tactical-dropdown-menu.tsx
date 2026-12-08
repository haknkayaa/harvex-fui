"use client";
import { TacticalMenu, type TacticalMenuProps } from "./tactical-menu";

/** A focused action list; use TacticalMenu for checked choices and submenus. */
export function TacticalDropdownMenu(props: TacticalMenuProps) {
  return <TacticalMenu label="Actions" {...props} />;
}
export type TacticalDropdownMenuProps = TacticalMenuProps;
