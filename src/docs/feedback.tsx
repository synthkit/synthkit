/* Feedback, only in a build with SK_FEEDBACK=1 (off on synthkit.dev for now). A reader presses Feedback, clicks anything on the page and
   leaves a note pinned to it: a like, a dislike, a suggestion or a bug. Notes go to Netlify Forms, each with a link
   that opens the page with the pin where it was left.

   A link with ?name=Sam fills in the reader's name; it is kept on their device and they can change it. A link with
   ?pin=… shows one pin, read-only.

   Where a pin sits: the part it was left on (or the paragraph, heading or code), found again by its path from <main>,
   and the point within it as fractions of its box, so it lands on the same spot at any width. If the page has changed
   and the path no longer leads anywhere, it falls back to the same distance down <main>. */
import * as React from "react"
import { createPortal } from "react-dom"
import { MessageSquare } from "lucide-react"
import { Display } from "@/components/synthkit/display"
import { Critter, useCritter } from "./critter"
import { href } from "./nav"
import "./feedback.css"

type Kind = "like" | "dislike" | "suggestion" | "bug"
const KINDS: [Kind, string][] = [["like", "Like"], ["dislike", "Dislike"], ["suggestion", "Suggestion"], ["bug", "Bug"]]

type Pin = {
  page: string
  /** child indices from <main> to the element the pin is on */
  path: number[]
  /** the point within that element, as fractions of its width and height */
  fx: number; fy: number
  /** the fallback: fraction of <main>'s width, and px down from its top */
  mx: number; my: number
  section?: string; part?: string
  kind?: Kind; note?: string; name?: string
}

const NAME = "sk-feedback-name", SENT = "sk-feedback-sent", SEEN = "sk-feedback-seen"
const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") as T } catch { return d } }

const mainEl = () => document.querySelector("main")

/* What a click is on: the part (the outermost SynthKit element short of its case or stage, or the case itself),
   else the nearest block of text, else the element itself. */
function anchorOf(t: Element): Element {
  const m = mainEl()
  if (!m || !m.contains(t)) return t
  let part: Element | null = null
  for (let e: Element | null = t; e && e !== m; e = e.parentElement) {
    if (e.classList.contains("sk-case") || e.classList.contains("sk-stage")) { part ??= e; break }
    if (e.classList.contains("sk")) part = e
  }
  return part ?? t.closest("p, li, h1, h2, h3, pre, figure, table, button, a, label") ?? t
}

const partName = (e: Element) => [...e.classList].find((c) => c.startsWith("sk-"))?.slice(4)

function pathTo(e: Element): number[] {
  const m = mainEl(), out: number[] = []
  for (let n: Element | null = e; n && n !== m && n.parentElement; n = n.parentElement) out.unshift([...n.parentElement.children].indexOf(n))
  return out
}
function follow(path: number[]): Element | null {
  let n: Element | null = mainEl()
  for (const i of path) n = n?.children[i] ?? null
  return n
}

/* the heading of the section an element sits in: the last one above it */
function sectionOf(e: Element): string | undefined {
  const top = e.getBoundingClientRect().top
  let found: HTMLElement | undefined
  for (const h of document.querySelectorAll<HTMLElement>("main [data-toc]")) if (h.getBoundingClientRect().top <= top + 1) found = h
  return found?.id
}

function pinAt(page: string, x: number, y: number, target: Element): Pin {
  const a = anchorOf(target), r = a.getBoundingClientRect(), m = mainEl()!.getBoundingClientRect()
  return {
    page, path: pathTo(a),
    fx: r.width ? (x - r.left) / r.width : 0, fy: r.height ? (y - r.top) / r.height : 0,
    mx: (x - m.left) / m.width, my: y - m.top,
    section: sectionOf(a), part: a.closest(".sk") ? partName(a) : undefined,
  }
}

/** Where a pin is now, in page coordinates. */
function place(p: Pin): { x: number; y: number } | null {
  const m = mainEl()
  if (!m) return null
  const a = follow(p.path)
  if (a && a !== m) {
    const r = a.getBoundingClientRect()
    if (r.width || r.height) return { x: r.left + p.fx * r.width + scrollX, y: r.top + p.fy * r.height + scrollY }
  }
  const r = m.getBoundingClientRect()
  return { x: r.left + p.mx * r.width + scrollX, y: r.top + p.my + scrollY }
}

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))
const linkTo = (p: Pin) => `${location.origin}${href(p.page)}?pin=${b64(JSON.stringify({ ...p, note: p.note?.slice(0, 600) }))}`

