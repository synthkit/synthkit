import * as React from "react"
import { createPortal } from "react-dom"
import { Code2, Eye, Maximize2, RotateCcw, Settings2, X } from "lucide-react"
import { SynthKit, MATERIALS, FINISHES, COLORS, resolveSurface, type Material, type Density, type Finish, type Color } from "@/lib/synthkit"
import { SCENES, type Scene } from "@/components/synthkit/stage"
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from "@site/components/ui/code-block"
import { useHighlightedCode } from "@site/hooks/use-highlighted-code"
import { ITEMS } from "@docs/registry"

/* Building blocks for doc pages. Quiet chrome so the parts carry the page. */

/** Every material, light to dark. */
export const MAT_KEYS = Object.keys(MATERIALS) as Material[]

/** The head of a page: title and lede. `install` puts a part's install command under the lede (a part page). */
export function PageHead({ title, lede, meta, install }: { title: string; lede: React.ReactNode; meta?: [string, string][]; install?: string }) {
  return (
    <header className="mb-10">
      <h1 className="m-0 text-[clamp(32px,4vw,44px)] leading-[1.05] font-semibold tracking-[-.03em]">{title}</h1>
      <p className="mt-3 mb-0 max-w-[60ch] text-[19px] leading-relaxed text-[var(--body)]">{lede}</p>
      {install && (
        <div className="mt-5 max-w-[36rem]"><Install name={install} size="sm" /></div>
      )}
      {meta && (
        <dl className="mt-5 mb-0 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {meta.map(([k, v]) => (
            <div key={k} className="flex gap-2"><dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink2)] pt-[3px]">{k}</dt><dd className="m-0">{v}</dd></div>
          ))}
        </dl>
      )}
    </header>
  )
}

/** A section heading. `step` numbers it as one step of a sequence (Installation, Quick start): the number is drawn
    here and in On this page, never typed into the title, so every numbered page looks the same. */
export function H2({ id, step, children }: { id: string; step?: number; children: React.ReactNode }) {
  return (
    <h2 id={id} data-toc data-step={step} className="scroll-mt-24 mt-14 mb-4 flex items-baseline gap-3 text-[22px] font-semibold tracking-[-.02em]">
      {step != null && <span aria-hidden className="font-mono text-[15px] font-medium tracking-normal tabular-nums text-[var(--ink2)]">{String(step).padStart(2, "0")}</span>}
      <span data-title>{step != null && <span className="sr-only">Step {step}: </span>}{children}</span>
    </h2>
  )
}
export function H3({ id, children }: { id?: string; children: React.ReactNode }) {
  return <h3 id={id} className="scroll-mt-24 mt-10 mb-2 text-[17px] font-semibold tracking-[-.01em]">{children}</h3>
}
export function P({ children }: { children: React.ReactNode }) {
  return <p className="my-3 max-w-[66ch] text-[17px] leading-relaxed text-[var(--body)]">{children}</p>
}

/** One size for every icon button round code and demos (copy, expand, close): a 32px box, a 15px icon at a 1.75
    stroke, the lucide default the header's icons use. The copy button's icon comes from the Code Block, so it is sized
    here. */
const ICON_BTN = "size-8 rounded-md [&_svg]:!size-[15px] [&_svg]:[stroke-width:1.75]"

/* One box for code and for demos: 16px corners, the site's line, and a 44px header bar in the card tint with a keyline
   under it. Every set of tabs in a bar looks the same: a line under the chosen one. */
const BOX = "rounded-2xl border border-[var(--line)]"
const BAR = "flex h-11 shrink-0 items-stretch justify-between border-b border-[var(--line)] bg-[var(--card)] px-2"
const barTab = (on: boolean) => `relative flex items-center gap-1.5 px-2 font-medium transition-colors after:absolute after:inset-x-2 after:-bottom-px after:h-[2px] after:bg-[var(--ink)] after:transition-opacity focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--sk-active)] ${on ? "text-[var(--ink)] after:opacity-100" : "text-[var(--ink2)] hover:text-[var(--ink)] after:opacity-0"}`
export const barBtn = `${ICON_BTN} grid place-items-center text-[var(--ink2)] hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--sk-active)]`

/** Code longer than this many lines has line numbers. */
const NUMBERED_PAST = 5

/** The lines of a code sample, highlighted. Each is a CodeBlockLine, so the numbers are drawn by CSS and Copy, which
    copies the source string, never takes them. */
function Lines({ code, lang }: { code: string; lang: string }) {
  const lines = useHighlightedCode(code, lang)
  return <>{lines.map((l, i) => <CodeBlockLine key={i}>{l}</CodeBlockLine>)}</>
}

/** Every code sample in the docs: shadcn's Code Block, with the site's code surface (`.docs-code` in app.css).
    `file` names the file in the header when the code is one. `head` puts other controls in the header (the package
    manager tabs). `clip` folds long code to its first lines until "Show code". */
