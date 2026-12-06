import { PAGES, href } from "@docs/nav"

/* Lists of links to other pages, as chips: Related on part, kit and block pages, and Built from on kits and blocks. */

const chip = "inline-block rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-[15px] text-[var(--ink)] no-underline hover:border-[var(--ink2)] focus-visible:outline-2 focus-visible:outline-[var(--sk-active)]"

function Chips({ ids }: { ids: string[] }) {
  const title = (id: string) => PAGES.find((p) => p.id === id)?.title ?? id
  return (
    <ul className="my-3 flex max-w-[66ch] flex-wrap gap-2 p-0">
      {ids.map((id) => <li key={id} className="list-none"><a href={href(id)} className={chip}>{title(id)}</a></li>)}
    </ul>
  )
}

/** The pages a reader weighs this one against, by page id. */
export function Related({ ids }: { ids: string[] }) {
  return <Chips ids={ids} />
}

/** The parts a kit or block is made of, read from its own source: every part it imports from the registry that has a
    page, in the order it imports them. One place for the fact, so the list can't drift from the code. */
export function BuiltFrom({ source }: { source: string }) {
  const names = [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@\/components\/synthkit\/[^"]+"/g)]
    .flatMap((m) => m[1].split(",").map((n) => n.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]))
  const ids = [...new Set(names.map((n) => PAGES.find((p) => p.title === n)?.id).filter((id): id is string => !!id))]
  return <Chips ids={ids} />
}