/* ?name= and ?pin= are read once; the name is then dropped from the address, so a link passed on doesn't carry it */
function fromUrl(): { name?: string; pin?: Pin } {
  const q = new URLSearchParams(location.search), name = q.get("name")?.trim() || undefined
  let pin: Pin | undefined
  try { const s = q.get("pin"); if (s) pin = JSON.parse(unb64(s)) } catch { /* a broken link shows nothing */ }
  if (name) {
    localStorage.setItem(NAME, JSON.stringify(name))
    q.delete("name")
    history.replaceState(null, "", `${location.pathname}${q.size ? `?${q}` : ""}${location.hash}`)
  }
  return { name, pin }
}

/* read when this module loads, once, so a re-render can't read an address the first read already tidied */
const URL_STATE = fromUrl()

/* re-measure on resize, on layout changes in <main> and when the route changes */
function useLayoutTick(page: string) {
  const [, set] = React.useState(0)
  React.useEffect(() => {
    const bump = () => set((n) => n + 1), ro = new ResizeObserver(bump), m = mainEl()
    if (m) ro.observe(m)
    addEventListener("resize", bump)
    const t = setTimeout(bump, 60)
    return () => { ro.disconnect(); removeEventListener("resize", bump); clearTimeout(t) }
  }, [page])
}

function Dot({ p, n, kind, onClick, label }: { p: Pin; n?: number; kind?: Kind; onClick?: () => void; label: string }) {
  const at = place(p)
  if (!at) return null
  return (
    <button type="button" className="fb-ui fb-pin" data-kind={kind} aria-label={label} onClick={onClick} style={{ left: at.x, top: at.y }}>
      {n != null && <span>{n}</span>}
    </button>
  )
}

/* a card beside a pin, kept on screen */
function Card({ p, children, label }: { p: Pin; children: React.ReactNode; label: string }) {
  const at = place(p)
  if (!at) return null
  /* beside the pin, right or left; on a narrow screen, under it */
  const w = Math.min(336, innerWidth - 24), lo = scrollX + 12, hi = scrollX + innerWidth - 12
  const side = at.x + 18 + w <= hi ? at.x + 18 : at.x - 18 - w >= lo ? at.x - 18 - w : null
  const style = side != null ? { left: side, top: at.y - 14, width: w } : { left: Math.min(Math.max(lo, at.x - w / 2), hi - w), top: at.y + 20, width: w }
  return <div className="fb-ui fb-card" role="dialog" aria-label={label} style={style}>{children}</div>
}

const where = (p: Pin) => [p.part, p.section && `in ${p.section.replace(/-/g, " ")}`].filter(Boolean).join(" ") || "this spot"

