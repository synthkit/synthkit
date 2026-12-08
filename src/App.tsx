import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Moon, Sun } from "lucide-react"
import { ALL, PAGES, FULL, MOVED, PATHS, href, labelOf, pageAt, navigate } from "./docs/nav"
import { Search } from "./docs/search"
import { Sections, Sidebar, Footer, NotFound, GitHubMark } from "./docs/shell"

/* feedback pins, on the preview site only: a plain build leaves the whole module out */
const Feedback = __SK_FEEDBACK__ ? React.lazy(() => import("./docs/feedback").then((m) => ({ default: m.Feedback }))) : null

/* Routes are paths (nav.tsx maps each page to one), and a section is the fragment: /components/dial#usage. A section
   link scrolls to that section once the page has rendered; a plain page link starts at the top. A link to a page is
   followed in place, without a reload. An old #/page#section link is turned into its path, through MOVED. A folder on
   its own (/docs/guides) is turned into the path of its first page. A path that is no page shows the 404. */
function upgrade() {
  if (!location.hash.startsWith("#/")) return
  const [raw, section] = location.hash.slice(2).split("#")
  const id = MOVED[raw] ?? raw
  history.replaceState(null, "", `${PATHS[id] ?? "/"}${location.search}${section ? `#${section}` : ""}`)
}
function useRoute() {
  const read = () => {
    upgrade()
    const id = pageAt(location.pathname)
    if (id && PATHS[id] !== location.pathname && location.pathname !== "/") history.replaceState(null, "", PATHS[id] + location.search + location.hash)
    return { id, section: decodeURIComponent(location.hash.slice(1)) || undefined, at: Date.now() }
  }
  const [route, setRoute] = React.useState(read)
  React.useEffect(() => {
    const on = () => setRoute(read())
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest?.("a")
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || !pageAt(url.pathname)) return
      e.preventDefault()
      if (url.href !== location.href) navigate(url.pathname + url.search + url.hash)
    }
    addEventListener("popstate", on)
    document.addEventListener("click", click)
    return () => { removeEventListener("popstate", on); document.removeEventListener("click", click) }
  }, [])
  React.useEffect(() => {
    if (!route.section) { window.scrollTo({ top: 0 }); return }
    const t = setTimeout(() => document.getElementById(route.section!)?.scrollIntoView({ block: "start" }), 30)
    return () => clearTimeout(t)
  }, [route])
  return route.id
}

/** Light or dark for the docs site. The parts keep their own materials either way. */
function ThemeToggle() {
  const [dark, setDark] = React.useState(() => document.documentElement.dataset.theme === "dark")
  const flip = () => {
    const next = dark ? "light" : "dark"
    document.documentElement.dataset.theme = next
    localStorage.setItem("sk-docs-theme", next)
    setDark(!dark)
  }
  return (
    <button type="button" onClick={flip} aria-pressed={dark} aria-label="Dark theme"
      className="grid size-[30px] place-items-center rounded-lg border border-[var(--line)] bg-[var(--card)] text-[var(--ink2)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">
      {dark ? <Sun size={15} aria-hidden /> : <Moon size={15} aria-hidden />}
    </button>
  )
}

function Toc({ id }: { id: string }) {
  const [items, setItems] = React.useState<{ id: string; text: string; step?: string }[]>([])
  React.useEffect(() => {
    const title = (h: HTMLElement) => { const t = (h.querySelector("[data-title]") ?? h).cloneNode(true) as HTMLElement; t.querySelector(".sr-only")?.remove(); return t.textContent || "" }
    const t = setTimeout(() => setItems([...document.querySelectorAll<HTMLElement>("main [data-toc]")].map((h) => ({ id: h.id, text: title(h), step: h.dataset.step }))), 30)
    return () => clearTimeout(t)
  }, [id])
  /* a list of one tells you nothing */
  if (items.length < 2) return null
  /* on a page with steps, every title lines up after the number column, numbered or not */
  const stepped = items.some((i) => i.step)
  return (
    <nav aria-label="On this page" className="hidden xl:block sticky top-20 self-start w-[200px] shrink-0 pt-2">
      <div className="font-mono text-[11px] uppercase tracking-[.12em] text-[var(--ink2)] mb-3">On this page</div>
      <ul className="m-0 p-0 list-none space-y-2 text-[13.5px]">
        {items.map((i) => <li key={i.id}><a className="flex text-[var(--ink2)] hover:text-[var(--ink)] no-underline" href={href(id, i.id)} onClick={(e) => { e.preventDefault(); history.replaceState(null, "", href(id, i.id)); document.getElementById(i.id)?.scrollIntoView({ behavior: "smooth" }) }}>{stepped && <span className="flex-none w-[3.5ch] pt-px font-mono text-[12px] tabular-nums opacity-70">{i.step?.padStart(2, "0")}</span>}<span>{i.text}</span></a></li>)}
      </ul>
    </nav>
  )
}

