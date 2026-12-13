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
  return (
    <div className="cm">
      <p>{c.text}</p>
      <button type="button" className="cm-x" onClick={onAway} aria-label="Put away"><X size={14} strokeWidth={2} aria-hidden /></button>
      <a href={link(c)} target="_blank" rel="noreferrer" data-umami-event="Comment">@{c.by}<ArrowUpRight size={13} strokeWidth={2} aria-hidden /></a>
    </div>
  )
}

export default function Comments() {
  React.useEffect(() => {
    const run = ++mounts
    let leaving = false, done = false
    const arrive = () => {
      if (done || scrollY < innerHeight * AFTER) return
      done = true
      removeEventListener("scroll", arrive)
      const first = Math.floor(Math.random() * COMMENTS.length), seen = shown()
      const left = [...COMMENTS.slice(first), ...COMMENTS.slice(0, first)].filter((c) => !seen.includes(c.by))
      /* the last one added sits on top, so add them back to front; the top one leaves first, then each in turn */
      left.map((c, i) => [c, i + 1] as const).reverse().forEach(([c, turn]) => {
        const id = `${c.by}-${run}`
        toast.custom(() => <Card c={c} onAway={() => toast.dismiss(id)} />, { id, duration: STAYS * turn,
          onAutoClose: () => mark(c.by), onDismiss: () => { if (!leaving) mark(c.by) } })
      })
    }
    addEventListener("scroll", arrive, { passive: true })
    arrive()
    return () => { leaving = true; removeEventListener("scroll", arrive); toast.dismiss() }
  }, [])

  return <Toaster position="bottom-right" visibleToasts={COMMENTS.length} gap={8} offset={24} containerAriaLabel="Comments about SynthKit"
    style={{ zIndex: 40, ["--width" as string]: "320px" }} />
}
