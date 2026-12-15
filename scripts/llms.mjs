/* llms.txt and llms-full.txt: SynthKit for AI tools, in plain Markdown (https://llmstxt.org). Nothing here is written
   twice. The pages and their order come from the sidebar (src/docs/nav.tsx), each page's summary from its lede, the
   props from the comments above each prop (scripts/props.mjs), what installs what from registry.json, the values of
   each shared type and what the sound hooks return from the registry's own source, and the worked example from the
   quick start's last step. The build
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

/** The values of a string union type in a source file, in source order: `union(src, "Finish")` is its four names. */
function union(src, name) {
  const m = new RegExp(`export type ${name} =([^\\n]*(?:\\n\\s*\\|[^\\n]*)*)`).exec(src)
  return [...(m?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((x) => x[1])
}
/** The members of an object type, each with the comment above it: what a sound hook returns. */
function members(src, name) {
  const body = new RegExp(`export type ${name} = \\{\\n([\\s\\S]*?)\\n\\}`).exec(src)?.[1] ?? ""
  return [...body.matchAll(/\/\*\*([\s\S]*?)\*\/\n\s*(\w+): ([^\n]+)/g)].map((m) => [m[2], m[3], m[1].replace(/\n\s*\*?\s*/g, " ").trim()])
}

/**
 * @param {{ nav: { group: string; pages: { id: string; title: string; label?: string }[]; first?: { id: string; title: string } }[]; paths: Record<string, string> }} site
 */
export function buildLlms({ nav, paths }) {
  const registry = JSON.parse(read("registry.json"))
  const items = Object.fromEntries(registry.items.map((i) => [i.name, i]))
  const { tables } = extract()
  const url = (id) => `${SITE}${paths[id]}`
  /* every page has a Markdown version at its address plus .md (scripts/page-md.mjs), which is what agents should read */
  const md = (id) => `${url(id)}.md`
  const lede = ledeFor
  const pages = (g) => [...(g.first ? [g.first] : []), ...g.pages]
  const registryUrl = `${registry.homepage}/r/{name}.json`

  /* each part's file and what it exports, so a page names the item that installs it */
  const uiFiles = registry.items.filter((i) => i.type === "registry:ui").map((i) => ({ name: i.name, file: i.files[0].path, src: read(i.files[0].path) }))
  const itemOf = (Name) => uiFiles.find((u) => new RegExp(`export function ${Name}\\b`).test(u.src))
  /* the stylesheets an item imports in the project's CSS: the shadcn command writes these lines itself */
  const cssOf = (name) => Object.keys(items[name]?.css ?? {}).map((k) => /"([^"]+)"/.exec(k)[1])
  const add = (name) => `npx shadcn@latest add @synthkit/${name}`
  /* the parts that stand on a tile outside a Pocket: each says so in its usePart call (tile: true) */
  const tileParts = uiFiles.flatMap((u) => [...u.src.matchAll(/name: "(\w+)"[^}]*tile: true/g)].map((m) => m[1]))

  const summary = "> Hardware-grade synth controls for React: keys, knobs, faders, pads and screens that look, move and sound like real gear, for building synths, drum machines, samplers and other music machines in the browser. A shadcn registry, built on Radix and Tailwind 4. MIT licence."
  const about = [
    "SynthKit has only controls you could put your finger on. For menus, dialogs, tooltips and tables, use shadcn's own components beside it: `npx shadcn@latest add @synthkit/shadcn-theme` sets their colours, radius and font from SynthKit's tokens.",
    "Parts sit on the grid of a `Case`, each placed with `at` (column,row from 1) and sized with `span` (such as \"2x1\"), in cells. `<SynthKit>` round a region sets the material, density and sun for the parts inside it. Sound comes from the `@synthkit/sounds` item, added like a part and imported from `@/lib/sounds` (`useSynth`, `useDrums`, `useSteps`).",
    `${tileParts.join(", ")} have a body of their own and belong in a \`Pocket\`, the dark bed in the case. Written on the bare case they stand on a tile of their own material, and SynthKit warns; give one \`flush\` to set it straight on the case instead.`,
    "Parts and the sound hooks run in the browser: in Next.js's App Router, a component that uses them needs \"use client\".",
    "Build what you are asked for from parts and blocks. The kits are worked examples of how parts combine into an instrument: read their source for patterns, and install one only when someone asks for that instrument.",
  ].join("\n\n")
  const install = [
    "## Install",
    "",
    "1. Start from a React project with Tailwind 4 and the `@/*` import alias; shadcn's guide for each framework sets up both (https://ui.shadcn.com/docs/installation). On TypeScript 7, which a new Vite app has, give \`paths\` alone: it rejects the guide's \`baseUrl\`. If it doesn't use shadcn yet, run `npx shadcn@latest init -d`, which takes the default base and preset without asking. Any base works: the parts bring their own Radix.",
    "2. Add the registry to `components.json`:",
    "",
    "```json",
    JSON.stringify({ registries: { "@synthkit": registryUrl } }, null, 2),
    "```",
    "",
    `3. Add parts, blocks or kits by name, such as \`npx shadcn@latest add @synthkit/key @synthkit/dial\` or \`${add("in-5")}\`. Parts install to \`components/synthkit/\`; the base theme and shared code (\`@synthkit/synthkit\`) come with the first one. For sound, add \`@synthkit/sounds\` in the same way.`,
    "",
    "That is all. The command also installs `@synthkit/styles` from npm, which holds the stylesheets and fonts, and writes the import lines each part needs into the global CSS. Leave them as they are; there is no stylesheet or font to add by hand:",
    "",
    "```css",
    '@import "tailwindcss";',
    '@import "@synthkit/styles/fonts.css";',
    '@import "@synthkit/styles/synthkit.css";',
    '@import "@synthkit/styles/dial.css";',
    "```",
    "",
  ].join("\n")

  /* ---------- llms.txt: the index ---------- */
  const index = ["# SynthKit", "", summary, "", about, "", "Each page below links to its Markdown version: any page on synthkit.dev reads as Markdown at its address plus `.md`.", "", install]
  for (const g of nav) {
    index.push(`## ${g.group}`, "")
    for (const p of pages(g)) {
      const item = g.group === "Components" ? itemOf(p.title)?.name : items[p.id] ? p.id : undefined
      index.push(`- [${p.title}](${md(p.id)}): ${lede(p.id)}${item && g.group !== "Components" ? ` Install: \`@synthkit/${item}\`.` : ""}`)
    }
    index.push("")
  }
  index.push("## Optional", "", `- [Full reference](${SITE}/llms-full.txt): every part's props, every block and kit, and the sounds, in one file.`, "")

  /* ---------- llms-full.txt: everything needed to build ---------- */
  const full = ["# SynthKit: full reference", "", summary, "", about, "", install]
  const shared = tables.Part?.props ?? []
  full.push("## Shared props", "", `Every part takes these as well as its own, unless its section says otherwise. More: ${url("shared-props")}`, "", table(shared), "")
  /* the values of the types the props tables name, so a tool never has to guess one */
  const lib = read("registry/synthkit/lib/synthkit.tsx")
  const list = (name) => union(lib, name).map((v) => `\`${v}\``).join(", ")
  const materials = [...lib.matchAll(/^  (\w+): \{ name: "[^"]+", finish: "([^"]+)", color: "([^"]+)" \},$/gm)].map((m) => `\`${m[1]}\` (${m[2]}, ${m[3]})`).join(", ")
  const suns = Object.keys(JSON.parse(/export const SUNS = (\{[^}]+\})/.exec(lib)[1].replace(/([{,]\s*)([a-z]+):/g, '$1"$2":'))).map((v) => `\`${v}\``).join(", ")
  full.push("## Values", "", "The values of the types the tables below name.", "",
    `- \`Material\`, a finish in a colour, light to dark: ${materials}.`,
    `- \`Finish\`: ${list("Finish")}.`,
    `- \`Color\`: ${list("Color")}.`,
    `- \`Tone\`, the colour of a light: ${list("Tone")}.`,
    `- \`Density\`: ${list("Density")}.`,
    `- \`Sun\`: ${suns}, or degrees.`,
    `- \`Knob\`: ${list("Knob")}.`, "")
  /* one whole instrument: the quick start's last step, as it runs on that page */
  const step = /function Step6\(\) \{\n[\s\S]*?\n\}\n/.exec(read("src/docs/pages/quick-start.tsx"))?.[0]
  if (step) full.push("## A worked example", "", `A display, two keys and a knob in a case, playing a note. From the quick start: ${url("quick-start")}`, "", "```tsx",
    'import * as React from "react"', 'import { Case } from "@/components/synthkit/case"', 'import { Display } from "@/components/synthkit/display"', 'import { Key } from "@/components/synthkit/key"', 'import { Dial } from "@/components/synthkit/dial"', 'import { useSynth } from "@/lib/sounds"', "",
    step.replace("function Step6()", "export function Player()").trimEnd(), "```", "")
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
    full.push(`### ${p.title}`, "", lede(p.id), "", `Docs: ${md(p.id)}`, "")
    full.push("```", add(item.name), "```", "")
    const css = cssOf(item.name)
    full.push(`Import: \`import { ${[p.title, ...also].join(", ")} } from "@/components/synthkit/${item.name}"\`. Stylesheet: ${css.length ? `\`${css[0]}\`, imported by the command` : "none of its own"}.`, "")
    full.push(table(t.props), "")
    if (t.shared.length) full.push(`Also takes the shared props: ${t.shared.map((s) => `\`${s}\``).join(", ")}.`, "")
    for (const n of also) full.push(`#### ${n}`, "", table(tables[n].props), "")
  }

  for (const group of ["Blocks", "Kits"]) {
    const g = nav.find((x) => x.group === group)
    if (!g) continue
    full.push(`## ${group}`, "", group === "Kits" ? "Worked examples: finished instruments made of parts. Read one to see how parts combine; install one whole only to use or take apart that instrument." : "Ready-made groups of parts to drop into an instrument.", "")
    for (const p of g.pages) {
      const item = items[p.id]
      if (!item) continue
      const file = item.files[0]
      const src = read(file.path)
      const name = /export function (\w+)/.exec(src)?.[1]
      const parts = item.registryDependencies.map((d) => d.replace("@synthkit/", "")).filter((d) => d !== "synthkit")
      full.push(`### ${p.title}`, "", item.description, "", `Docs: ${md(p.id)}`, "", "```", add(p.id), "```", "")
      full.push(`Installs ${item.files.map((f) => `\`${f.target}\``).join(" and ")}, with ${parts.map((d) => `\`@synthkit/${d}\``).join(", ")} and their stylesheets. Use it with \`import { ${name} } from "@/${file.target.replace(/\.tsx?$/, "")}"\`.`, "")
    }
  }

  full.push("## Sounds", "", lede("basics"), "", `Docs: ${url("basics")}`, "", "```", add("sounds"), "```", "", "```tsx", 'import { useSynth, useDrums, useSteps } from "@/lib/sounds"', "```", "")
  /* each hook's settings, then what it returns: the methods a key or pad calls */
  const sounds = read("registry/synthkit/lib/sounds.ts")
  const returns = (name) => ["| Returns | Type | Description |", "| --- | --- | --- |", ...members(sounds, name).map((m) => `| \`${m[0]}\` | \`${cell(m[1])}\` | ${cell(m[2])} |`)].join("\n")
  const drums = /export const DRUMS = \[([^\]]+)\]/.exec(sounds)?.[1].replace(/"/g, "`")
  for (const [n, title, back] of [["Synth", "useSynth", "Synth"], ["Drums", "useDrums", "Drums"], ["Steps", "useSteps"]]) {
    if (!tables[n]) continue
    full.push(`### ${title}`, "", table(tables[n].props), "")
    if (back) full.push(returns(back), "")
    if (n === "Drums" && drums) full.push(`The drums: ${drums}.`, "")
    if (n === "Steps") full.push("Returns the step that sounds now, or −1 when stopped.", "")
  }

  return { index: index.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n", full: full.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n" }
}
