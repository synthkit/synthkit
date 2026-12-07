#!/usr/bin/env node
/* Writes the blocks and kits, and the shadcn theme (below), into registry.json, so each installs whole by name: `npx shadcn add @synthkit/in-5`.
   Everything an item says is read from somewhere else: its title and description from its docs page's PageHead,
   and the parts and sounds it needs from its own imports. So the registry can't drift from the code or the docs.
   Each also gets one stylesheet, styles/synthkit/kits/<file>.css, that imports its parts' stylesheets by paths
   relative to itself, which are the same in any project: a project imports that one line after Tailwind, in place of
   the base theme and a line a part. A stylesheet imported twice (two kits share parts) is built into the CSS once.
   Run: node scripts/registry-items.mjs (writes registry.json and the stylesheets), or with --check (fails if either
   is out of date). */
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
const stale = []
/* a part's stylesheets: its own, then those of the parts it is built on, each once (as the part pages list them) */
const cssOf = (name, seen) => {
  const item = registry.items.find((i) => i.name === name)
  if (!item || seen.has(name)) return []
  seen.add(name)
  const own = item.files.filter((f) => f.target?.endsWith(".css")).map((f) => f.target)
  return [...own, ...(item.registryDependencies ?? []).map((d) => d.replace("@synthkit/", "")).flatMap((d) => cssOf(d, seen))]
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
  /* its one stylesheet, beside the parts' own in styles/synthkit/ */
  const stem = files[0].replace(/\.tsx?$/, "")
  const seen = new Set()
  const sheets = [...deps].flatMap((d) => cssOf(d, seen))
  const cssPath = `registry/synthkit/styles/synthkit/${kind}/${stem}.css`
  /* paths from styles/synthkit/<kind>/: the base theme two folders up, each part's one up */
  const rel = (f) => (f.startsWith("styles/synthkit/") ? `../${f.slice("styles/synthkit/".length)}` : `../../${f.slice("styles/".length)}`)
  const css = `/* ${title}: the base theme and the stylesheets of every part it uses. Import this after Tailwind. */\n${sheets.map((f) => `@import "${rel(f)}";`).join("\n")}\n`
  const abs = path.join(ROOT, cssPath)
  if (CHECK) { if (!fs.existsSync(abs) || fs.readFileSync(abs, "utf8") !== css) stale.push(cssPath) }
  else { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, css) }
  return {
    name, type: "registry:block", title, description, dependencies: [],
    registryDependencies: [...deps].map((d) => `@synthkit/${d}`),
    files: [
      ...files.map((f) => ({ path: `registry/synthkit/${kind}/${f}`, type: "registry:component", target: `components/synthkit/${kind}/${f}` })),
      { path: cssPath, type: "registry:file", target: `styles/synthkit/${kind}/${stem}.css` },
    ],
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

if (problems.length) { console.error(problems.join("\n")); process.exit(1) }
/* the parts stay first, in their own order; then the blocks, then the kits */
const next = { ...registry, items: [...registry.items.filter((i) => !ITEMS.some((x) => x.name === i.name)).map((i) => (i.name === theme.name ? theme : i)), ...built] }
const text = JSON.stringify(next, null, 2) + "\n"
if (CHECK) {
  if (text !== fs.readFileSync(FILE, "utf8") || stale.length) { console.error(`Out of date with the blocks, kits and shadcn theme: ${stale.length ? stale.join(", ") + " and " : ""}registry.json. Run node scripts/registry-items.mjs`); process.exit(1) }
  console.log(`registry: ${built.length} blocks and kits and the shadcn theme up to date.`)
} else {
  fs.writeFileSync(FILE, text)
  console.log(`registry: wrote ${built.length} blocks and kits and the shadcn theme.`)
}
