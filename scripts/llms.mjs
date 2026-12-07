/* llms.txt and llms-full.txt: SynthKit for AI tools, in plain Markdown (https://llmstxt.org). Nothing here is written
   twice. The pages and their order come from the sidebar (src/docs/nav.tsx), each page's summary from its lede, the
   props from the comments above each prop (scripts/props.mjs), and what installs what from registry.json. The build
   writes both files to the site's root (vite.config.ts, llms()).
   llms.txt is the index: what SynthKit is, how to install it, and one line per page.
   llms-full.txt adds every part's props, every block and kit, and the sounds, so a tool can build without the site. */
import fs from "node:fs"
import path from "node:path"
import { extract } from "./props.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const SITE = "https://synthkit.dev"
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8")

/** A page's summary: the lede of its PageHead or part config. */
function ledeOf(id) {
  const file = path.join(ROOT, "src/docs/pages", `${id}.tsx`)
  if (!fs.existsSync(file)) return ""
  const src = fs.readFileSync(file, "utf8")
  /* a lede written as a template drops its computed parts: "SynthKit's ${n} icons" reads "SynthKit's icons" */
  const m = /lede[:=] ?"([^"]*)"/.exec(src) ?? /lede=\{`([^`]*)`\}/.exec(src)
  return (m?.[1] ?? "").replace(/\$\{[^}]*\}\s?/g, "")
}
/** The page file for a page id, where it differs (kits are named for what they are). */
const PAGE_FILE = { "in-4": "synth", "in-1": "recorder", "in-2": "groovebox", "in-5": "rubber-synth", basics: "audio-basics", components: "components" }
/** A page's lede by its id: llms.txt and each page's own <head> (vite.config.ts, routes()) read it. */
export const ledeFor = (id) => ledeOf(PAGE_FILE[id] ?? id)
const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ")
const table = (rows) => ["| Prop | Type | Default | Description |", "| --- | --- | --- | --- |", ...rows.map((r) => `| \`${r[0]}\` | \`${cell(r[1])}\` | ${r[2] === "—" ? "—" : /\s/.test(r[2]) && !/^["'`]/.test(r[2]) ? cell(r[2]) : `\`${cell(r[2])}\``} | ${cell(r[3])} |`)].join("\n")

/**
 * @param {{ nav: { group: string; pages: { id: string; title: string; label?: string }[]; first?: { id: string; title: string } }[]; paths: Record<string, string> }} site
 */
export function buildLlms({ nav, paths }) {
  const registry = JSON.parse(read("registry.json"))
  const items = Object.fromEntries(registry.items.map((i) => [i.name, i]))
  const { tables } = extract()
  const url = (id) => `${SITE}${paths[id]}`
  const lede = ledeFor
  const pages = (g) => [...(g.first ? [g.first] : []), ...g.pages]
  const registryUrl = `${registry.homepage}/r/{name}.json`
  const fonts = /https:\/\/fonts\.googleapis\.com\/css2[^"`]+/.exec(read("src/docs/pages/installation.tsx"))?.[0]

  /* each part's file and what it exports, so a page names the item that installs it */
  const uiFiles = registry.items.filter((i) => i.type === "registry:ui").map((i) => ({ name: i.name, file: i.files[0].path, src: read(i.files[0].path) }))
  const itemOf = (Name) => uiFiles.find((u) => new RegExp(`export function ${Name}\\b`).test(u.src))
  const cssOf = (name, seen = new Set()) => {
    if (seen.has(name) || !items[name]) return []
    seen.add(name)
    const own = items[name].files.filter((f) => f.target?.endsWith(".css")).map((f) => f.target)
    return [...own, ...(items[name].registryDependencies ?? []).map((d) => d.replace("@synthkit/", "")).filter((d) => d !== "synthkit").flatMap((d) => cssOf(d, seen))]
  }
  const add = (name) => `npx shadcn@latest add @synthkit/${name}`

  const summary = "> Hardware-grade synth controls for React: keys, knobs, faders, pads and screens that look, move and sound like real gear, for building synths, drum machines, samplers and other music machines in the browser. A shadcn registry, built on Radix and Tailwind 4. MIT licence."
  const about = [
    "SynthKit has only controls you could put your finger on. For menus, dialogs, tooltips and tables, use shadcn's own components beside it: `npx shadcn@latest add @synthkit/shadcn-theme` sets their colours, radius and font from SynthKit's tokens.",
    "Parts sit on the grid of a `Case`, each placed with `at` (column,row from 1) and sized with `span` (such as \"2x1\"), in cells. `<SynthKit>` round a region sets the material, density and sun for the parts inside it. Sound comes from `@synthkit/sounds` (`useSynth`, `useDrums`, `useSteps`).",
    "The quickest start is a kit: install one whole, then change it.",
  ].join("\n\n")
  const install = [
    "## Install",
    "",
    "Start from a React project with Tailwind 4 and shadcn set up. Add the registry to `components.json`:",
    "",
    "```json",
    JSON.stringify({ registries: { "@synthkit": registryUrl } }, null, 2),
    "```",
    "",
    `Then add parts, blocks or kits by name, such as \`${add("in-5")}\` or \`npx shadcn@latest add @synthkit/key @synthkit/dial\`. The base theme and shared code (\`@synthkit/synthkit\`) come with the first one.`,
    "",
    "A block or kit brings one stylesheet that holds everything it needs: import `../styles/synthkit/kits/<name>.css` after Tailwind. For parts on their own, import the base theme in your global CSS after Tailwind, then one stylesheet per part. Each is named for its part (`styles/synthkit/dial.css`), and the path runs from your CSS file to the `styles` folder the command made:",
    "",
    "```css",
    '@import "tailwindcss";',
    '@import "../styles/synthkit.css";',
    '@import "../styles/synthkit/dial.css";',
    "```",
    "",
    ...(fonts ? ["Load the fonts in the page's `<head>`:", "", "```html", `<link href="${fonts}" rel="stylesheet">`, "```", ""] : []),
  ].join("\n")

  /* ---------- llms.txt: the index ---------- */
  const index = ["# SynthKit", "", summary, "", about, "", install]
  for (const g of nav) {
    index.push(`## ${g.group}`, "")
    for (const p of pages(g)) {
      const item = g.group === "Components" ? itemOf(p.title)?.name : items[p.id] ? p.id : undefined
      index.push(`- [${p.title}](${url(p.id)}): ${lede(p.id)}${item && g.group !== "Components" ? ` Install: \`@synthkit/${item}\`.` : ""}`)
    }
    index.push("")
  }
  index.push("## Optional", "", `- [Full reference](${SITE}/llms-full.txt): every part's props, every block and kit, and the sounds, in one file.`, "")

  /* ---------- llms-full.txt: everything needed to build ---------- */
  const full = ["# SynthKit: full reference", "", summary, "", about, "", install]
  const shared = tables.Part?.props ?? []
  full.push("## Shared props", "", `Every part takes these as well as its own, unless its section says otherwise. More: ${url("shared-props")}`, "", table(shared), "")
  full.push("## <SynthKit>", "", "Sets defaults for the parts inside it. A prop set on a part still wins.", "", "```tsx", 'import { SynthKit } from "@/lib/synthkit"', "```", "", table(tables.SynthKit.props), "")

  const comps = nav.find((g) => g.group === "Components")
  const withPage = new Set(comps.pages.map((p) => p.title))
  full.push("## Parts", "")
  for (const p of comps.pages) {
    const item = itemOf(p.title)
    if (!item || !tables[p.title]) continue
    /* a component in the same file with no page of its own (Pocket, in the Case's file) is listed with it */
    const also = [...item.src.matchAll(/export function (\w+)/g)].map((m) => m[1]).filter((n) => n !== p.title && !withPage.has(n) && tables[n]?.props.length)
    const t = tables[p.title]
    full.push(`### ${p.title}`, "", lede(p.id), "", `Docs: ${url(p.id)}`, "")
    full.push("```", add(item.name), "```", "")
    const css = cssOf(item.name)
    full.push(`Import: \`import { ${[p.title, ...also].join(", ")} } from "@/components/synthkit/${item.name}"\`. Stylesheets: ${css.length ? css.map((c) => `\`${c}\``).join(", ") : "none of its own"}.`, "")
    full.push(table(t.props), "")
    if (t.shared.length) full.push(`Also takes the shared props: ${t.shared.map((s) => `\`${s}\``).join(", ")}.`, "")
    for (const n of also) full.push(`#### ${n}`, "", table(tables[n].props), "")
  }

  for (const group of ["Blocks", "Kits"]) {
    const g = nav.find((x) => x.group === group)
    if (!g) continue
    full.push(`## ${group}`, "", group === "Kits" ? "Finished instruments made of parts. Install one whole, then change its file." : "Ready-made groups of parts to drop into an instrument.", "")
    for (const p of g.pages) {
      const item = items[p.id]
      if (!item) continue
      const file = item.files[0]
      const src = read(file.path)
      const name = /export function (\w+)/.exec(src)?.[1]
      const parts = item.registryDependencies.map((d) => d.replace("@synthkit/", "")).filter((d) => d !== "synthkit")
      full.push(`### ${p.title}`, "", item.description, "", `Docs: ${url(p.id)}`, "", "```", add(p.id), "```", "")
      const sheet = item.files.find((f) => f.target?.endsWith(".css"))?.target
      full.push(`Installs ${item.files.filter((f) => f !== undefined && !f.target?.endsWith(".css")).map((f) => `\`${f.target}\``).join(" and ")}, with ${parts.map((d) => `\`@synthkit/${d}\``).join(", ")}. Use it with \`import { ${name} } from "@/${file.target.replace(/\.tsx?$/, "")}"\`.`, "")
      if (sheet) full.push(`Import its one stylesheet after Tailwind. It brings the base theme and every part's stylesheet:`, "", "```css", '@import "tailwindcss";', `@import "../${sheet}";`, "```", "")
    }
  }

  full.push("## Sounds", "", lede("basics"), "", `Docs: ${url("basics")}`, "", "```", add("sounds"), "```", "", "```tsx", 'import { useSynth, useDrums, useSteps } from "@/lib/sounds"', "```", "")
  for (const [n, title] of [["Synth", "useSynth"], ["Drums", "useDrums"], ["Steps", "useSteps"]]) if (tables[n]) full.push(`### ${title}`, "", table(tables[n].props), "")

  return { index: index.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n", full: full.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n" }
}
