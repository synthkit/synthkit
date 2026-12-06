import * as React from "react"
import { Related } from "@docs/related"
import { PageHead, H2, H3, P, Code, Preview, Props, Keys, Install, type Prop } from "@docs/page"
import TABLES from "virtual:props"
import { ITEMS, depsOf, stylesheets } from "@docs/registry"
import { SynthKit } from "@/lib/synthkit"
import { href, PAGES } from "@docs/nav"

/** The props every part takes, read from PartProps like every other table (virtual:props). */
export const PART: Prop[] = TABLES.Part.props

/** An example is written once, as `node`. The docs build prints that same JSX as its code (vite.config.ts,
    exampleCode), so the two can't differ. `wrap` lays the demo out without appearing in the code. Give `code` only
    when the code shown is a sketch of a larger demo. */
export type Demo = {
  node: React.ReactNode; code?: string
  /** Shows the demo at compact density. The `<SynthKit density="compact">` round it is printed in the code. */
  compact?: boolean
  /** Lays the demo out in the preview: a column, a row, a width. Layout only, so it isn't in the code. */
  wrap?: (x: React.ReactNode) => React.ReactNode
  dark?: boolean; minH?: number
  /** The demo is its own Stage: it fills the preview edge to edge (see Preview's `bleed`). */
  bleed?: boolean
}
export type Example = Demo & { title: string; text: string }

/** Prose on a part page is a plain string with two marks: `code` for a prop or value, and [words](page#anchor) for a
    link, such as [detent](glossary#detent). The lede takes neither: the search index reads it as plain text. */
export function md(s: string): React.ReactNode {
  return s.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((x, i) => {
    if (i % 2 === 0) return x
    if (x.startsWith("`")) return <code key={i}>{x.slice(1, -1)}</code>
    const [, words, to] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x)!
    const [page, anchor] = to.split("#")
    return <a key={i} href={href(page, anchor)}>{words}</a>
  })
}
export type C = {
  title: string
  /** What the part is, in one or two sentences. */
  lede: string
  /** When to use it, and what to use instead. Printed under the head, before the main demo. */
  use: string[]
  anatomy: [piece: string, what: string][]
  /** What it is built on: a Radix primitive, an element or a role. Printed as the last Accessibility bullet. */
  builtOn?: string
  /** Its registry item. The install command, the files it adds and the stylesheets to import are read from this
      item in registry.json. */
  install: string
  /** A whole file that runs as written, read from src/docs/usage/<install>.tsx with ?raw, so the type check proves it
      compiles. `file` is the name printed in the code's header, such as tempo.tsx. */
  usage: { file: string; code: string }
  main: Demo
  /** What to press, turn or type to play the main demo, in one or two sentences. Printed under it. */
  play?: string
  /** As few as make each piece clear: one demo may show several props that change the same piece. The title names
      the piece; examples in a row with the same title share one heading. The text says "Use … to …"; the code is
      exactly what's shown. */
  examples?: Example[]
  /** The component's name. Its props table is built from its types and the comments above each prop. */
  part: string;
  /** A section between Usage and Examples, for a part whose main prop needs more than one example, such as its kinds. */
  lead?: React.ReactNode
  /** More reference under the props table, such as a second component the part comes with. */
  more?: React.ReactNode
  /** The default span and the spans it supports. "flow" for a part sized by the page; none for a container. */
  spans?: [def: string, allowed: string] | "flow" | { note: string }
  /** How it moves and sounds, as bullets with real numbers: travel, spring,
      detents, sound. A part that doesn't move gives one sentence that says so. */
  behaviour: string[] | string
  /** The keys it answers to. A part that takes no focus has none, and its Keyboard section says so. */
  keys?: [string, string][]
  /** Accessibility as bullets, in this order: what a screen reader hears, then pointer and scroll input, then focus. */
  a11y: string[]
  /** The pages Related links to, by page id: two to four parts a reader weighs this one against (those `use` names
      first), then the blocks that use it. */
  related: string[]
}

/* Each part page has the same sections in the same order: the head with its install
   command, when to use it, the demo, what you need to use it (installation, usage, its kinds when it has them, the
   examples), then the reference (props and sizes, anatomy, behaviour, keyboard, accessibility) and Related. */
