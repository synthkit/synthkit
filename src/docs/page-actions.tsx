import * as React from "react"
import { Check, ChevronDown, Copy, ExternalLink, FileText } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@site/components/ui/dropdown-menu"

/* Beside a page's title: the page as Markdown, to paste into an agent or to open in one. Every page has a text version
   at its address plus .md, made by the build from the same render as the page (scripts/page-md.mjs). The dev server
   doesn't make them, so Copy page says it failed there. */

const SITE = "https://synthkit.dev"
const SEG = "flex h-8 items-center gap-1.5 whitespace-nowrap border border-[var(--line)] text-[13.5px] font-medium text-[var(--ink2)] hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--sk-active)] [&_svg]:size-[15px] [&_svg]:[stroke-width:1.75]"

/* the menu's items: the button's type size, a row as tall as the button, icons in the quiet ink until the row is under
   the pointer or has focus */
const ITEM = "[&_[data-slot=dropdown-menu-item]]:h-8 [&_[data-slot=dropdown-menu-item]]:gap-2 [&_[data-slot=dropdown-menu-item]]:px-2 [&_[data-slot=dropdown-menu-item]]:text-[13.5px] [&_svg]:size-[15px] [&_svg]:[stroke-width:1.75] [&_svg]:text-[var(--ink2)] [&_[data-slot=dropdown-menu-item]:focus_svg]:text-[var(--ink)]"

export function PageActions() {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")
  const md = () => `${location.pathname.replace(/\/$/, "")}.md`
  const prompt = () => `I'm reading the SynthKit docs. Read ${SITE}${md()} and help me use what it describes.`
  const done = (s: "copied" | "failed") => { setState(s); setTimeout(() => setState("idle"), 1600) }
  const copy = async () => {
    const text = fetch(md()).then((r) => { if (!r.ok || !(r.headers.get("content-type") ?? "").includes("markdown")) throw new Error(); return r.text() })
    try {
      /* a ClipboardItem takes the text while it is still on its way, so Safari counts the copy as part of the click */
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ "text/plain": text.then((t) => new Blob([t], { type: "text/plain" })) })])
      else await navigator.clipboard.writeText(await text)
      done("copied")
    } catch { done("failed") }
  }
  const open = (base: string) => window.open(`${base}${encodeURIComponent(prompt())}`, "_blank", "noopener")
  return (
    <div className="flex shrink-0">
      <button type="button" onClick={copy} className={`${SEG} rounded-l-md px-2.5 max-sm:px-2`} aria-live="polite">
        {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        {/* on a phone, the icon alone, so a long title keeps its width */}
        <span className="max-sm:sr-only">{state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy page"}</span>
      </button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger aria-label="More ways to use this page" className={`${SEG} -ml-px rounded-r-md px-1.5 data-[state=open]:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)] data-[state=open]:text-[var(--ink)]`}>
          <ChevronDown aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={6} className={`w-auto min-w-48 p-1 shadow-[0_10px_30px_-12px_rgba(0,0,0,.25)] ${ITEM}`}>
          <DropdownMenuItem asChild><a href={md()} target="_blank" rel="noopener"><FileText aria-hidden />View as Markdown</a></DropdownMenuItem>
          <DropdownMenuItem onSelect={() => open("https://claude.ai/new?q=")}><ExternalLink aria-hidden />Open in Claude</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => open("https://chatgpt.com/?q=")}><ExternalLink aria-hidden />Open in ChatGPT</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
