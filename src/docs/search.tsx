import { Search as SearchIcon } from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"
import { NAV, FULL, href, labelOf, listed, navigate } from "@docs/nav"

/* Search over the docs: every page in the sidebar, and the Editor and Showcase. The index (virtual:docs-index, see vite.config.ts) is built from the page sources at build time: page titles and ledes, section
   headings, option titles and prop names. Each result opens its page at the right section. */
type DocsIndex = Record<string, { lede: string; items: [string, string, string][] }>
type Entry = { page: string; title: string; group: string; label: string; anchor?: string; kind: "page" | "section" | "option" | "prop" | "term"; text: string }

const ORDER: Record<Entry["kind"], number> = { page: 0, term: 1, section: 2, option: 3, prop: 4 }

function buildIndex(INDEX: unknown): Entry[] {
  const out: Entry[] = []
  const pages = [...NAV.flatMap((g) => listed(g).map((p) => [g.group, p] as const)), ...FULL.map((p) => [p.title, p] as const)]
  for (const [group, p] of pages) {
    const page = (INDEX as DocsIndex)[p.id] ?? { lede: "", items: [] }, title = labelOf(p)
    out.push({ page: p.id, title, group, label: title, kind: "page", text: `${title} ${p.title} ${page.lede}` })
    for (const [kind, label, anchor] of page.items) out.push({ page: p.id, title, group, label, anchor, kind: kind as Entry["kind"], text: label })
  }
  return out
}

/* A page whose title matches comes before anything inside a page, so typing a part's name finds its page first. */
function score(e: Entry, q: string) {
  const t = e.text.toLowerCase(), l = e.label.toLowerCase(), page = e.kind === "page" ? 100 : 0
  if (l === q) return 100 + page - ORDER[e.kind]
  if (l.startsWith(q)) return 80 + page - ORDER[e.kind]
  if (l.includes(q)) return 60 + page - ORDER[e.kind]
  if (t.includes(q)) return 30 - ORDER[e.kind]
  return 0
}

/** The search button, across the top of the sidebar, and its dialog. `shortcut` listens for ⌘K and / (off in a second
    copy, such as the Menu's, so one key opens one dialog). */
export function Search({ shortcut = true }: { shortcut?: boolean }) {
  /* the index is fetched the first time search is opened, so pages that are never searched don't carry it */
  const [index, setIndex] = React.useState<Entry[]>([])
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => { if (open && !index.length) import("virtual:docs-index").then((m) => setIndex(buildIndex(m.default))) }, [open, index.length])
  const [q, setQ] = React.useState("")
  const [i, setI] = React.useState(0)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const id = React.useId()
  const results = React.useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return index.filter((e) => e.kind === "page").slice(0, 8)
    /* an option and a prop of the same name on one page are one result: the better-ranked of the two */
    const seen = new Set<string>()
    return index.map((e) => [score(e, s), e] as const).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0])
      .filter(([, e]) => { const k = `${e.page}|${e.label.toLowerCase()}`; return seen.has(k) ? false : (seen.add(k), true) })
      .slice(0, 12).map(([, e]) => e)
  }, [q, index])

  React.useEffect(() => {
    if (!shortcut) return
    const on = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName)
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !open)) { e.preventDefault(); setOpen(true) }
    }
    addEventListener("keydown", on)
    return () => removeEventListener("keydown", on)
  }, [open, shortcut])
  React.useEffect(() => setI(0), [q])

  /* the query resets on close, not on open, so keys typed straight after ⌘K are kept */
  const close = () => { setOpen(false); setQ(""); trigger.current?.focus() }
  const go = (e: Entry) => {
    setOpen(false); setQ("")
    navigate(href(e.page, e.anchor))
  }
  const mac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform)

  return (
    <>
      <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="flex w-full items-center justify-between gap-3 rounded-md border border-[var(--line)] bg-[var(--card)] p-1.5 text-[13px] text-[var(--ink2)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">
        <span className="flex items-center gap-1"><span className="grid size-[22px] place-items-center"><SearchIcon size={14} strokeWidth={1.75} aria-hidden /></span>Search the docs</span>
        <kbd className="grid h-[22px] place-items-center rounded-md border border-[var(--line)] px-1.5 font-mono text-[11px]">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      {/* a portal: the header's backdrop-filter would otherwise trap a fixed overlay inside it */}
      {open && createPortal(
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-[12vh]" onMouseDown={(e) => { if (e.target === e.currentTarget) close() }}>
          <div role="dialog" aria-modal="true" aria-label="Search the docs" className="w-full max-w-[560px] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)] shadow-[0_24px_60px_-20px_rgba(0,0,0,.5)]">
            <input ref={input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search parts, concepts and props"
              role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={results[i] ? `${id}-${i}` : undefined} aria-autocomplete="list"
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setI((n) => Math.min(results.length - 1, n + 1)) }
                else if (e.key === "ArrowUp") { e.preventDefault(); setI((n) => Math.max(0, n - 1)) }
                else if (e.key === "Enter" && results[i]) { e.preventDefault(); go(results[i]) }
                else if (e.key === "Escape") { e.preventDefault(); close() }
              }}
              className="w-full border-b border-[var(--line)] bg-transparent px-5 py-4 text-[17px] text-[var(--ink)] outline-none placeholder:text-[var(--ink2)]" />
            <ul id={`${id}-list`} role="listbox" aria-label="Results" className="m-0 max-h-[50vh] list-none overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-6 text-center text-[15px] text-[var(--body)]">Nothing matches “{q}”.</li>}
              {results.map((e, n) => (
                <li key={`${e.page}-${e.kind}-${e.label}-${n}`} id={`${id}-${n}`} role="option" aria-selected={n === i}
                  onMouseMove={() => setI(n)} onClick={() => go(e)}
                  className={`flex cursor-pointer items-baseline justify-between gap-4 rounded-lg px-3 py-2.5 ${n === i ? "bg-[var(--card)] shadow-[0_0_0_1px_var(--line)]" : ""}`}>
                  <span className="min-w-0 truncate text-[15px] text-[var(--ink)]">
                    {e.kind === "prop" ? <code className="text-[14px]">{e.label}</code> : e.label}
                    {e.kind !== "page" && <span className="text-[var(--ink2)]"> · {e.title}</span>}
                  </span>
                  <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[.1em] text-[var(--ink2)]">{e.kind === "page" ? e.group : e.kind}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
