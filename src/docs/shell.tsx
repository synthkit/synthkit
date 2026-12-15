import * as React from "react"
import { AudioWaveform, Blocks, BookOpen, Boxes, ChevronRight, SlidersVertical, Sparkles, SquarePen, type LucideIcon } from "lucide-react"
import { NAV, SECTIONS, href, labelOf, listed, sectionOf, type Page } from "@docs/nav"
import { Mark } from "@docs/mark"
import { Full } from "@docs/full"
import { Contact } from "@docs/contact"

/* The site's frame: the header's sections, the shared sidebar, the footer and the 404. The pages themselves are in
   pages/; App.tsx routes between them. */

const GITHUB = "https://github.com/synthkit/synthkit"
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sk-active)]"
/* The sidebar's rows draw their focus ring inside the row: a group's rows sit in a box that clips what spills out of
   it (it slides open and shut), which cut an outside ring down to its top edge. */
const focusIn = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--sk-active)]"
/* Navigation motion: colours ease in, groups slide open and shut, all on one ease-out. Reduced motion turns it off. */
const ease = "ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"

/* The star count is asked for once a page load, and shared by every GitHub link on the page. */
let asked: Promise<number | undefined> | undefined
const stars = () => (asked ??= fetch("/api/stars").then((r) => r.json()).then((d: { stargazers_count?: unknown }) => (typeof d.stargazers_count === "number" ? d.stargazers_count : undefined)).catch(() => undefined))
const short = (n: number) => (n < 1000 ? String(n) : `${(n / 1000).toFixed(n < 10000 ? 1 : 0).replace(/\.0$/, "")}k`)

/** The header's link to the repository: GitHub's mark, and beside it how many stars the repository has. Until the
    count is known, or if it can't be had, the mark stands alone. */
export function GitHubLink() {
  const [n, set] = React.useState<number>()
  React.useEffect(() => { let on = true; void stars().then((v) => { if (on) set(v) }); return () => { on = false } }, [])
  return (
    <a href={GITHUB} aria-label={n === undefined ? "SynthKit on GitHub" : `SynthKit on GitHub, ${n} ${n === 1 ? "star" : "stars"}`} data-umami-event="GitHub"
      className={`flex h-[34px] min-w-[34px] items-center justify-center gap-1.5 rounded-[10px] border border-[var(--line)] text-[var(--ink2)] no-underline hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)] ${n === undefined ? "" : "px-2.5"}`}>
      <GitHubMark size={16} />
      {n !== undefined && <span className="text-[13px] font-medium tabular-nums">{short(n)}</span>}
    </a>
  )
}

export function GitHubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

/** A link's text, as wide as its heavier self, so marking the current page never shifts the text around it. A hidden
    copy at the current weight shares the cell and sets the width. */
function Steady({ children, heavy = "font-medium" }: { children: string; heavy?: string }) {
  return (
    <span className="inline-grid">
      <span className="col-start-1 row-start-1">{children}</span>
      <span aria-hidden className={`invisible col-start-1 row-start-1 h-0 overflow-hidden ${heavy}`}>{children}</span>
    </span>
  )
}

/** Each section's icon, in the header and on its heading in the sidebar, so the two read as one navigation. */
const ICON: Record<string, LucideIcon> = { Components: SlidersVertical, Blocks, Kits: Boxes, Audio: AudioWaveform, Docs: BookOpen, Editor: SquarePen, Showcase: Sparkles }

/** The header's sections, in a row from 1024px and in the Menu below it. In the row, every link has one weight and the
    current section is brighter, with a line on the header's bottom edge. In the Menu it has the sidebar's highlight. */
