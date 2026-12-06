#!/usr/bin/env node
/* Writes the blocks and kits into registry.json, so each installs whole by name: `npx shadcn add @synthkit/in-5`.
   Everything an item says is read from somewhere else: its title and description from its docs page's PageHead,
   and the parts and sounds it needs from its own imports. So the registry can't drift from the code or the docs.
   Run: node scripts/registry-items.mjs (writes registry.json), or with --check (fails if it is out of date). */
import fs from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const FILE = path.join(ROOT, "registry.json")

/* each item: its name (the docs page's id), its files, and its docs page */
const ITEMS = [
  { name: "keyboard", kind: "blocks", files: ["keyboard-k2.tsx"], page: "keyboard" },
  { name: "keypad", kind: "blocks", files: ["keypad.tsx"], page: "keypad" },
  { name: "pad-bank", kind: "blocks", files: ["pad-bank.tsx"], page: "pad-bank" },
  { name: "step-grid", kind: "blocks", files: ["step-grid.tsx"], page: "step-grid" },
  { name: "in-4", kind: "kits", files: ["synth.tsx"], page: "synth" },
  { name: "in-1", kind: "kits", files: ["recorder.tsx", "groove.ts"], page: "recorder" },
  { name: "in-2", kind: "kits", files: ["groovebox.tsx"], page: "groovebox" },
  { name: "in-5", kind: "kits", files: ["rubber-synth.tsx"], page: "rubber-synth" },
]

const registry = JSON.parse(fs.readFileSync(FILE, "utf8"))
const known = new Set(registry.items.map((i) => i.name))
const problems = []

const built = ITEMS.map(({ name, kind, files, page }) => {
  const srcs = files.map((f) => fs.readFileSync(path.join(ROOT, "registry/synthkit", kind, f), "utf8"))
  const head = fs.readFileSync(path.join(ROOT, "src/docs/pages", `${page}.tsx`), "utf8")
  const title = /<PageHead title="([^"]+)"/.exec(head)?.[1]
  const description = /<PageHead[^>]*lede="([^"]+)"/.exec(head)?.[1]
  if (!title || !description) problems.push(`${name}: no PageHead title and lede in src/docs/pages/${page}.tsx`)
  /* what it needs: the base, each part it imports, and the sounds if it plays them */
  const deps = new Set(["synthkit"])
  for (const src of srcs) {
    for (const m of src.matchAll(/from "@\/components\/synthkit\/([\w-]+)"/g)) deps.add(m[1])
    if (/from "@\/lib\/sounds"/.test(src)) deps.add("sounds")
    for (const m of src.matchAll(/from "(@docs\/[^"]+|@site\/[^"]+|\.\.\/[^"]+)"/g)) problems.push(`${name}: imports ${m[1]}, which isn't installed with it`)
  }
  for (const d of deps) if (!known.has(d) && !ITEMS.some((i) => i.name === d)) problems.push(`${name}: needs "${d}", which isn't a registry item`)
  return {
    name, type: "registry:block", title, description, dependencies: [],
    registryDependencies: [...deps].map((d) => `@synthkit/${d}`),
    files: files.map((f) => ({ path: `registry/synthkit/${kind}/${f}`, type: "registry:component", target: `components/synthkit/${kind}/${f}` })),
  }
})

if (problems.length) { console.error(problems.join("\n")); process.exit(1) }
/* the parts stay first, in their own order; then the blocks, then the kits */
const next = { ...registry, items: [...registry.items.filter((i) => !ITEMS.some((x) => x.name === i.name)), ...built] }
const text = JSON.stringify(next, null, 2) + "\n"
if (process.argv.includes("--check")) {
  if (text !== fs.readFileSync(FILE, "utf8")) { console.error("registry.json is out of date with the blocks and kits: run node scripts/registry-items.mjs"); process.exit(1) }
  console.log(`registry: ${built.length} blocks and kits up to date.`)
} else {
  fs.writeFileSync(FILE, text)
  console.log(`registry: wrote ${built.length} blocks and kits.`)
}
