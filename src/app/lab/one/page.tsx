"use client";
import { RotationalPosition } from "@/components/harvex/instruments/rotational-position";
export default function One() {
  return <div className="obs-stage min-h-screen p-6"><RotationalPosition animate={false} size={700} angle={87.3} target={93.5} rpm={1482} /></div>;
}
