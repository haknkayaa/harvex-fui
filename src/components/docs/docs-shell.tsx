import { atlasEntries, ATLAS_CATEGORIES } from "@/lib/atlas";
import { DocToc, DocsShellClient, type DocsShellProps } from "./docs-shell-client";

export { PageFrame } from "./docs-shell-client";
export type { TocItem } from "./docs-shell-client";

const graphics = atlasEntries.map(({ slug, name, category, summary }) => ({ slug, name, category, summary }));
const graphicCategories = ATLAS_CATEGORIES.filter((c) => graphics.some((g) => g.category === c.id));

export function DocsLayoutShell(props: Omit<DocsShellProps, "graphics" | "graphicCategories">) {
  return <DocsShellClient {...props} graphics={graphics} graphicCategories={graphicCategories} />;
}

export function DocsShell({ children, toc = [] }: Omit<DocsShellProps, "graphics" | "graphicCategories">) {
  return <><DocToc items={toc} />{children}</>;
}