export function App() {
  const id = useRoute()
  const page = id ? ALL.find((p) => p.id === id) : undefined
  const full = !page || FULL.includes(page)
  const [menu, setMenu] = React.useState(false)
  /* a new page closes the Menu, however it was reached (a link, or a search result picked in it) */
  React.useEffect(() => setMenu(false), [id])
  /* The tab title: the page's own title, then the product. The home page is the product alone. Set before paint, so
     the tab never shows the title of the page before. */
  React.useLayoutEffect(() => { document.title = location.pathname === "/" ? "SynthKit" : `${page ? page.title : "Page not found"} · SynthKit` }, [page])
  const i = page ? PAGES.indexOf(page) : -1, prev = i < 0 ? undefined : PAGES[i - 1], next = i < 0 ? undefined : PAGES[i + 1]
  const PageView = page?.render as React.ComponentType | undefined
  const here = page?.id ?? ""

  return (
    /* The header and the sidebar are both fixed to the window, and the page makes room for them with padding. At the
       top and bottom of the scroll, where the browser lets the page bounce, neither moves: only the page under them
       does. */
    <div className="flex min-h-screen flex-col pt-14">
      <header className="fixed inset-x-0 top-0 z-30 h-14 border-b border-[var(--line)] bg-[color-mix(in_oklab,var(--bg),transparent_6%)] backdrop-blur">
        <div className="h-full pr-4 sm:pr-6 flex items-center">
          {/* The logo's box is as wide as the sidebar, pinned to the left edge as it is, and its edge continues the
              sidebar's. The sections start just past it; theme and GitHub sit at the right edge. */}
          <div className="flex h-full items-center gap-3 pl-4 sm:pl-6 lg:w-[264px] lg:shrink-0 lg:border-r lg:border-[var(--line)]">
            <button type="button" className="lg:hidden -ml-1 rounded-lg px-2 py-1.5 text-[14px] border border-[var(--line)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]" aria-expanded={menu} aria-controls="mnav" onClick={() => setMenu((m) => !m)}>{menu ? "Close" : "Menu"}</button>
            <a href="/" className="flex items-center gap-2.5 whitespace-nowrap text-[17px] font-bold tracking-tight no-underline text-[var(--ink)]"><img src="/favicon.svg" alt="" width={24} height={24} className="size-[24px]" />SynthKit</a>
            <span className="hidden sm:inline font-mono text-[11px] text-[var(--ink2)] border border-[var(--line)] rounded-md px-1.5 py-0.5">v0.2</span>
          </div>
          <div className="hidden lg:block self-stretch pl-2"><Sections id={here} /></div>
          <div className="ml-auto flex items-center gap-2 text-[13px]">
            {Feedback && page && <React.Suspense fallback={null}><Feedback page={page.id} /></React.Suspense>}
            <ThemeToggle />
            <a href="https://github.com/synthkit/synthkit" aria-label="SynthKit on GitHub" data-umami-event="GitHub"
              className="grid size-[30px] place-items-center rounded-lg border border-[var(--line)] bg-[var(--card)] text-[var(--ink2)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">
              <GitHubMark size={15} />
            </a>
          </div>
        </div>
      </header>

      {menu && (
        <div id="mnav" className="lg:hidden fixed inset-0 top-14 z-20 overflow-y-auto overscroll-contain bg-[var(--bg)] px-4 py-6">
          <div className="mb-6 border-b border-[var(--line)] pb-5"><Sections id={here} stacked onNavigate={() => setMenu(false)} /></div>
          {!full && <div className="mb-6"><Search shortcut={false} /></div>}
          <Sidebar id={here} follow={false} onNavigate={() => setMenu(false)} />
        </div>
      )}

      {full ? (
        <>
          <main className="flex-1 px-4 sm:px-6">
            {PageView ? <PageView /> : <NotFound path={location.pathname} />}
          </main>
          <Footer />
        </>
      ) : (
        /* The page and its contents list are centred as one block in the pane to the sidebar's right. */
        <div className="flex flex-1 flex-col lg:pl-[264px]">
          {/* search stays at the top while the links under it scroll, with a keyline across the sidebar between them */}
          <aside className="hidden lg:flex flex-col fixed left-0 top-14 bottom-0 z-10 w-[264px] border-r border-[var(--line)] bg-[var(--bg)]">
            <div className="border-b border-[var(--line)] py-3 pl-6 pr-3"><Search /></div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6 pl-6 pr-3 [scrollbar-width:thin] [scrollbar-color:color-mix(in_oklab,var(--ink)_18%,transparent)_transparent]"><Sidebar id={here} /></div>
          </aside>
          <div className="flex flex-1 justify-center gap-10 px-4 sm:px-6">
          <main className="min-w-0 w-full max-w-[880px] py-10 pb-24">
            <SynthKit>
              <article key={here}>{PageView && <PageView />}</article>
            </SynthKit>
            {i >= 0 && (
              <div className="mt-16 pt-6 border-t border-[var(--line)] flex justify-between gap-4 text-[14px]">
                {prev ? <a href={href(prev.id)} className="no-underline text-[var(--ink2)] hover:text-[var(--ink)]">← {labelOf(prev)}</a> : <span />}
                {next ? <a href={href(next.id)} className="no-underline text-[var(--ink2)] hover:text-[var(--ink)]">{labelOf(next)} →</a> : <span />}
              </div>
            )}
          </main>
          <Toc id={here} />
          </div>
        </div>
      )}
    </div>
  )
}
