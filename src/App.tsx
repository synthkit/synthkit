import * as React from "react"
import { SynthKit } from "@/lib/synthkit"
import { Moon, Sun } from "lucide-react"
import { ALL, PAGES, FULL, HOME, MOVED, PATHS, href, labelOf, pageAt, navigate, titleAt } from "./docs/nav"
import { Search } from "./docs/search"
import { Sections, Sidebar, Footer, NotFound, GitHubLink } from "./docs/shell"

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
/* Each page is its own file of code, fetched the first time it is opened and kept. A link is followed once its page
   has loaded, so the page before stays up until the next is ready, and nothing flashes empty in between. Pointing at a
   link starts the fetch early. */
const VIEWS = new Map<string, React.ComponentType>()
const loaderOf = (id: string) => (id === HOME ? () => import("./docs/pages/home").then((m) => m.HomePage as React.ComponentType) : ALL.find((p) => p.id === id)?.load)
export function ensure(id: string | undefined): Promise<void> {
  const load = id && !VIEWS.has(id) ? loaderOf(id) : undefined
  return load ? load().then((C) => { VIEWS.set(id!, C) }) : Promise.resolve()
}
function useRoute() {
  const read = () => {
    upgrade()
    const id = pageAt(location.pathname)
    if (id && PATHS[id] !== location.pathname && location.pathname !== "/") history.replaceState(null, "", PATHS[id] + location.search + location.hash)
    return { id, section: decodeURIComponent(location.hash.slice(1)) || undefined, at: Date.now(), ready: !id || VIEWS.has(id) || !loaderOf(id) }
  }
  const [route, setRoute] = React.useState(read)
  const first = React.useRef(true)
  React.useEffect(() => {
    let turn = 0
    /* show the page at the address now, once its code is here. A newer move wins over one still loading. If the code
       can't be fetched (a new release replaced it), load the address afresh. */
    const go = (first: boolean) => {
      const mine = ++turn, r = read()
      ensure(r.id).then(() => { if (mine === turn) setRoute({ ...r, at: Date.now(), ready: true }) }, () => { if (!first) location.reload(); else if (mine === turn) setRoute({ ...r, ready: true }) })
    }
    const on = () => go(false)
    const linkOf = (e: Event) => {
      const a = (e.target as Element).closest?.("a")
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return
      const url = new URL(a.href, location.href)
      return url.origin === location.origin && pageAt(url.pathname) ? url : undefined
    }
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const url = linkOf(e)
      if (!url) return
      e.preventDefault()
      if (url.href !== location.href) navigate(url.pathname + url.search + url.hash)
    }
    const warm = (e: Event) => { const url = linkOf(e); if (url) ensure(pageAt(url.pathname)).catch(() => {}) }
    go(true)
    addEventListener("popstate", on)
    document.addEventListener("click", click)
    document.addEventListener("pointerover", warm, { passive: true })
    document.addEventListener("focusin", warm)
    return () => { removeEventListener("popstate", on); document.removeEventListener("click", click); document.removeEventListener("pointerover", warm); document.removeEventListener("focusin", warm) }
  }, [])
  React.useEffect(() => {
    if (!route.ready) return
    /* a new page starts at the top. The first page is left where it is: its content may have been on screen, and
       scrolled, before this code arrived. */
    if (!route.section) { if (!first.current) window.scrollTo({ top: 0 }); first.current = false; return }
    first.current = false
    const t = setTimeout(() => document.getElementById(route.section!)?.scrollIntoView({ block: "start" }), 30)
    return () => clearTimeout(t)
  }, [route])
  return route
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
      className="grid size-[34px] place-items-center rounded-[10px] border border-[var(--line)] text-[var(--ink2)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">
      {/* both are drawn and the theme picks one, so the home page's HTML, which can't know the theme, shows the right one */}
      <Sun size={16} aria-hidden className="hidden [[data-theme=dark]_&]:block" /><Moon size={16} aria-hidden className="[[data-theme=dark]_&]:hidden" />
    </button>
  )
}

type TocItem = { id: string; text: string; step?: string }
/* The list's label starts level with the page title's capitals: 19px down puts the top of its 11px capitals where the
   44px title's begin, the size the title always has at the widths that show this list (xl and up). */
function Toc({ id }: { id: string }) {
  /* rendered ahead of time, the list is the page's headings as the build read them from a first render (vite.config.ts,
     pageHtml); in the browser it is read from the page itself */
  const [items, setItems] = React.useState<TocItem[]>(() => (typeof window === "undefined" && (globalThis as { __skToc?: TocItem[] }).__skToc) || [])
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
    <nav aria-label="On this page" className="hidden xl:block sticky top-20 self-start w-[200px] shrink-0 pt-[19px]">
      <div className="font-mono text-[11px] uppercase tracking-[.12em] text-[var(--ink2)] mb-3">On this page</div>
      <ul className="m-0 p-0 list-none space-y-2 text-[13.5px]">
        {items.map((i) => <li key={i.id}><a className="flex text-[var(--ink2)] hover:text-[var(--ink)] no-underline" href={href(id, i.id)} onClick={(e) => { e.preventDefault(); history.replaceState(null, "", href(id, i.id)); document.getElementById(i.id)?.scrollIntoView({ behavior: "smooth" }) }}>{stepped && <span className="flex-none w-[3.5ch] pt-px font-mono text-[12px] tabular-nums opacity-70">{i.step?.padStart(2, "0")}</span>}<span>{i.text}</span></a></li>)}
      </ul>
    </nav>
  )
}

