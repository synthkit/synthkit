import * as React from "react"
import INDEX from "virtual:docs-index"
import { PageHead, H2 } from "@docs/page"
import { NAV, href, labelOf, type Page } from "@docs/nav"
import { Mark } from "@docs/mark"
import { Drawing } from "@docs/drawings"

/* The Components overview: a card for each part and block, with its drawing, its name and one line. The line is the
   first sentence of the page's own lede, less its "A Dial is", so it is one fact in one place. The New group shows
   only when a part is marked new in nav.tsx. */
function lineOf(p: Page) {
  const first = (INDEX[p.id]?.lede ?? "").split(/(?<=\.)\s/)[0]
  const rest = first.replace(new RegExp(`^(?:An?|The) ${p.title} is |^${p.title} is `), "")
  return rest.charAt(0).toUpperCase() + rest.slice(1)
}

function Cards({ pages, mark = true }: { pages: Page[]; mark?: boolean }) {
  return (
    <ul className="ov-cards">
      {pages.map((p) => (
        <li key={p.id}>
          <a href={href(p.id)} className="ov-card">
            <span className="ov-tile"><Drawing id={p.id} /></span>
            <span className="ov-text">
              <span className="ov-name">{labelOf(p)}{mark && p.isNew && <Mark>New</Mark>}</span>
              <span className="ov-line">{lineOf(p)}</span>
            </span>
          </a>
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
      <PageHead title="Components" lede="SynthKit's parts are controls, readouts and building pieces. Blocks are ready-made groups of parts, such as a keypad." />
      {fresh.length > 0 && <><H2 id="new">New</H2><Cards pages={fresh} mark={false} /></>}
      {comp.sets!.map(([set, pages]) => <React.Fragment key={set}><H2 id={id(set)}>{set}</H2><Cards pages={pages} /></React.Fragment>)}
      <H2 id="blocks">Blocks</H2>
      <Cards pages={blocks} />
    </>
  )
}
