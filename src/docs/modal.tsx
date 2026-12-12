/* The modal a demo expands into, and the icon button round it. They live apart from the demo frame (page.tsx) so a page
   that only needs the modal, such as the home page, does not load the code highlighter with it. */
import * as React from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

/** One size for every icon button round code and demos (copy, expand, close): a 32px box, a 15px icon at a 1.75
    stroke, the lucide default the header's icons use. The copy button's icon comes from the Code Block, so it is sized
    here. */
export const ICON_BTN = "size-8 rounded-md [&_svg]:!size-[15px] [&_svg]:[stroke-width:1.75]"
export const barBtn = `${ICON_BTN} grid place-items-center text-[var(--ink2)] hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--sk-active)]`

/** How long the modal takes to open and close, in ms. */
const MODAL_MS = 200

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