export function Code({ children, lang = "tsx", file, head, size, clip, maxH, noCopy, className }: {
  children: string; lang?: string; file?: string; head?: React.ReactNode; size?: "sm"; clip?: boolean; className?: string
  /** Leaves out the code's own Copy, where the frame round it has one (a demo's Code tab). */
  noCopy?: boolean
  /** Scrolls the code past this height, in px (a demo's Code tab). */
  maxH?: number
}) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const n = children.replace(/\n$/, "").split("\n").length
  const folded = clip && !open && n > 4
  const bar = !!(file || head)
  /* in the bar, Copy is a bar button; with no bar it floats over the code, in the code's own colours */
  const copy = noCopy ? null : <CodeBlockCopyButton value={children} title="Copy code"
    className={bar ? barBtn : `${ICON_BTN} text-[var(--muted-foreground)] hover:bg-[color-mix(in_oklab,var(--code-ink)_10%,transparent)] hover:text-[var(--code-ink)]`} />
  return (
    <CodeBlock size={size === "sm" ? "sm" : "default"} data-lang={lang} className={`docs-code ${BOX} ${className ?? ""}`}>
      {bar ? (
        <CodeBlockHeader className={`${BAR} gap-0 rounded-t-2xl pt-0 group-data-[size=sm]/code-block:px-2 group-data-[size=sm]/code-block:pt-0`}>
          {file && <CodeBlockTitle className="flex items-center px-2 font-mono text-[12.5px] font-normal text-[var(--ink2)] group-data-[size=sm]/code-block:text-[12.5px]">{file}</CodeBlockTitle>}
          {head}
          <CodeBlockActions className="m-0 my-auto">{copy}</CodeBlockActions>
        </CodeBlockHeader>
      ) : <CodeBlockActions>{copy}</CodeBlockActions>}
      <CodeBlockContent id={`${id}-code`} lineNumbers={n > NUMBERED_PAST} className="px-5 py-4 group-data-[size=sm]/code-block:px-4"
        style={folded ? { maxHeight: "calc(4 * 1.7em + 1rem)", overflow: "hidden" } : maxH ? { maxHeight: maxH, overflowY: "auto" } : undefined}>
        <Lines code={children} lang={lang} />
      </CodeBlockContent>
      {clip && n > 4 && (
        <div className={folded ? "absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[var(--code-bg)] from-40% to-transparent pt-10 pb-3" : "flex justify-center pb-3"}>
          <button type="button" aria-expanded={open} aria-controls={`${id}-code`} onClick={() => setOpen(!open)}
            className="rounded-lg px-3 py-1 font-mono text-[11.5px] text-[var(--code-ink)] bg-[var(--code-chip)] hover:bg-[var(--code-chip-hi)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">{open ? "Hide code" : "Show code"}</button>
        </div>
      )}
    </CodeBlock>
  )
}

/** Shrinks its content to fit the frame on narrow screens, so an instrument is never cropped. `both` fits the height
    too (the modal, whose height is the window's). */
