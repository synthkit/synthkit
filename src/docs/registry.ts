import REGISTRY from "../../registry.json"

/* Facts of the registry items, read from registry.json so the docs never restate them: what a part adds to the
   project's CSS, and which items a kit or block brings with it. */
export type Item = { name: string; title: string; files: { path: string; type: string; target?: string }[]; dependencies?: string[]; registryDependencies?: string[]; css?: Record<string, object> }
export const ITEMS: Record<string, Item> = Object.fromEntries((REGISTRY.items as Item[]).map((i) => [i.name, i]))
const BASE = "synthkit"
export const depsOf = (i: Item) => (i.registryDependencies ?? []).map((d) => d.replace(/^@synthkit\//, "")).filter((d) => d !== BASE)
/** What the item adds to the project's global CSS, as the stylesheets it imports: `["@synthkit/styles/dial.css"]`. */
export const stylesheets = (name: string): string[] => Object.keys(ITEMS[name]?.css ?? {}).map((k) => /"([^"]+)"/.exec(k)![1])
