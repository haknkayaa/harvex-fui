import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

test("registry items include every local import", () => {
  const dir = path.resolve("public/r");
  for (const name of fs.readdirSync(dir).filter((name) => name.endsWith(".json") && name !== "graphics-index.json")) {
    const item = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    const files = new Set<string>(item.files.map((file: { path: string }) => file.path));
    for (const file of item.files) {
      for (const match of file.content.matchAll(/(?:import|export)[^"']*?from\s+["']([^"']+)["']/g)) {
        const spec = match[1];
        if (!spec.startsWith("@/") && !spec.startsWith(".")) continue;
        const base = spec.startsWith("@/") ? spec.slice(2) : path.posix.normalize(path.posix.join(path.posix.dirname(file.path), spec));
        expect([base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].some((candidate) => files.has(candidate)), `${name}: ${file.path} imports ${spec}`).toBe(true);
      }
    }
  }
});
