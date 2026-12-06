import * as React from "react"
import { PageHead, H2 } from "@docs/page"
import { NAV, href, labelOf, type Page } from "@docs/nav"
import { Mark } from "@docs/mark"

/* The Components overview: a list of names, not a gallery. The New group
   shows only when a part is marked new in nav.tsx. */
function List({ pages, mark = true }: { pages: Page[]; mark?: boolean }) {
  return (
    <ul className="m-0 my-3 list-none columns-2 gap-8 p-0 text-[16px] sm:columns-3">
      {pages.map((p) => (
        <li key={p.id} className="break-inside-avoid py-1">
          <a href={href(p.id)} className="text-[var(--ink)]">{labelOf(p)}</a>
          {mark && p.isNew && <Mark>New</Mark>}
        </li>
      ))}
    </ul>
  )
}

export function ComponentsOverview() {
  const comp = NAV.find((g) => g.group === "Components")!
  const blocks = NAV.find((g) => g.group === "Blocks")!.pages
  const fresh = [...comp.pages, ...blocks].filter((p) => p.isNew)
  const id = (t: string) => t.toLowerCase().replace(/\s+/g, "-")
  return (
    <>
      <PageHead title="Components" lede="This page lists the parts in SynthKit by set, then the blocks made from them. Each name opens its page." />
      {fresh.length > 0 && <><H2 id="new">New</H2><List pages={fresh} mark={false} /></>}
      {comp.sets!.map(([set, pages]) => <React.Fragment key={set}><H2 id={id(set)}>{set}</H2><List pages={pages} /></React.Fragment>)}
      <H2 id="blocks">Blocks</H2>
      <List pages={blocks} />
    </>
  )
}