export function Feedback({ page }: { page: string }) {
  const url = URL_STATE
  const [on, setOn] = React.useState(false)
  const [name, setName] = React.useState<string>(() => read(NAME, ""))
  const [draft, setDraft] = React.useState<Pin | null>(null)
  const [kind, setKind] = React.useState<Kind>("suggestion")
  const [note, setNote] = React.useState("")
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "failed">("idle")
  const [sent, setSent] = React.useState<Pin[]>(() => read(SENT, []))
  const [open, setOpen] = React.useState<Pin | null>(null)
  const [hover, setHover] = React.useState<DOMRect | null>(null)
  const [intro, setIntro] = React.useState(() => !localStorage.getItem(SEEN))
  const [toast, setToast] = React.useState<number>(0)
  const seen = () => { setIntro(false); localStorage.setItem(SEEN, "1") }
  const shared = url.pin?.page === page ? url.pin : undefined
  const [showShared, setShowShared] = React.useState(true)
  useLayoutTick(page)

  /* a shared pin: scroll to it once the page has rendered */
  React.useEffect(() => {
    if (!shared) return
    const t = setTimeout(() => { const at = place(shared); if (at) scrollTo({ top: Math.max(0, at.y - innerHeight / 3) }) }, 120)
    return () => clearTimeout(t)
  }, [page])

  const close = React.useCallback(() => { setOn(false); setDraft(null); setHover(null); setOpen(null); setState("idle") }, [])
  React.useEffect(() => { setDraft(null); setOpen(null) }, [page])

  /* in feedback mode a click pins a note instead of working the part under it */
  React.useEffect(() => {
    if (!on) return
    /* only the page itself is caught: the header, the sidebar and our own cards work as usual */
    const caught = (e: Event) => { const t = e.target as Element; return !t.closest?.(".fb-ui") && !!mainEl()?.contains(t) }
    const block = (e: Event) => { if (caught(e)) { e.preventDefault(); e.stopPropagation() } }
    const click = (e: MouseEvent) => {
      if (!caught(e)) return
      block(e)
      const t = e.target as Element
      setDraft(pinAt(page, e.clientX, e.clientY, t)); setOpen(null); setState("idle"); setHover(null)
    }
    const move = (e: PointerEvent) => {
      const t = e.target as Element
      setHover(e.pointerType === "mouse" && caught(e) ? anchorOf(t).getBoundingClientRect() : null)
    }
    const unhover = () => setHover(null)
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { if (draft || open) { setDraft(null); setOpen(null) } else close() } }
    const evs = ["pointerdown", "pointerup", "mousedown", "mouseup", "dblclick", "contextmenu"] as const
    for (const ev of evs) addEventListener(ev, block, { capture: true, passive: false })
    addEventListener("click", click, true); addEventListener("pointermove", move, true); addEventListener("keydown", key); addEventListener("scroll", unhover)
    document.documentElement.dataset.feedback = ""
    return () => {
      for (const ev of evs) removeEventListener(ev, block, { capture: true })
      removeEventListener("click", click, true); removeEventListener("pointermove", move, true); removeEventListener("keydown", key); removeEventListener("scroll", unhover)
      delete document.documentElement.dataset.feedback
    }
  }, [on, page, draft, open, close])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft || !note.trim()) return
    const pin: Pin = { ...draft, kind, note: note.trim(), name: name.trim() || undefined }
    localStorage.setItem(NAME, JSON.stringify(name.trim()))
    const a = follow(pin.path)
    const body = new URLSearchParams({
      "form-name": "feedback", name: name.trim() || "Anonymous", kind, note: note.trim(),
      page: `${document.title} (${href(page)})`, where: where(pin), link: linkTo(pin),
      screen: `${innerWidth}×${innerHeight}`, theme: document.documentElement.dataset.theme ?? "",
      sun: a ? getComputedStyle(a).getPropertyValue("--sk-sun").trim() : "",
    })
    setState("sending")
    try {
      const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() })
      if (!r.ok) throw new Error(String(r.status))
      const next = [...sent, pin]
      setSent(next); localStorage.setItem(SENT, JSON.stringify(next))
      setDraft(null); setNote(""); setState("sent"); setToast(Date.now())
    } catch { setState("failed") }
  }

  const mine = sent.filter((p) => p.page === page)
  const layer = (
    <>
      {on && hover && !draft && <div className="fb-hover" style={{ left: hover.left + scrollX - 3, top: hover.top + scrollY - 3, width: hover.width + 6, height: hover.height + 6 }} />}
      {on && mine.map((p, i) => <Dot key={i} p={p} n={i + 1} kind={p.kind} label={`Your note ${i + 1}`} onClick={() => { setOpen(open === p ? null : p); setDraft(null) }} />)}
      {shared && showShared && <Dot p={shared} kind={shared.kind} label="Shared note" onClick={() => setOpen(open === shared ? null : shared)} />}
      {open && (
        <Card p={open} label="Note">
          <div className="fb-head"><span>{KINDS.find(([k]) => k === open.kind)?.[1] ?? "Note"}{open.name ? ` · ${open.name}` : ""}</span><button type="button" className="fb-x" aria-label="Close" onClick={() => setOpen(null)}>×</button></div>
          <p className="fb-note">{open.note}</p>
          <div className="fb-where">On {where(open)}</div>
          {open === shared && <button type="button" className="fb-btn" onClick={() => { setShowShared(false); setOpen(null) }}>Hide pin</button>}
        </Card>
      )}
      {draft && (
        <>
          <Dot p={draft} kind={kind} label="New note" />
          <Card p={draft} label="Leave a note">
            <form onSubmit={send}>
              <div className="fb-head"><span>On {where(draft)}</span><button type="button" className="fb-x" aria-label="Cancel" onClick={() => setDraft(null)}>×</button></div>
              <div className="fb-kinds" role="radiogroup" aria-label="Kind">
                {KINDS.map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={kind === k} data-kind={k} onClick={() => setKind(k)}>{t}</button>)}
              </div>
              <textarea autoFocus rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What do you think?" aria-label="Note"
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(e) }} />
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" />
              <div className="fb-row">
                {state === "failed" && <span className="fb-err">Couldn’t send. Try again?</span>}
                <button type="submit" className="fb-btn fb-send" disabled={!note.trim() || state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button>
              </div>
            </form>
          </Card>
        </>
      )}
      {on && !draft && !open && (
        <div className="fb-ui fb-bar" role="status">
          Click anything to pin a note.
          <button type="button" className="fb-btn" onClick={close}>Done</button>
        </div>
      )}
      {intro && <Intro name={name} setName={setName} onClose={() => { localStorage.setItem(NAME, JSON.stringify(name.trim())); seen() }} />}
      {toast > 0 && <Toast key={toast} name={name} onDone={() => setToast(0)} />}
    </>
  )

  return (
    <>
      <button type="button" className="fb-ui fb-toggle" aria-pressed={on} aria-label="Feedback"
        onClick={() => { if (on) close(); else { setOn(true); if (intro) seen() } }}>
        <MessageSquare size={14} aria-hidden /><span className="fb-label">Feedback</span>{mine.length > 0 && <span className="fb-count">{mine.length}</span>}
      </button>
      {createPortal(<div className="fb-layer">{layer}</div>, document.body)}
    </>
  )
}