export function ComponentPage(c: C) {
  const t = TABLES[c.part]
  /* examples in a row with the same title sit under one heading */
  const groups: Example[][] = []
  for (const e of c.examples ?? []) { const g = groups[groups.length - 1]; if (g && g[0].title === e.title) g.push(e); else groups.push([e]) }
  return (
    <>
      <PageHead title={c.title} lede={c.lede} install={c.install} />
      <p className="-mt-4 mb-10 max-w-[62ch] text-[16px] leading-relaxed text-[var(--ink2)]">{c.use.map((u, i) => <React.Fragment key={i}>{i ? " " : ""}{md(u)}</React.Fragment>)}</p>
      <Preview code={codeOf(c.main)} dark={c.main.dark} minH={c.main.minH} bleed={c.main.bleed}>{show(c.main)}</Preview>
      {c.play && <p className="mb-10 mt-3 max-w-[62ch] text-[16px] leading-relaxed text-[var(--ink2)]">{md(c.play)}</p>}
      <H2 id="installation">Installation</H2>
      <Install name={c.install} />
      <Installs name={c.install} />
      <H2 id="usage">Usage</H2>
      <Code file={c.usage.file}>{c.usage.code.trimEnd()}</Code>
      {c.lead}
      {c.examples && (
        <>
          <H2 id="examples">Examples</H2>
          {groups.map((g) => (
            <div key={g[0].title}>
              <H3 id={slug(g[0].title)}>{g[0].title}</H3>
              {g.map((e, i) => <React.Fragment key={i}><P>{md(e.text)}</P><Preview code={codeOf(e)} dark={e.dark} minH={e.minH ?? 180} bleed={e.bleed}>{show(e)}</Preview></React.Fragment>)}
            </div>
          ))}
        </>
      )}
      <H2 id="props">Props</H2>
      <Props rows={t.props} />
      {t.shared.length > 0 && <SharedLine names={t.shared} />}
      {(t.shared.includes("material") || t.props.some(([n]) => n === "material")) && (
        <P>The finishes and colours, and how a part gets its surface, are on <a href={href("materials")}>Materials and colour</a>.</P>
      )}
      <H3 id="sizes">Sizes</H3>
      <Sizes spans={c.spans} />
      {c.more}
      <H2 id="anatomy">Anatomy</H2>
      <Anatomy rows={c.anatomy} />
      <H2 id="behaviour">Behaviour</H2>
      {typeof c.behaviour === "string" ? <P>{md(c.behaviour)}</P> : <Bullets items={c.behaviour} />}
      <P>The rules that parts share are on <a href={href("behaviour")}>Behaviour and accessibility</a>.</P>
      <H2 id="keyboard">Keyboard</H2>
      {c.keys ? <Keys rows={c.keys} /> : <P>It takes no focus, so no key acts on it.</P>}
      <H2 id="accessibility">Accessibility</H2>
      <Bullets items={c.builtOn ? [...c.a11y, `Built on ${c.builtOn}.`] : c.a11y} />
      <H2 id="related">Related</H2>
      <Related ids={c.related} />
    </>
  )
}

/* ---------- Installation, read from registry.json ----------
   What a part's install adds and which stylesheets it needs are facts of its registry item, so the page reads them
   there rather than restating them. A part built on another (Encoder on Dial) needs that part's stylesheet too. */
const fileName = (path: string) => path.split("/").pop()!
function Installs({ name }: { name: string }) {
  const i = ITEMS[name]
  const ui = i.files.filter((f) => f.type === "registry:ui").map((f) => fileName(f.target ?? f.path))
  const css = stylesheets(name)
  const own = i.files.filter((f) => f.target?.endsWith(".css")).map((f) => fileName(f.target!))
  const parts = depsOf(i).map((d) => ITEMS[d].title)
  const npm = i.dependencies ?? []
  const list = (xs: React.ReactNode[]) => xs.map((x, k) => <React.Fragment key={k}>{k ? (k === xs.length - 1 ? " and " : ", ") : ""}{x}</React.Fragment>)
  return (
    <>
      <P>
        This adds <code>{ui[0]}</code>{ui.length > 1 ? ` and ${ui.length - 1} more files` : ""} to <code>components/synthkit/</code>
        {own.length > 0 && <>, and <code>{own[0]}</code> to <code>styles/synthkit/</code></>}.
        {parts.length > 0 && <> It also adds {list(parts)}, which it is built on.</>}
        {npm.length > 0 && <> It installs {list(npm.map((d) => <code key={d}>{d}</code>))} from npm.</>}
      </P>
      {css.length > 0 ? (
        <>
          <P>Import {css.length > 1 ? "these stylesheets" : "its stylesheet"} after the base theme.</P>
          <Code lang="css" file="globals.css">{["@import \"tailwindcss\";", "@import \"../styles/synthkit.css\";", ...css.map((f) => `@import "../${f}";`)].join("\n")}</Code>
        </>
      ) : <P>It has no stylesheet of its own. The base theme draws it.</P>}
      <P>For a first install, set up the registry on <a href={href("installation", "registry")}>Installation</a>.</P>
    </>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="my-3 max-w-[66ch] list-disc space-y-1.5 pl-5 text-[17px] leading-relaxed text-[var(--body)] marker:text-[var(--ink2)]">
      {items.map((x, i) => <li key={i}>{md(x)}</li>)}
    </ul>
  )
}

/* A demo as drawn and as printed. Compact density changes what you see, so it is in both. */
const show = (d: Demo) => { const x = d.wrap ? d.wrap(d.node) : d.node; return d.compact ? <SynthKit density="compact">{x}</SynthKit> : x }
const codeOf = (d: Demo) => (d.compact ? `<SynthKit density="compact">\n${d.code!.replace(/^/gm, "  ")}\n</SynthKit>` : d.code!)
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

/** The named pieces of a part, in the words the rest of the docs use for them. */
function Anatomy({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="m-0 my-3 grid max-w-[66ch] gap-x-8 gap-y-2.5 sm:grid-cols-[150px_1fr]">
      {rows.map(([p, w]) => (
        <React.Fragment key={p}>
          <dt className="font-semibold text-[var(--ink)]">{p}</dt>
          <dd className="m-0 text-[17px] leading-relaxed text-[var(--body)]">{md(w)}</dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

/** The props every part takes live on one page; each part page names the ones it takes and links there. */
function SharedLine({ names }: { names: string[] }) {
  const list = names.map((n, i) => <React.Fragment key={n}>{i ? (i === names.length - 1 ? " and " : ", ") : ""}<code>{n}</code></React.Fragment>)
  return <P>It also takes the <a href={href("shared-props")}>shared props</a> {list}.</P>
}

function Sizes({ spans }: { spans: C["spans"] }) {
  if (spans === "flow") return <P>It sits in the page flow and takes the width of its container. It takes no <code>span</code> or <code>at</code>.</P>
  if (!spans) return <P>It is a container. Set its size in cells with <code>cols</code> and <code>rows</code>, and the parts inside it take those cells.</P>
  if (!Array.isArray(spans)) return <P>{md(spans.note)}</P>
  return <P>Default <code>{spans[0]}</code>. {md(spans[1])}</P>
}
