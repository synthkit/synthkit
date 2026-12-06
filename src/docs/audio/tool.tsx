import * as React from "react"
import { H3, P } from "@docs/page"

/* One entry on the outward Audio pages: what the tool is, who makes it, its licence,
   then one link. How SynthKit connects is said once, in the page's opening section, not on every entry. Firmware that replaces what a device's maker ships says so, with the way
   back to the official firmware. */

export type ToolProps = {
  id: string
  name: string
  by: string
  licence: React.ReactNode
  /** The one link out, and the words it shows. */
  link: [href: string, text: string]
  /** For firmware that replaces what the maker ships: the way back to the official firmware. */
  back?: [href: string, text: string]
  /** What does the replacing, when "It" would be unclear, such as "This code" or "They". */
  replaces?: string
  children: React.ReactNode
}

export function Tool({ id, name, by, licence, link, back, replaces = "It replaces", children }: ToolProps) {
  return (
    <section aria-labelledby={id} className="mt-8">
      <H3 id={id}>{name}</H3>
      <P>{children}</P>
      {back && <P>{replaces} the firmware the maker ships. To go back, <a href={back[0]}>{back[1]}</a>.</P>}
      <dl className="my-3 grid max-w-[66ch] grid-cols-[110px_1fr] gap-x-6 gap-y-1.5 text-[15px]">
        <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink2)] pt-[3px]">Made by</dt><dd className="m-0 text-[var(--body)]">{by}</dd>
        <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink2)] pt-[3px]">Licence</dt><dd className="m-0 text-[var(--body)]">{licence}</dd>
        <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink2)] pt-[3px]">Link</dt><dd className="m-0 text-[var(--body)]"><a href={link[0]}>{link[1]}</a></dd>
      </dl>
    </section>
  )
}