function useFit(minH: number, both = false, bleed = false) {
  const outer = React.useRef<HTMLDivElement>(null), inner = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const o = outer.current, n = inner.current
    if (!o || !n) return
    const fit = () => {
      /* what shrinks: the whole demo, or (bleed) only what stands on the Stage, so the Stage itself keeps filling the
         view and its padding stays put */
      const st = bleed ? n.querySelector<HTMLElement>(".sk-stage") : null
      const parts = st ? [...st.children] as HTMLElement[] : [n]
      parts.forEach((p) => { p.style.zoom = "" })
      const need = n.scrollWidth, have = o.clientWidth
      const tall = both ? n.scrollHeight : 0, room = o.clientHeight
      const c = st && getComputedStyle(st)
      const padW = c ? parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) : 0
      const padH = c ? parseFloat(c.paddingTop) + parseFloat(c.paddingBottom) : 0
      const z = Math.min(need > have + 1 ? (have - padW) / (need - padW) : 1, both && tall > room + 1 ? (room - padH) / (tall - padH) : 1)
      parts.forEach((p) => { p.style.zoom = z < 1 ? String(z) : "" })
      /* the frame's height shrinks with what it shows; with a Stage, the Stage (and so the demo's own box) does too */
      o.style.minHeight = `${Math.round(minH * z)}px`
      if (st && !both) n.style.minHeight = `${Math.round(minH * z)}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(o)
    ro.observe(n)
    return () => ro.disconnect()
  }, [minH, both, bleed])
  return { outer, inner }
}



/* Every demo in the docs: a frame with Preview and Code tabs, the stage, and on the right Copy (whenever it has code) and expand. Expanding opens the demo in a modal over the dimmed page: the stage
   fills it, and a settings panel floats over the stage's right side. The panel is the same on every demo: material,
   density, sunlight, stage, tokens, then anything only this demo can change (`controls`). A setting applies only once
   it is touched, so until then a demo shows exactly what its page wrote, and the Code tab prints what was picked, so
   copying it draws what is on screen. The demo is one running instance, moved between the page and the modal, so
   expanding never restarts it. A demo with no code has no tabs. The header holds no instructions: what to press is
   said in the page's own text. The modal grows out of the demo and shrinks back into it, shows the tabs and no title,
   and its panel (named Tokens, closed by default as one round settings button) lays over the canvas without moving
   it and hides on the Code tab. Hover text: Expand, Copy code. */
const TOKENS = [["seam", "Seam", 0, 12, "px", 2], ["radius", "Radius", 4, 24, "px", 8], ["smoothing", "Smoothing", 0, 100, "%", 60], ["bezel", "Bezel", 0, 30, "%", 9]] as const
export type Tokens = { seam: number; radius: number; smoothing: number; bezel: number }
/** A kit's own look: one of the materials, or a finish in a colour. */
export type Own = { material: Material } | { finish: Finish; color: Color }
/** What the reader picked in the panel: a material, or a finish in a colour that no material names. */
type Pick = { material: Material } | { finish: Finish; color: Color }
type Pair = { finish: Finish; color: Color }
const pairOf = (p: { material: Material } | Pair): Pair => ("material" in p ? { finish: MATERIALS[p.material].finish, color: MATERIALS[p.material].color } : { finish: p.finish, color: p.color })
const same = (a: Pair, b: Pair) => a.finish === b.finish && a.color === b.color
/** The material a finish and colour make, if one does. */
const materialOf = (p: Pair) => MAT_KEYS.find((k) => same(pairOf({ material: k }), p))
const TOKENS0: Tokens = { seam: 2, radius: 8, smoothing: 60, bezel: 9 }
const SUN0 = 315
type Kids = React.ReactNode | ((s: { scene: Scene; sun: number; material?: Material; finish?: Finish; color?: Color; tokens?: Tokens }) => React.ReactNode)
/** How long the modal takes to open and close, in ms. */
const MODAL_MS = 200

export function Preview({ children, code, lang, file, minH = 260, dark: dark0, style, title, base, scenes, bleed, controls, own, tokens: tokens0 }: {
  children: Kids
  /** The code under the demo, in its Code tab. A demo with none has no tabs. */
  code?: string
  minH?: number; dark?: boolean; style?: React.CSSProperties
  /** The code's language, for highlighting: tsx unless it says otherwise. */
  lang?: string
  /** The file the code is, named in the code's header, when it is a whole file. */
  file?: string
  /** The demo's name in the modal. Default: the page's title. */
  title?: string
  /** The material the demo starts in, applied from the start (the kits are drawn in Studio). */
  base?: Material
  /** For a kit that stands on a Stage: the scene it starts on. The panel then offers scenes in place of a dark stage, and
      `children` is a function given the scene, the sun and the picked material. */
  scenes?: Scene
  /** For a demo that is its own Stage: the Stage fills the frame edge to edge, with no padding of ours, and the parts
      on it keep their size (they only shrink if the frame is too narrow). */
  bleed?: boolean
  /** What only this demo can change, in the panel's last section. */
  controls?: React.ReactNode
  /** For a kit: the look it is drawn in. The panel starts from it, and picking it again, or Reset, returns to it. */
  own?: Own
  /** For a kit: the tokens it is drawn with where they differ from the defaults, so the panel starts from them. */
  tokens?: Partial<Tokens>
}) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview")
  const [open, setOpen] = React.useState(false)
  /* what the reader picked in the panel; none is the demo's own look */
  const [pick, setPick] = React.useState<Pick | undefined>()
  const [d, setD] = React.useState<Density | undefined>()
  const [sun, setSun] = React.useState<number | undefined>()
  const [dark, setDark] = React.useState(!!dark0)
  const [scene, setScene] = React.useState<Scene>(scenes ?? "paper")
  const [t, setT] = React.useState<Tokens | undefined>()
  /* the Tokens menu in the modal: closed until the reader opens it */
  const [tools, setTools] = React.useState(false)
  const id = React.useId()
  const frame = React.useRef<HTMLDivElement>(null)
  const expand = React.useRef<HTMLButtonElement>(null)
  /* The one running demo is rendered into `host`, a node of its own that the stage on the page and the stage in the
     modal each take in turn, so its state (a recording, a held note) carries across. */
  const [host] = React.useState(() => {
    if (typeof document === "undefined") return null
    const el = document.createElement("div")
    el.style.display = "contents"
    return el
  })
  const reset = () => { setPick(undefined); setD(undefined); setSun(undefined); setDark(!!dark0); setScene(scenes ?? "paper"); setT(undefined) }
  const look = { density: d, sun, dark, style: { ...style, ...(t ? ({ "--sk-seam": `${t.seam}px`, "--sk-radius": `${t.radius}px`, "--sk-smoothing": t.smoothing / 100, "--sk-bezel": t.bezel / 100 } as React.CSSProperties) : {}) } }
  const fn = typeof children === "function"
  /* the look as a pair: what was picked, else the kit's own, else the material it starts in, else Studio */
  const ownPair: Pair = own ? pairOf(own) : pairOf({ material: base ?? "studio" })
  const cur: Pair = pick ? pairOf(pick) : ownPair
  const choose = (p: Pair) => { const k = materialOf(p); setPick(same(p, ownPair) ? undefined : k ? { material: k } : p) }
  const pm = pick && "material" in pick ? pick.material : undefined
  const pfc = pick && !("material" in pick) ? pick : undefined
  const shown = code ? benchCode(code, { material: pm, finish: pfc?.finish, color: pfc?.color, density: d, sun, onCase: fn }) : ""
  const demo = fn ? (children as Exclude<Kids, React.ReactNode>)({ scene, sun: sun ?? SUN0, material: pm, finish: pfc?.finish, color: pfc?.color, tokens: t }) : children as React.ReactNode
  const name = title ?? (typeof document !== "undefined" ? document.title.split(" · ")[0] : "Demo")
  const copy = <CodeBlockCopyButton value={shown} title="Copy code" className={barBtn} />

  const tabs = (at: string) => code ? (
    <div role="tablist" aria-label="Show" className="flex h-full items-stretch gap-1">
      {(["preview", "code"] as const).map((k) => {
        const Icon = k === "preview" ? Eye : Code2
        return (
          <button key={k} type="button" role="tab" id={`${id}${at}-${k}`} aria-selected={tab === k} aria-controls={`${id}${at}-${k}-panel`} onClick={() => setTab(k)}
            className={`${barTab(tab === k)} text-[13.5px]`}>
            <Icon size={14} strokeWidth={1.75} aria-hidden />{k === "preview" ? "Preview" : "Code"}
          </button>
        )
      })}
    </div>
  ) : <span className="flex items-center gap-1.5 px-2 text-[13.5px] font-medium text-[var(--ink2)]"><Eye size={14} strokeWidth={1.75} aria-hidden />Preview</span>
  const codePanel = (at: string, fill: boolean) => (
    <div id={`${id}${at}-code-panel`} role="tabpanel" aria-labelledby={`${id}${at}-code`} className={fill ? "absolute inset-0 overflow-auto" : ""}>
      <Code lang={lang} file={file} noCopy maxH={fill ? undefined : Math.max(minH, 360)} className={`rounded-none border-0 ${fill ? "min-h-full" : ""}`}>{shown}</Code>
    </div>
  )

  return (
    <div ref={frame} className={`my-4 overflow-hidden ${BOX}`}>
      <div className={BAR}>
        {tabs("")}
        <div className="flex items-center gap-1.5">
          {code && copy}
          <button ref={expand} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Expand" title="Expand" className={barBtn}>
            <Maximize2 size={15} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      </div>
      {/* the demo itself, rendered once; it shows in whichever stage holds `host` */}
      <SynthKit material={pfc ? undefined : pm ?? base} finish={pfc?.finish} color={pfc?.color}>{host && createPortal(demo, host)}</SynthKit>
      {tab === "code" && code ? codePanel("", false) : (
        <div id={`${id}-preview-panel`} role={code ? "tabpanel" : undefined} aria-labelledby={code ? `${id}-preview` : undefined}>
          <Stage {...look} minH={minH} host={open ? null : host} bleed={!!scenes || !!bleed} />
        </div>
      )}
      {open && (
        <Modal name={name} from={frame} onClosed={() => { setOpen(false); expand.current?.focus() }}
          head={tabs("x")} actions={code ? copy : null}>
          {tab === "code" && code ? codePanel("x", true) : (
            <div id={`${id}x-preview-panel`} role={code ? "tabpanel" : undefined} aria-labelledby={code ? `${id}x-preview` : undefined}
              className="flex h-full flex-col overflow-y-auto md:block md:overflow-hidden">
              <Stage {...look} minH={0} host={host} fill bleed={!!scenes || !!bleed} />
              <Panel className="m-3 md:absolute md:right-3 md:top-3 md:m-0 md:max-h-[calc(100%-1.5rem)] md:w-[288px]" open={tools} setOpen={setTools}
                {...{ cur, own, tokens0, d, setD, sun, setSun, dark, setDark, scenes, scene, setScene, t, setT, controls, reset }}
                choose={choose} />
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}

/** A stage: the lit backdrop and the demo fitted to its width. It holds the running demo when
    given `host`; without it, it keeps its height and shows the empty backdrop. In the modal (`fill`) it fills the
    space, with the demo centred in it; the Tokens menu opens over it and moves nothing. */
function Stage({ host, minH, dark, style, fill, bleed, density, sun }: {
  host: HTMLElement | null; minH: number; dark: boolean; style?: React.CSSProperties; fill?: boolean; density?: Density; sun?: number
  /** For a demo that stands on its own Stage (a kit): no padding of ours, and its Stage fills the whole view, edge to
      edge, so the scene is the backdrop. The Stage centres the instrument itself. */
  bleed?: boolean
}) {
  const { outer, inner } = useFit(minH, fill, bleed)
  React.useLayoutEffect(() => {
    if (host && inner.current && host.parentNode !== inner.current) inner.current.appendChild(host)
  }, [host])
  return (
    <SynthKit density={density} sun={sun} className={fill ? "flex min-h-[55%] flex-col md:absolute md:inset-0" : undefined}>
      <div ref={outer} className={`overflow-x-auto ${fill ? "flex min-h-0 flex-1 overflow-hidden" : ""}`}
        style={{ ...style, minHeight: minH, background: dark ? "linear-gradient(var(--sk-sun),#151516,#2a2a2c)" : "linear-gradient(var(--sk-sun),var(--stage-lo),var(--stage-hi))", ["--sk-canvas" as any]: dark ? "#1f1f20" : "var(--canvas)" }}>
        <div ref={inner} className={`flex w-max min-w-full flex-wrap gap-4 ${bleed ? "items-stretch p-0 [&_.sk-stage]:rounded-none" : "items-center p-6 sm:p-8"} ${fill ? (bleed ? "min-h-full flex-1" : "m-auto") : "min-h-[inherit]"}`} style={{ minHeight: fill ? undefined : minH, justifyContent: "safe center" }} />
      </div>
    </SynthKit>
  )
}

/** The modal: a rounded window inset from the page's edges, over the page dimmed and softly blurred, so you keep your
    place. It grows out of the demo it came from and shrinks back into it. Escape, the close button or a click outside
    closes it; Tab stays inside it; the page under it doesn't scroll. */
export function Modal({ name, from, onClosed, head, actions, children }: {
  name: string; from: React.RefObject<HTMLElement | null>; onClosed: () => void; head: React.ReactNode; actions: React.ReactNode; children: React.ReactNode
}) {
  const box = React.useRef<HTMLDivElement>(null), dim = React.useRef<HTMLDivElement>(null)
  const closing = React.useRef(false)
  /* the zoom, both ways: grow out of the demo's centre on open, shrink back into it on close. The modal leaves only
     once the closing animation has finished. Reduced motion skips it. */
  const zoom = (back: boolean) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const o = { duration: still ? 0 : MODAL_MS, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" as const, direction: back ? "reverse" as const : "normal" as const }
    dim.current?.animate([{ opacity: 0 }, { opacity: 1 }], o)
    return box.current?.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "scale(1)" }], o)
  }
  const close = React.useCallback(() => {
    if (closing.current) return
    closing.current = true
    const a = zoom(true)
    /* leave when the animation ends, or soon after it should have (a page in the background runs no animations) */
    let gone = false
    const leave = () => { if (!gone) { gone = true; onClosed() } }
    if (a) a.onfinish = leave
    setTimeout(leave, MODAL_MS + 80)
  }, [onClosed])
  React.useLayoutEffect(() => {
    const f = from.current?.getBoundingClientRect(), b = box.current?.getBoundingClientRect()
    if (f && b && box.current) box.current.style.transformOrigin = `${f.left + f.width / 2 - b.left}px ${f.top + f.height / 2 - b.top}px`
    zoom(false)
  }, [])
  React.useEffect(() => {
    const was = document.body.style.overflow
    document.body.style.overflow = "hidden"
    box.current?.querySelector<HTMLElement>("[data-close]")?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return }
      if (e.key !== "Tab" || !box.current) return
      const all = [...box.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => !el.hasAttribute("disabled") && el.offsetParent)
      if (!all.length) return
      const first = all[0], last = all[all.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener("keydown", key)
    return () => { document.body.style.overflow = was; document.removeEventListener("keydown", key) }
  }, [close])
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div ref={dim} aria-hidden onClick={close} className="absolute inset-0 bg-black/45 backdrop-blur-[3px]" />
      <div ref={box} role="dialog" aria-modal="true" aria-label={name}
        className="absolute inset-3 mx-auto flex max-w-[1400px] flex-col overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--bg)] shadow-[0_40px_100px_-30px_rgba(0,0,0,.6)] sm:inset-6 lg:inset-10">
        <div className="flex h-11 shrink-0 items-stretch justify-between border-b border-[var(--line)] bg-[var(--card)] px-2">
          {head}
          <div className="flex items-center gap-1.5">
            {actions}
            <button data-close type="button" onClick={close} aria-label="Close" className={barBtn}><X size={16} strokeWidth={1.75} aria-hidden /></button>
          </div>
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

/** The settings panel: the same sections on every demo, in one order. It floats over the stage and is as tall as its
    sections, scrolling only when the modal is shorter. */
function Panel({ className, open, setOpen, cur, own, tokens0, choose, d, setD, sun, setSun, dark, setDark, scenes, scene, setScene, t, setT, controls, reset }: {
  className?: string; open: boolean; setOpen: (v: boolean) => void
  cur: Pair; own?: Own; tokens0?: Partial<Tokens>; choose: (p: Pair) => void; d?: Density; setD: (d: Density) => void; sun?: number; setSun: (n: number) => void
  dark: boolean; setDark: (v: boolean) => void; scenes?: Scene; scene: Scene; setScene: (s: Scene) => void
  t?: Tokens; setT: (t: Tokens) => void; controls?: React.ReactNode; reset: () => void
}) {
  const tok = t ?? { ...TOKENS0, ...tokens0 }
  /* the look is named by its finish and colour, and by its material too when the pair has one */
  const mat = materialOf(cur)
  const shownName = `${FINISHES[cur.finish].name} ${COLORS[cur.color].name}${mat ? ` · ${MATERIALS[mat].name}` : ""}`
  const menu = React.useId()
  /* focus follows the fold, so it never sits on a hidden button */
  const opener = React.useRef<HTMLButtonElement>(null), folder = React.useRef<HTMLButtonElement>(null)
  const fold = (v: boolean) => { setOpen(v); setTimeout(() => (v ? folder : opener).current?.focus()) }
  const head = "m-0 mb-2 font-mono text-[10.5px] font-medium uppercase tracking-[.12em] text-[var(--ink2)]"
  return (
    /* As on DialKit: a menu named Tokens, with a settings button that folds it into that one round button in the corner,
       and opens it again. It folds toward the button. */
    <div className={`pointer-events-none relative z-[1] flex flex-col ${className ?? ""}`}>
      {!open && (
        <button ref={opener} type="button" onClick={() => fold(true)} aria-expanded={false} aria-controls={menu} aria-label="Tokens" title="Tokens"
          className="pointer-events-auto ml-auto grid size-9 place-items-center rounded-full border border-[var(--line)] bg-[color-mix(in_oklab,var(--card),transparent_8%)] text-[var(--ink2)] shadow-[0_10px_24px_-14px_rgba(0,0,0,.5)] backdrop-blur-md hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--sk-active)]">
          <Settings2 size={16} strokeWidth={1.75} aria-hidden />
        </button>
      )}
      <aside id={menu} aria-label="Tokens" inert={!open}
        className={`flex min-h-0 origin-top-right flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[color-mix(in_oklab,var(--card),transparent_8%)] shadow-[0_18px_40px_-20px_rgba(0,0,0,.5)] backdrop-blur-md transition-[opacity,scale] duration-150 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${open ? "pointer-events-auto scale-100 opacity-100" : "absolute right-0 top-0 w-full scale-90 opacity-0"}`}>
        <div className="flex items-center justify-between py-2 pl-4 pr-2">
          <h2 className="m-0 text-[13.5px] font-semibold text-[var(--ink)]">Tokens</h2>
          <button ref={folder} type="button" onClick={() => fold(false)} aria-expanded aria-controls={menu} aria-label="Fold tokens away" title="Close" className={barBtn}>
            <Settings2 size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      <div className="min-h-0 space-y-5 overflow-y-auto px-4 pb-4 pt-1">
        {/* a surface is a finish in a colour: two choices, each changing only its own half. A material is only the name
            of a pair, so it shows as a name, never as a third choice */}
        <section>
          <h3 className={head}>Finish</h3>
          {/* two by two, so each finish's name stays on one line */}
          <div role="radiogroup" aria-label="Finish" className="grid grid-cols-2 gap-1">
            {(Object.keys(FINISHES) as Finish[]).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={cur.finish === k} onClick={() => choose({ ...cur, finish: k })}
                className={`${SEG} whitespace-nowrap ${cur.finish === k ? SEG_ON : "text-[var(--ink2)]"}`}>{FINISHES[k].name}</button>
            ))}
          </div>
        </section>
        <section>
          <h3 className={head}>Colour</h3>
          <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-1">
            {(Object.keys(COLORS) as Color[]).map((c) => (
              <button key={c} type="button" role="radio" aria-checked={cur.color === c} title={COLORS[c].name} aria-label={COLORS[c].name} onClick={() => choose({ ...cur, color: c })}
                className="sk ex-sw" {...resolveSurface({ finish: cur.finish, color: c }).attrs} />
            ))}
          </div>
          <p className="m-0 mt-2 font-mono text-[12px] text-[var(--ink)]">{shownName}</p>
        </section>
        <section>
          <h3 className={head}>Density</h3>
          <BarChoice label="Density" options={["compact", "default", "large"] as const} value={d ?? "default"} onChange={setD} />
        </section>
        <section>
          <h3 className={head}>Sunlight</h3>
          <label className="flex items-center gap-3 text-[12.5px] text-[var(--ink2)]">
            <span className="sr-only">Sun angle</span>
            <input type="range" min={0} max={359} value={sun ?? SUN0} onChange={(e) => setSun(+e.target.value)} className="min-w-0 flex-1 accent-[var(--sk-active)]" />
            <span className="w-10 text-right font-mono text-[var(--ink)]">{sun ?? SUN0}°</span>
          </label>
        </section>
        <section>
          <h3 className={head}>Stage</h3>
          {scenes
            ? <BarChoice label="Scene" options={(Object.keys(SCENES) as Scene[]).map((k) => [k, SCENES[k].name] as [Scene, string])} value={scene} onChange={setScene} />
            : <BarChoice label="Stage" options={["light", "dark"] as const} value={dark ? "dark" : "light"} onChange={(v) => setDark(v === "dark")} />}
        </section>
        <section>
          <h3 className={head}>Seams and corners</h3>
          <div className="grid gap-2">
            {TOKENS.map(([k, l, mn, mx, u]) => (
              <label key={k} className="grid grid-cols-[72px_1fr_44px] items-center gap-2 text-[12.5px] text-[var(--ink2)]">{l}
                <input type="range" min={mn} max={mx} value={tok[k]} onChange={(e) => setT({ ...tok, [k]: +e.target.value })} className="min-w-0 accent-[var(--sk-active)]" />
                <span className="text-right font-mono text-[var(--ink)]">{tok[k]}{u}</span>
              </label>
            ))}
          </div>
        </section>
        {controls && (
          <section>
            <h3 className={head}>This demo</h3>
            <div className="flex flex-wrap items-center gap-2">{controls}</div>
          </section>
        )}
      </div>
      <div className="flex items-center justify-end border-t border-[var(--line)] px-3 py-2">
        <button type="button" onClick={reset} className={`${SEG} flex items-center gap-1.5 text-[var(--ink2)] hover:text-[var(--ink)]`}><RotateCcw size={13} strokeWidth={1.75} aria-hidden />Reset</button>
      </div>
      </aside>
    </div>
  )
}

/** The last section of a kit or block page: a few changes worth trying, and its whole source, folded until asked for.
    `source` is the kit or block file itself (imported with ?raw), so it is the code that is running above. */
export function TakeIt({ name, source, changes, also }: { /** The registry item: the kit or block installs whole by this name. */ name: string; source: string; changes: [what: string, how: React.ReactNode][]; /** A second file the kit needs, such as the loop it plays. */ also?: { file: string; source: string } }) {
  const [open, setOpen] = React.useState(false)
  const [openAlso, setOpenAlso] = React.useState(false)
  const id = React.useId()
  const code = source.trimEnd()
  /* where it installs, what it exports, and the stylesheets its parts need: read from registry.json and the file */
  const item = ITEMS[name]
  const target = item.files[0].target ?? item.files[0].path
  const sheet = item.files.find((f) => f.target?.endsWith(".css"))?.target
  const dir = target.slice(0, target.lastIndexOf("/") + 1), file = target.slice(dir.length)
  const exported = /export function (\w+)/.exec(code)?.[1]
  const from = `@/${target.replace(/\.tsx?$/, "")}`
  return (
    <>
      <H2 id="change-it">Change it</H2>
      <dl className="m-0 my-3 grid max-w-[70ch] gap-x-8 gap-y-2.5 sm:grid-cols-[190px_1fr]">
        {changes.map(([what, how]) => (
          <React.Fragment key={what}>
            <dt className="font-semibold text-[var(--ink)]">{what}</dt>
            <dd className="m-0 text-[17px] leading-relaxed text-[var(--body)]">{how}</dd>
          </React.Fragment>
        ))}
      </dl>
      <P>To build on it in your project, add it with this command. It copies <code>{file}</code> to <code>{dir}</code>{also ? <>, with <code>{also.file}</code> beside it,</> : ""} and adds the parts and sounds it uses. Then import its stylesheet after Tailwind. That one line brings the base theme and every part's stylesheet.</P>
      <Install name={name} />
      {sheet && <Code lang="css" file="globals.css">{`@import "tailwindcss";\n@import "../${sheet}";`}</Code>}
      {exported && <Code file="app.tsx">{`import { ${exported} } from "${from}"\n\nexport default function App() {\n  return <${exported} />\n}`}</Code>}
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className="my-2 rounded-lg border border-[var(--line)] px-3 py-1.5 text-[14px] text-[var(--ink)] hover:bg-[var(--card)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">
        {open ? "Close the code" : `Open the code · ${code.split("\n").length} lines`}
      </button>
      {also && (
        <button type="button" aria-expanded={openAlso} aria-controls={`${id}-also`} onClick={() => setOpenAlso(!openAlso)}
          className="my-2 ml-2 rounded-lg border border-[var(--line)] px-3 py-1.5 text-[14px] text-[var(--ink)] hover:bg-[var(--card)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]">
          {openAlso ? `Close ${also.file}` : `Open ${also.file} · ${also.source.trimEnd().split("\n").length} lines`}
        </button>
      )}
      <div id={id} hidden={!open}>{open && <Code>{code}</Code>}</div>
      {also && <div id={`${id}-also`} hidden={!openAlso}>{openAlso && <Code file={also.file}>{also.source.trimEnd()}</Code>}</div>}
    </>
  )
}

export type Prop = [name: string, type: string, def: string, desc: string]
export function Props({ rows, head = ["Prop", "Type", "Default", ""] }: { rows: Prop[]; head?: string[] }) {
  return (
    <div className="docs-table overflow-x-auto rounded-2xl border border-[var(--line)]">
      <table role="table" className="w-full border-collapse text-[14px]">
        <thead role="rowgroup"><tr role="row" className="text-left">{head.map((h, i) => <th key={i} role="columnheader" className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink2)] border-b border-[var(--line)]">{h}</th>)}</tr></thead>
        <tbody role="rowgroup">{rows.map(([n, t, d, desc]) => (
          <tr key={n} role="row" className="align-top">
            <td role="cell" data-label={head[0]} className="px-4 py-3 border-b border-[var(--line)] font-mono text-[13px] whitespace-nowrap">{n}</td>
            <td role="cell" data-label={head[1]} className="px-4 py-3 border-b border-[var(--line)] font-mono text-[12.5px] text-[var(--type)] min-w-[9rem]">{/* a long type may break after < or ( so it never widens the table */}{t.replace(/([<(])/g, "$1\u200B")}</td>
            {/* a default can be a phrase ("the step nearest halfway"): it wraps, so a long one never widens the table */}
            <td role="cell" data-label={head[2]} className="px-4 py-3 border-b border-[var(--line)] font-mono text-[12.5px] text-[var(--ink2)] min-w-[7rem] max-w-[12rem]">{d}</td>
            <td role="cell" data-label={head[3]} className="px-4 py-3 border-b border-[var(--line)] text-[var(--body)] min-w-[220px]">{desc}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

/** A plain table for anything that isn't a list of props, with its own columns. */
export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="docs-table my-4 overflow-x-auto rounded-2xl border border-[var(--line)]">
      <table role="table" className="w-full border-collapse text-[14px]">
        <thead role="rowgroup"><tr role="row" className="text-left">{head.map((h) => <th key={h} role="columnheader" className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink2)] border-b border-[var(--line)]">{h}</th>)}</tr></thead>
        <tbody role="rowgroup">{rows.map((r, i) => (
          <tr key={i} role="row" className="align-top">
            {r.map((c, j) => <td key={j} role="cell" data-label={head[j]} className={`px-4 py-3 border-b border-[var(--line)] ${j === 0 ? "font-semibold text-[var(--ink)] whitespace-nowrap" : "text-[var(--body)]"}`}>{c}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

export function Keys({ rows }: { rows: [string, string][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--line)]">
      <table className="w-full border-collapse text-[14px]">
        <thead><tr className="text-left">{["Key", "Action"].map((h) => <th key={h} className="px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink2)] border-b border-[var(--line)]">{h}</th>)}</tr></thead>
        <tbody>{rows.map(([k, a]) => (
          <tr key={k}>
            <td className="px-4 py-3 border-b border-[var(--line)] whitespace-nowrap">{k.split(" · ").map((x) => <kbd key={x} className="mr-1.5 inline-block rounded-md border border-[var(--line)] bg-[var(--card)] px-1.5 py-0.5 font-mono text-[12px] shadow-[0_1px_0_var(--line)]">{x}</kbd>)}</td>
            <td className="px-4 py-3 border-b border-[var(--line)] text-[var(--body)]">{a}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

/* Install commands in the reader's package manager. The choice is remembered and shared by every command on the site. */
const PMS = { pnpm: "pnpm dlx shadcn@latest add", npm: "npx shadcn@latest add", yarn: "yarn shadcn@latest add", bun: "bunx --bun shadcn@latest add" } as const
type PM = keyof typeof PMS
function usePM(): [PM, (p: PM) => void] {
  const read = () => ((typeof localStorage !== "undefined" && localStorage.getItem("sk-docs-pm")) || "pnpm") as PM
  const [pm, setPm] = React.useState<PM>(read)
  React.useEffect(() => { const on = () => setPm(read()); addEventListener("sk-pm", on); return () => removeEventListener("sk-pm", on) }, [])
  return [pm, (p) => { localStorage.setItem("sk-docs-pm", p); dispatchEvent(new Event("sk-pm")) }]
}
export function Install({ name, size }: { name: string | string[]; size?: "sm" }) {
  const [pm, setPm] = usePM()
  const names = (Array.isArray(name) ? name : [name]).map((n) => `@synthkit/${n}`).join(" ")
  const tabs = (
    <div role="radiogroup" aria-label="Package manager" className="flex h-full items-stretch gap-1">
      {(Object.keys(PMS) as PM[]).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={pm === k} onClick={() => setPm(k)}
          className={`${barTab(pm === k)} font-mono text-[12.5px]`}>{k}</button>
      ))}
    </div>
  )
  return <div className={size === "sm" ? "" : "my-4"}><Code lang="bash" head={tabs} size={size}>{`${PMS[pm]} ${names}`}</Code></div>
}

/** A preview whose code is its own children, printed by the docs build (vite.config.ts, demoCode), so the two can't
    differ. Use it for any demo that is plain JSX. A demo that holds state, or has a control of its own beside it,
    uses Preview and gives its code by hand. */
/** A demo whose code is its own children: the build (vite.config.ts) prints the JSX inside `<Demo>` as its `code`, so the
    two can't differ. Otherwise it is a Preview. */
export const Demo = Preview

/* The settings panel's own controls: a choice of one from a few, and an on/off. A demo passes them in `controls` for
   the one or two things only it can change, so every control in the panel looks and works the same. */
const SEG = "rounded-md px-2 py-1 text-[12.5px] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]"
const SEG_ON = "bg-[var(--card)] shadow-[0_0_0_1px_var(--line)]"
export function BarChoice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly (T | [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <span className="ex-group" role="radiogroup" aria-label={label}>
      {options.map((o) => { const [k, name] = Array.isArray(o) ? o : [o, o]; return (
        <button key={k} type="button" role="radio" aria-checked={value === k} onClick={() => onChange(k)} className={`${SEG} capitalize ${value === k ? SEG_ON : "text-[var(--ink2)]"}`}>{name}</button>
      ) })}
    </span>
  )
}
export function BarToggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return <button type="button" aria-pressed={on} onClick={() => onChange(!on)} className={`${SEG} ${on ? SEG_ON : "text-[var(--ink2)]"}`}>{label}</button>
}

/** A demo's code, as the panel has set it: what the reader picks is printed, so copying the code draws what the
    demo shows. The bar's settings go on the first <SynthKit> (one is wrapped round the code if there
    is none). `onCase` also sets the first Case's surface, for a kit whose case follows the picked material. */
export function benchCode(code: string, set: { material?: Material; finish?: Finish; color?: Color; density?: Density; sun?: number; onCase?: boolean }) {
  const attrs: [string, string][] = []
  if (set.material) attrs.push(["material", `"${set.material}"`])
  /* each is put first in the tag, so they print in the reverse of this order: finish before colour */
  if (set.color) attrs.push(["color", `"${set.color}"`])
  if (set.finish) attrs.push(["finish", `"${set.finish}"`])
  if (set.density) attrs.push(["density", `"${set.density}"`])
  if (set.sun != null) attrs.push(["sun", `{${set.sun}}`])
  if (!attrs.length) return code
  let out = code
  /* the surface printed is the one picked: a material, or a finish and colour, never both */
  const surface = set.material ? `material="${set.material}"` : set.finish ? `finish="${set.finish}" color="${set.color}"` : ""
  if (set.onCase && surface) {
    out = out.replace(/<Case\b[^>]*>/, (tag) => tag.replace(/\s(material|finish|color)="[^"]*"/g, "").replace(/^<Case\b/, `<Case ${surface}`))
  }
  const put = (tag: string) => attrs.reduce((t, [k, v]) => {
    const re = new RegExp(`\\s${k}=(?:"[^"]*"|\\{[^}]*\\})`)
    return re.test(t) ? t.replace(re, ` ${k}=${v}`) : t.replace(/^<SynthKit\b/, `<SynthKit ${k}=${v}`)
  }, tag)
  const clear = (tag: string) => surface ? tag.replace(/\s(material|finish|color)="[^"]*"/g, "") : tag
  if (/<SynthKit\b[^>]*>/.test(out)) return out.replace(/<SynthKit\b[^>]*>/, (tag) => put(clear(tag)))
  /* lines of script before the JSX (a hook, a const) stay above the wrapper */
  const at = out.search(/^</m), head = at > 0 ? out.slice(0, at) : "", jsx = at > 0 ? out.slice(at) : out
  return `${head}${put("<SynthKit>")}\n${jsx.replace(/^/gm, "  ")}\n</SynthKit>`
}
/** The JSX a block's component returns, read from the block's own file (imported with ?raw), so the code under a small
    block is the code that is running. */
export const jsxOf = (source: string) => {
  const body = source.split(/\n  return \(\n/)[1]?.split(/\n  \)\n\}/)[0] ?? source
  return body.replace(/^    /gm, "")
}