const HELLO = "Hello, visitor."
const SAY = "This is a prototype, so you're encouraged to leave feedback: what you like, what you dislike, or any bug you find. That would be terrific."

/* The first visit: the guide spins up in a card in the middle of the page, over a dark backdrop, and types its welcome, with the reader's name to check. */
function Intro({ name, setName, onClose }: { name: string; setName: (n: string) => void; onClose: () => void }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const [n, setN] = React.useState(still ? SAY.length : 0)
  React.useEffect(() => {
    if (n >= SAY.length) return
    const t = setTimeout(() => setN((k) => Math.min(SAY.length, k + 2)), n === 0 ? 700 : 24)
    return () => clearTimeout(t)
  }, [n])
  const pose = useCritter({ talking: n > 0 && n < SAY.length, spinUp: 1800 })
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    addEventListener("keydown", key)
    return () => removeEventListener("keydown", key)
  }, [onClose])
  return (
    <div className="fb-ui fb-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
    <div className="fb-intro" role="dialog" aria-modal="true" aria-labelledby="fb-hello" aria-describedby="fb-say">
      <button type="button" className="fb-x fb-intro-x" aria-label="Close" onClick={onClose}>×</button>
      <div className="fb-intro-top">
        <div className="fb-screen" aria-hidden><Display span="2x2"><Critter className="sk-mono" pose={pose} /></Display></div>
        <div className="fb-intro-text" onClick={() => setN(SAY.length)}>
          <div id="fb-hello" className="fb-hello">{HELLO}</div>
          <p id="fb-say" className="sr-only">{SAY}</p>
          <p className="fb-say" aria-hidden>{SAY.slice(0, n)}{n < SAY.length && <span className="fb-caret" />}<span className="fb-rest">{SAY.slice(n)}</span></p>
        </div>
      </div>
      <form className="fb-intro-form" onSubmit={(e) => { e.preventDefault(); onClose() }}>
        <label className="fb-field"><span>Your name</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="So I know who said what" /></label>
        <button type="submit" className="fb-btn fb-send">OK</button>
      </form>
      <div className="fb-tip">Press <b>Feedback</b> at the top whenever you spot something.</div>
    </div>
    </div>
  )
}

/* After a note is sent: a short thanks at the top, the guide hopping. */
function Toast({ name, onDone }: { name: string; onDone: () => void }) {
  const pose = useCritter({ happy: true })
  React.useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t) }, [])
  const first = name.trim().split(" ")[0]
  return (
    <div className="fb-ui fb-toast" role="status">
      <span className="fb-toast-screen" aria-hidden><Critter className="fb-toast-critter" pose={pose} /></span>
      <span>Thanks{first ? `, ${first}` : ""}. That's terrific.</span>
    </div>
  )
}