export function Sections({ id, stacked, onNavigate }: { id: string; stacked?: boolean; onNavigate?: () => void }) {
  const current = sectionOf(id)?.name
  return (
    <nav aria-label="Sections" className={stacked ? undefined : "h-full"}>
      <ul className={`m-0 list-none p-0 ${stacked ? "grid text-[24px]" : "flex h-full items-stretch text-[15px]"}`}>
        {SECTIONS.map((s) => {
          const on = s.name === current
          return (
            <li key={s.name}>
              <a href={href(s.to)} onClick={onNavigate} aria-current={on ? "page" : undefined}
                className={stacked
                  ? `flex items-center gap-3 whitespace-nowrap border-b border-[var(--line)] py-3.5 font-semibold tracking-[-.02em] no-underline text-[var(--ink)] ${focus}`
                  : `relative flex h-full items-center gap-[7px] whitespace-nowrap px-[15px] font-medium no-underline transition-colors duration-[180ms] ${ease} after:absolute after:inset-x-[15px] after:-bottom-px after:h-[2px] after:bg-[var(--ink)] after:transition-opacity after:duration-[180ms] ${on ? "text-[var(--ink)] after:opacity-100" : "text-[var(--ink2)] hover:text-[var(--ink)] after:opacity-0"} ${focus}`}>
                {stacked ? s.name : <Steady>{s.name}</Steady>}{s.soon && <Mark>Soon</Mark>}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/* Which groups are closed, for this visit: kept in sessionStorage, so a new visit opens them all again. One store,
   so the sidebar and the Menu agree. */
const KEY = "sk-docs-closed"
const listeners = new Set<() => void>()
let closed: string[] = (() => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? "[]") } catch { return [] } })()
function toggle(group: string) {
  closed = closed.includes(group) ? closed.filter((g) => g !== group) : [...closed, group]
  try { sessionStorage.setItem(KEY, JSON.stringify(closed)) } catch { /* private window: it lasts until reload */ }
  listeners.forEach((l) => l())
}
/** Opens a group if it is closed. Arriving on a page always shows it in the sidebar. */
function reveal(group: string) {
  if (!closed.includes(group)) return
  closed = closed.filter((g) => g !== group)
  try { sessionStorage.setItem(KEY, JSON.stringify(closed)) } catch { /* private window */ }
  listeners.forEach((l) => l())
}
function useClosed() {
  return React.useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => closed, () => closed)
}

/* The sidebar, one for Docs, Components, Blocks, Kits and Audio, pinned to the window's left edge, each section a
   heading with its icon. Only Guides and Reference open and close, sliding, not snapping, open by default; a closed
   group stays closed for the visit. Other groups list their pages straight under the heading, with no counts.
   Headings don't stick. Search sits across the top and stays put while the links scroll. Spacing is on a 4px rhythm:
   every row is 28px (a heading, a group's name, a page), 4px from a heading to its first row, 12px between groups
   and 24px between sections. Everything under a heading
   starts on the sidebar's left edge, with a group's chevron at the right end of its row; a group's row takes the
   ordinary arrow cursor, as a heading that folds, not a link. Three greys: a group's name is the lightest and smallest, pages are body text, and
   the current page is ink, semibold, on a 12% ink tint with small corners. A row under the pointer takes a third of that
   tint. A group has a little air above it, so the groups read as chunks. */
type Branch = { name: string; pages: Page[] }
/* The sidebar's five sections, in the order they are listed (and Previous and Next step through them). Blocks has a
   section of its own here, though the header counts it under Components. A section's first group (Get started) or a
   section that is one group lists its pages straight under the heading; only Guides and Reference open and close. */
const SIDEBAR: { name: string; groups: string[] }[] = [
  { name: "Docs", groups: ["Get started", "Guides", "Reference"] },
  { name: "Components", groups: ["Components"] },
  { name: "Blocks", groups: ["Blocks"] },
  { name: "Kits", groups: ["Kits"] },
  { name: "Audio", groups: ["Audio"] },
]
const TREE: { name: string; branches: Branch[] }[] = SIDEBAR.map((s) => ({
  name: s.name,
  branches: s.groups.map((name, i): Branch => {
    const g = NAV.find((g) => g.group === name)!
    return { name: i === 0 ? "" : name, pages: listed(g) }
  }),
}))

/** `follow` scrolls the current page's link into view on arrival: on in the desktop sidebar, off in the Menu, which
    opens at the top so the header's sections show first. */
export function Sidebar({ id, onNavigate, follow = true }: { id: string; onNavigate?: () => void; follow?: boolean }) {
  const shut = useClosed()
  const nav = React.useRef<HTMLElement>(null)
  /* However the page was reached (a link in the sidebar, the header, a page or the address bar), open the group that
     holds it, then bring its link into view if it is scrolled out of the sidebar. */
  React.useEffect(() => {
    const b = TREE.flatMap((s) => s.branches).find((b) => b.name && b.pages.some((p) => p.id === id))
    if (b) reveal(b.name)
    if (follow) requestAnimationFrame(() => nav.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" }))
  }, [id, follow])
  const list = (pages: Page[]) => (
    <ul className="m-0 grid list-none p-0">
      {pages.map((p) => {
        const on = p.id === id
        return (
          <li key={p.id}>
            <a href={href(p.id)} onClick={onNavigate} aria-current={on ? "page" : undefined}
              className={`flex min-h-7 items-center rounded-[6px] px-2 py-1 leading-tight no-underline transition-colors duration-100 ${ease} ${on ? `bg-[color-mix(in_oklab,var(--ink)_12%,transparent)] font-semibold text-[var(--ink)]` : "text-[var(--body)] hover:text-[var(--ink)] hover:bg-[color-mix(in_oklab,var(--ink)_4%,transparent)]"} ${focusIn}`}>
              <Steady heavy="font-semibold">{labelOf(p)}</Steady>{p.isNew && <Mark>New</Mark>}
            </a>
          </li>
        )
      })}
    </ul>
  )
  return (
    <nav ref={nav} aria-label="Documentation" className="pt-4 text-[15px]">
      {TREE.map((sec) => {
        const Icon = ICON[sec.name]
        return (
          <section key={sec.name} aria-labelledby={`sb-${sec.name.toLowerCase()}`} className="mb-6 last:mb-0">
            <h2 id={`sb-${sec.name.toLowerCase()}`} className="m-0 mb-1 flex min-h-7 items-center gap-2 px-2 text-[15px] font-semibold text-[var(--ink)]">
              {Icon && <Icon size={15} strokeWidth={1.75} aria-hidden className="shrink-0 text-[var(--ink2)]" />}{sec.name}
            </h2>
            {/* every row under the heading, a group's name and its pages alike, starts on the sidebar's left edge, in line
                with the section's icon; a group's chevron sits at the right end of its row */}
            <div className="grid">
              {sec.branches.map((b) => {
                if (!b.name) return <React.Fragment key={`${sec.name}-list`}>{list(b.pages)}</React.Fragment>
                const open = !shut.includes(b.name)
                const region = `sb-${b.name.toLowerCase().replace(/\s+/g, "-")}`
                return (
                  <div key={b.name} className="mt-3 first:mt-0">
                    <button type="button" aria-expanded={open} aria-controls={region} onClick={() => toggle(b.name)}
                      className={`group flex min-h-7 w-full cursor-default items-center justify-between gap-2 rounded-[6px] px-2 py-1 text-left text-[14px] leading-tight text-[var(--ink2)] transition-colors duration-100 ${ease} hover:text-[var(--ink)] hover:bg-[color-mix(in_oklab,var(--ink)_4%,transparent)] ${focusIn}`}>
                      {b.name}
                      <ChevronRight size={12} strokeWidth={2} aria-hidden className={`shrink-0 transition-transform duration-[140ms] ${ease} ${open ? "rotate-90" : ""}`} />
                    </button>
                    {/* Closed groups slide shut on grid rows (0fr) and are inert, so their links leave the tab order. */}
                    <div id={region} inert={!open} className={`grid transition-[grid-template-rows] duration-[140ms] ${ease} ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="min-h-0 overflow-hidden">{list(b.pages)}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </nav>
  )
}

/* The footer's links: six short columns that say what SynthKit holds, then the licence and where to write. One list
   for every page that has a footer (Home, the Editor, Showcase, the 404); the docs pages, with the sidebar, have none.
   The home page sets its closing line above these and its name below. */
const COLUMNS: [string, [string, string][]][] = [
  ["Parts", [["Controls", href("components", "controls")], ["Readouts", href("components", "readouts")], ["Building pieces", href("components", "building-pieces")], ["All parts", href("components")]]],
  ["Blocks", [["Keyboard", href("keyboard")], ["Keypad", href("keypad")], ["Pad bank", href("pad-bank")], ["Step grid", href("step-grid")]]],
  ["Kits", [["IN-1 Recorder", href("in-1")], ["IN-2 Groovebox", href("in-2")], ["IN-4 Synth", href("in-4")], ["IN-5 Rubber synth", href("in-5")]]],
  ["Audio", [["Basics", href("basics")], ["Engines", href("engines")], ["MIDI", href("midi")], ["Plugins and hardware", href("plugins-and-hardware")]]],
  ["Docs", [["Get started", href("installation")], ["Guides", href("building")], ["Reference", href("tokens")], ["GitHub", GITHUB]]],
  ["More", [["Showcase", href("showcase")], ["Editor", href("editor")], ["llms.txt", "/llms.txt"], ["llms-full.txt", "/llms-full.txt"]]],
]
const LABEL = "font-['Azeret_Mono',monospace] text-[12px] font-medium uppercase leading-[1.3] tracking-[.1em] text-[var(--ink2)]"
const LINK = `rounded-sm text-[15px] leading-[1.4] text-[var(--body)] no-underline transition-colors duration-150 hover:text-[var(--ink)] ${focus}`
export function FooterLinks() {
  return (
    <div className="mx-5 grid grid-cols-2 gap-x-7 gap-y-12 border-t border-[var(--line)] pt-14 md:mx-[max(40px,calc((100vw-1248px)/2))] md:grid-cols-3 lg:grid-cols-6">
      {COLUMNS.map(([head, links]) => (
        <div key={head} className="flex min-w-0 flex-col gap-[14px]">
          <h2 className={`m-0 mb-[10px] ${LABEL}`}>{head}</h2>
          {links.map(([name, to]) => <a key={name} href={to} className={LINK}>{name}</a>)}
        </div>
      ))}
      <p className={`col-span-full m-0 mt-2 ${LABEL}`}>Free under MIT<span aria-hidden className="mx-3">·</span><Contact className={`rounded-sm text-inherit no-underline transition-colors duration-150 hover:text-[var(--ink)] ${focus}`} /></p>
    </div>
  )
}
export function Footer() {
  return <footer className="mt-24 pb-16"><FooterLinks /></footer>
}

/** The page for a path that isn't one. */
export function NotFound({ path }: { path: string }) {
  return (
    <Full title="Page not found">
      <p>There is no page at <code className="text-[16px] text-[var(--ink)] [overflow-wrap:anywhere]">{path}</code>.</p>
      <p>Go to the <a href="/">home page</a>, or find a part in the <a href={href("components")}>Components overview</a>.</p>
    </Full>
  )
}