export function App() {
  const { id, ready } = useRoute()
  const page = id ? ALL.find((p) => p.id === id) : undefined
  const full = !page || FULL.includes(page)
  const [menu, setMenu] = React.useState(false)
  /* a new page closes the Menu, however it was reached (a link, or a search result picked in it) */
  React.useEffect(() => setMenu(false), [id])
  /* while the Menu is open the page behind it stays put */
  React.useEffect(() => { if (!menu) return; const r = document.documentElement, was = r.style.overflow; r.style.overflow = "hidden"; return () => { r.style.overflow = was } }, [menu])
  /* The tab title: the page's own title, then the product. The home page is the product alone. Set before paint, so
     the tab never shows the title of the page before. */
  React.useLayoutEffect(() => { document.title = titleAt(location.pathname) }, [page, id])
  const i = page ? PAGES.indexOf(page) : -1, prev = i < 0 ? undefined : PAGES[i - 1], next = i < 0 ? undefined : PAGES[i + 1]
  const PageView = ready && id ? VIEWS.get(id) : undefined
  const here = page?.id ?? ""
  const home = id === HOME

  return (
    /* The header and the sidebar are both fixed to the window, and the page makes room for them with padding. At the
       top and bottom of the scroll, where the browser lets the page bounce, neither moves: only the page under them
       does. */
    <div className="flex min-h-screen flex-col pt-14" data-page={home ? "home" : undefined}>
      {/* the first stop for a keyboard: past the header to the page. It shows only while it has focus. */}
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus() }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-2 focus:z-50 focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-[var(--bg)] focus:no-underline focus:outline-2 focus:outline-offset-2 focus:outline-[var(--sk-active)]">Skip to content</a>
      <header className="fixed inset-x-0 top-0 z-30 h-14 border-b border-[var(--line)] bg-[color-mix(in_oklab,var(--bg),transparent_40%)] backdrop-blur-[22px] backdrop-saturate-150">
        <div className="h-full pr-4 sm:pr-6 flex items-center">
          {/* The same header on every page. The logo's box is as wide as the sidebar and pinned to the left edge, so
              the logo never moves between pages; where there is a sidebar, the box's edge continues it. The sections
              sit in the centre of the header on every page; beside a sidebar, in a window too narrow for that, they
              stop at the box's edge. Theme,
              GitHub and Get started sit at the right edge. Get started is left off the
              pages that share the sidebar, which are the docs themselves. */}
          <div className={`flex h-full items-center gap-3 pl-4 sm:pl-6 lg:w-[264px] lg:shrink-0 ${full ? "" : "lg:border-r lg:border-[var(--line)]"}`}>
            <a href="/" className="flex items-center gap-2.5 whitespace-nowrap text-[17px] font-bold tracking-tight no-underline text-[var(--ink)]"><img src="/favicon.svg" alt="" width={24} height={24} className="size-[24px]" />SynthKit</a>
          </div>
          <div className={`hidden lg:block absolute inset-y-0 -translate-x-1/2 ${full ? "left-1/2" : "left-[max(50%,538px)]"}`}><Sections id={here} /></div>
          <div className="ml-auto flex items-center gap-2 text-[13px]">
            {Feedback && page && <React.Suspense fallback={null}><Feedback page={page.id} /></React.Suspense>}
            <span className="hidden lg:contents">
              <ThemeToggle />
              <GitHubLink />
            </span>
            <button type="button" className="lg:hidden h-[34px] rounded-[10px] px-3 text-[14px] font-medium border border-[var(--line)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]" aria-expanded={menu} aria-controls="mnav" onClick={() => setMenu((m) => !m)}>{menu ? "Close" : "Menu"}</button>
            {full && <a href={href("installation")} data-umami-event="Get started" data-umami-event-at="header" className="ml-1 grid h-10 place-items-center whitespace-nowrap rounded-full bg-[var(--ink)] px-4 text-[15px] font-medium text-[var(--bg)] no-underline hover:bg-[color-mix(in_srgb,var(--ink)_86%,var(--bg))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sk-active)]">Get started</a>}
          </div>
        </div>
      </header>

      {menu && (
        <div id="mnav" className="lg:hidden fixed inset-0 top-14 z-20 overflow-y-auto overscroll-contain bg-[var(--bg)] px-4 py-6">
          <div className="mb-6"><Sections id={here} stacked onNavigate={() => setMenu(false)} />
            <div className="mt-4 flex items-center gap-2"><ThemeToggle />
              <GitHubLink />
            </div>
          </div>
          {/* the sidebar's pages are listed only on the pages that have a sidebar */}
          {!full && <><div className="mb-6"><Search shortcut={false} /></div><Sidebar id={here} follow={false} onNavigate={() => setMenu(false)} /></>}
        </div>
      )}

      {!ready ? (
        /* the first page's code is on its way: the header stands, and the page follows */
        <main id="main" tabIndex={-1} className="outline-none flex-1" />
      ) : home ? (
        /* the home page is full bleed and brings its own footer */
        <main id="main" tabIndex={-1} className="outline-none flex-1">{PageView && <PageView />}</main>
      ) : full ? (
        <>
          <main id="main" tabIndex={-1} className="outline-none flex-1 px-4 sm:px-6">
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
          <main id="main" tabIndex={-1} className="outline-none min-w-0 w-full max-w-[880px] py-10 pb-24">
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
