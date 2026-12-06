import REGISTRY from "../../registry.json"

/* Facts of the registry items, read from registry.json so the docs never restate them: which stylesheets a part needs,
   and which items a kit's code imports. */
export type Item = { name: string; title: string; files: { path: string; type: string; target?: string }[]; dependencies?: string[]; registryDependencies?: string[] }
export const ITEMS: Record<string, Item> = Object.fromEntries((REGISTRY.items as Item[]).map((i) => [i.name, i]))
const BASE = "synthkit"
export const depsOf = (i: Item) => (i.registryDependencies ?? []).map((d) => d.replace(/^@synthkit\//, "")).filter((d) => d !== BASE)
/** The part's own stylesheet first, then those of the parts it is built on, each once. */
export function stylesheets(name: string, seen = new Set<string>()): string[] {
  if (seen.has(name)) return []
  seen.add(name)
  const i = ITEMS[name]
  if (!i) return []
  const own = i.files.filter((f) => f.target?.endsWith(".css")).map((f) => f.target!)
  return [...own, ...depsOf(i).flatMap((d) => stylesheets(d, seen))]
}
/** The registry items a source file imports: its parts from components/synthkit/, and sounds from lib/sounds. */
export function itemsIn(source: string): string[] {
  const names = [...source.matchAll(/from\s*"@\/(?:components\/synthkit\/([\w-]+)|lib\/(sounds))"/g)].map((m) => m[1] ?? m[2])
  return [...new Set(names)].filter((n) => ITEMS[n])
}
/** The stylesheets for several items, each once, in the order the items give them. */
export const stylesheetsFor = (names: string[]) => { const seen = new Set<string>(); return names.flatMap((n) => stylesheets(n, seen)) }
