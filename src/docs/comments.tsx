/* What people have said about SynthKit in public, word for word, the unkind with the kind. On the home page, on a
   desktop only: a small stack of toasts in the bottom right corner (shadcn's toast, Sonner), one comment each, the
   starting on a different one each visit. It arrives once you scroll past the instrument and asks nothing of you:
   the top one leaves by itself after a few seconds and shows the next, until the corner is empty. Holding the pointer
   over the stack opens it out and keeps it there. Each names its author as a link to the post, in a new tab, and its cross puts
   that one away. A comment shows once in a tab.

   The home page loads this file on demand, so a phone never fetches it. */
import * as React from "react"
import { Toaster, toast } from "sonner"
import { ArrowUpRight, X } from "lucide-react"
import "./comments.css"

/* `post` is left out where Threads shows the post only to people who are signed in: the link then goes to its author. */
type Comment = { by: string; text: string; post?: string }

/* Unkind and kind turn about. A visit starts on any one of them and goes round from there. The text is never edited. */
const COMMENTS: Comment[] = [
  { by: "huviagadi", text: "Yeah, we actually don't need more teenage engineering slop", post: "DgK_DHkG0FY" },
  { by: "craigatallahfrost", text: "This is *so* good.", post: "Dg3s-9wGIDB" },
  { by: "noizinger", text: "react components, ewww" },
  { by: "pabztor", text: "Don't mind if I do.", post: "Dg3tO7Wh41-" },
]
const link = (c: Comment) => `https://www.threads.com/@${c.by}${c.post ? `/post/${c.post}` : ""}`

/* the comments already shown in this tab */
const SHOWN = "sk-comments-shown"
const shown = (): string[] => { try { return JSON.parse(sessionStorage.getItem(SHOWN) ?? "[]") as string[] } catch { return [] } }
const mark = (by: string) => { try { sessionStorage.setItem(SHOWN, JSON.stringify([...new Set([...shown(), by])])) } catch { /* private mode */ } }

/** How long each comment is on top before it leaves, in ms. */
const STAYS = 7000
/** How far down the page, as a share of the window's height, before the stack arrives. */
const AFTER = 0.5
let mounts = 0

function Card({ c, onAway }: { c: Comment; onAway: () => void }) {
  /* Sonner makes each toast a Tab stop of its own, before the cross and the link in it. That is one stop too many
     for a card this small, so the toast itself is skipped. */
  const skip = (el: HTMLDivElement | null) => { const li = el?.closest("li"); if (li) li.tabIndex = -1 }
  return (
    <div className="cm" ref={skip}>
      <p>{c.text}</p>
      <button type="button" className="cm-x" onClick={onAway} aria-label="Put away"><X size={14} strokeWidth={2} aria-hidden /></button>
      <a href={link(c)} target="_blank" rel="noreferrer" data-umami-event="Comment">@{c.by}<ArrowUpRight size={13} strokeWidth={2} aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
    </div>
  )
}

export default function Comments() {
  /* what a screen reader is told when the stack arrives: the comment on top and how many are behind it, once */
  const [said, say] = React.useState("")
  React.useEffect(() => {
    const run = ++mounts
    /* Sonner's own region reads every toast out as it is added, which is all of them at once. It is turned off, and
       the line above is read in its place. */
    document.querySelector('section[aria-label^="Comments about SynthKit"]')?.setAttribute("aria-live", "off")
    let leaving = false, done = false
    const arrive = () => {
      if (done || scrollY < innerHeight * AFTER) return
      done = true
      removeEventListener("scroll", arrive)
      const first = Math.floor(Math.random() * COMMENTS.length), seen = shown()
      const left = [...COMMENTS.slice(first), ...COMMENTS.slice(0, first)].filter((c) => !seen.includes(c.by))
      if (left.length) say(`A comment about SynthKit, from @${left[0].by}: ${left[0].text}${left.length > 1 ? ` ${left.length - 1} more in the Comments region.` : ""}`)
      /* the last one added sits on top, so add them back to front; the top one leaves first, then each in turn */
      left.map((c, i) => [c, i + 1] as const).reverse().forEach(([c, turn]) => {
        const id = `${c.by}-${run}`
        toast.custom(() => <Card c={c} onAway={() => toast.dismiss(id)} />, { id, duration: STAYS * turn,
          onAutoClose: () => mark(c.by), onDismiss: () => { if (!leaving) mark(c.by) } })
      })
    }
    /* Sonner remembers where focus came from and sends it back there when it leaves the toasts, which suits its own
       shortcut (alt+T jumps in, and out again). Reached with Tab it makes a loop: out of the last toast, back to the
       link before the first, and in again. So when Tab brings focus in, Sonner is told it came from nowhere and has
       nothing to send it back to. This runs before React hears of the focus. */
    const tabbedIn = (e: FocusEvent) => {
      const to = e.target as Element | null, from = e.relatedTarget as Element | null
      const box = to?.closest?.("[data-sonner-toaster]")
      if (box && to !== box && from && !box.contains(from)) Object.defineProperty(e, "relatedTarget", { value: null })
    }
    document.addEventListener("focusin", tabbedIn, true)
    addEventListener("scroll", arrive, { passive: true })
    arrive()
    return () => { leaving = true; removeEventListener("scroll", arrive); document.removeEventListener("focusin", tabbedIn, true); toast.dismiss() }
  }, [])

  return <><div role="status" className="sr-only">{said}</div><Toaster position="bottom-right" visibleToasts={COMMENTS.length} gap={8} offset={24} containerAriaLabel="Comments about SynthKit"
    style={{ zIndex: 40, ["--width" as string]: "320px" }} /></>
}
