#!/usr/bin/env node
/* Writes the blocks and kits, and the shadcn theme (below), into registry.json, so each installs whole by name: `npx shadcn add @synthkit/in-5`.
   Everything an item says is read from somewhere else: its title and description from its docs page's PageHead,
   and the parts and sounds it needs from its own imports. So the registry can't drift from the code or the docs.
   It also writes what each item adds to the project's global CSS (its `css`, which the shadcn command writes as
   @import lines after Tailwind): the base item the typefaces and the base theme, and a part its own stylesheet if it
   has one (registry/synthkit/styles/synthkit/<part>.css). They import by package name, from @synthkit/styles
   (scripts/styles-package.mjs), which resolves the same in every project. A block or kit needs no line of its own:
   each part it brings adds its own.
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
const CHECK = process.argv.includes("--check")
/* ---------- the CSS each item adds: @import lines, by package name ---------- */
const STYLES = "@synthkit/styles"
/* the package's version, as the base item asks for it: ^0.1.0 takes 0.1.x only, so the parts copied into a project
   only ever get the stylesheets of the minor version they were written with */
const STYLES_VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, "packages/styles/package.json"), "utf8")).version
const imports = (...files) => Object.fromEntries(files.map((f) => [`@import "${STYLES}/${f}"`, {}]))
const sheetOf = (name) => fs.existsSync(path.join(ROOT, "registry/synthkit/styles/synthkit", `${name}.css`))
const withCss = (item) => {
  const { css: _, ...rest } = item
  if (item.name === "synthkit") return { ...rest, dependencies: [...(item.dependencies ?? []).filter((d) => !d.startsWith(STYLES)), `${STYLES}@^${STYLES_VERSION}`], css: imports("fonts.css", "synthkit.css") }
  if (item.type === "registry:ui" && sheetOf(item.name)) return { ...rest, css: imports(`${item.name}.css`) }
  return rest
}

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

/* ---------- the shadcn theme (@synthkit/shadcn-theme) ----------
   Sets shadcn's variables from SynthKit's tokens, written into a project's CSS by the shadcn command. Each colour is
   the token's hex, read from styles/synthkit.css, so it works in every browser Tailwind 4 does, and the shadcn command
   treats it as a colour. A value names its token, then an alpha ("carbon 12%") or a lift for each channel
   ("graphite +18"). The token names go in the item's meta, for the table on the With shadcn page. Radius and font
   stay token references, so a project that sets --sk-radius or --sk-font carries it over. */
const THEME = {
  light: {
    background: "canvas", foreground: "carbon", card: "chalk", "card-foreground": "carbon", popover: "chalk", "popover-foreground": "carbon",
    primary: "carbon", "primary-foreground": "chalk", secondary: "fog", "secondary-foreground": "carbon", muted: "fog", "muted-foreground": "gunmetal",
    accent: "fog", "accent-foreground": "carbon", destructive: "brick", border: "carbon 12%", input: "carbon 18%", ring: "active",
    "chart-1": "signal", "chart-2": "cobalt", "chart-3": "fern", "chart-4": "ochre", "chart-5": "sky",
    sidebar: "chalk", "sidebar-foreground": "carbon", "sidebar-primary": "carbon", "sidebar-primary-foreground": "chalk",
    "sidebar-accent": "fog", "sidebar-accent-foreground": "carbon", "sidebar-border": "carbon 12%", "sidebar-ring": "active",
  },
  dark: {
    background: "carbon", foreground: "chalk", card: "graphite", "card-foreground": "chalk", popover: "graphite", "popover-foreground": "chalk",
    primary: "chalk", "primary-foreground": "carbon", secondary: "graphite +18", "secondary-foreground": "chalk", muted: "graphite +18", "muted-foreground": "steel",
    accent: "graphite +18", "accent-foreground": "chalk", destructive: "brick +90 +70 +60", border: "chalk 12%", input: "chalk 18%", ring: "active",
    "chart-1": "signal", "chart-2": "sky", "chart-3": "ochre", "chart-4": "fern", "chart-5": "cobalt",
    sidebar: "graphite", "sidebar-foreground": "chalk", "sidebar-primary": "chalk", "sidebar-primary-foreground": "carbon",
    "sidebar-accent": "graphite +18", "sidebar-accent-foreground": "chalk", "sidebar-border": "chalk 12%", "sidebar-ring": "active",
  },
}
const BASE_CSS = fs.readFileSync(path.join(ROOT, "registry/synthkit/styles/synthkit.css"), "utf8")
const hexOf = (token) => {
  const m = new RegExp(`--sk-${token}:(#[0-9a-f]{6})\\b`, "i").exec(BASE_CSS)
  if (!m) throw new Error(`shadcn theme: no hex for --sk-${token} in styles/synthkit.css`)
  return m[1].toLowerCase()
}
const colourOf = (spec) => {
  const [token, ...mods] = spec.split(" ")
  let rgb = hexOf(token).slice(1).match(/../g).map((h) => parseInt(h, 16))
  let alpha = ""
  if (mods[0]?.endsWith("%")) alpha = Math.round((parseFloat(mods[0]) / 100) * 255).toString(16).padStart(2, "0")
  else if (mods.length) rgb = rgb.map((c, i) => Math.min(255, c + Number(mods[mods.length === 1 ? 0 : i])))
  return "#" + rgb.map((c) => c.toString(16).padStart(2, "0")).join("") + alpha
}
const theme = {
  name: "shadcn-theme",
  type: "registry:theme",
  title: "shadcn theme",
  description: "Sets shadcn's colours, radius and font from SynthKit's tokens, so shadcn's dialogs, menus and other screen components sit quietly beside the parts. Light and dark. It replaces the shadcn theme in your global CSS.",
  registryDependencies: ["@synthkit/synthkit"],
  cssVars: {
    theme: { "font-sans": "var(--sk-font)", "font-heading": "var(--sk-font)" },
    light: { radius: "var(--sk-radius)", ...Object.fromEntries(Object.entries(THEME.light).map(([k, v]) => [k, colourOf(v)])) },
    dark: Object.fromEntries(Object.entries(THEME.dark).map(([k, v]) => [k, colourOf(v)])),
  },
  meta: { tokens: THEME },
}

/* the command writes every import itself, so no item's description may tell a reader to import a stylesheet */
for (const i of registry.items) if (/\.css\b|@import|import (the |its )?(styles|stylesheet)/i.test(i.description ?? "")) problems.push(`${i.name}: its description tells the reader to import CSS, which the shadcn command now does`)
if (problems.length) { console.error(problems.join("\n")); process.exit(1) }
/* the parts stay first, in their own order; then the blocks, then the kits */
const next = { ...registry, items: [...registry.items.filter((i) => !ITEMS.some((x) => x.name === i.name)).map((i) => (i.name === theme.name ? theme : withCss(i))), ...built] }
const text = JSON.stringify(next, null, 2) + "\n"
if (CHECK) {
  if (text !== fs.readFileSync(FILE, "utf8")) { console.error("registry.json is out of date with the blocks, kits, stylesheets and shadcn theme. Run node scripts/registry-items.mjs"); process.exit(1) }
  console.log(`registry: ${built.length} blocks and kits, the stylesheets and the shadcn theme up to date.`)
} else {
  fs.writeFileSync(FILE, text)
  console.log(`registry: wrote ${built.length} blocks and kits, the stylesheets and the shadcn theme.`)
}
